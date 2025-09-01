# Dynamic Subdomain Management

## Route 53 DNS Management

### Automatic Subdomain Creation Service

```typescript
// backend/src/services/dnsService.ts
import AWS from 'aws-sdk';

interface DNSConfig {
  hostedZoneId: string;
  domain: string;
}

export class DNSService {
  private route53: AWS.Route53;
  private config: DNSConfig;

  constructor() {
    this.route53 = new AWS.Route53({
      region: process.env.AWS_REGION || 'us-east-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    });

    this.config = {
      hostedZoneId: process.env.ROUTE53_HOSTED_ZONE_ID!,
      domain: process.env.MAIN_DOMAIN || 'rentalhubstr.us'
    };
  }

  /**
   * Create a CNAME record for a new subdomain
   */
  async createSubdomain(subdomain: string): Promise<boolean> {
    try {
      const params: AWS.Route53.ChangeResourceRecordSetsRequest = {
        HostedZoneId: this.config.hostedZoneId,
        ChangeBatch: {
          Changes: [{
            Action: 'CREATE',
            ResourceRecordSet: {
              Name: `${subdomain}.${this.config.domain}`,
              Type: 'CNAME',
              TTL: 300,
              ResourceRecords: [{
                Value: this.config.domain
              }]
            }
          }]
        }
      };

      const result = await this.route53.changeResourceRecordSets(params).promise();
      console.log(`Created DNS record for ${subdomain}.${this.config.domain}:`, result.ChangeInfo?.Id);
      return true;

    } catch (error: any) {
      // Record might already exist
      if (error.code === 'RRSetAlreadyExists') {
        console.log(`DNS record already exists for ${subdomain}.${this.config.domain}`);
        return true;
      }
      
      console.error('Failed to create DNS record:', error);
      return false;
    }
  }

  /**
   * Delete a subdomain CNAME record
   */
  async deleteSubdomain(subdomain: string): Promise<boolean> {
    try {
      const params: AWS.Route53.ChangeResourceRecordSetsRequest = {
        HostedZoneId: this.config.hostedZoneId,
        ChangeBatch: {
          Changes: [{
            Action: 'DELETE',
            ResourceRecordSet: {
              Name: `${subdomain}.${this.config.domain}`,
              Type: 'CNAME',
              TTL: 300,
              ResourceRecords: [{
                Value: this.config.domain
              }]
            }
          }]
        }
      };

      await this.route53.changeResourceRecordSets(params).promise();
      console.log(`Deleted DNS record for ${subdomain}.${this.config.domain}`);
      return true;

    } catch (error) {
      console.error('Failed to delete DNS record:', error);
      return false;
    }
  }

  /**
   * Validate subdomain name
   */
  validateSubdomain(subdomain: string): { valid: boolean; error?: string } {
    // Basic validation rules
    if (!subdomain || subdomain.length < 3) {
      return { valid: false, error: 'Subdomain must be at least 3 characters' };
    }

    if (subdomain.length > 63) {
      return { valid: false, error: 'Subdomain cannot exceed 63 characters' };
    }

    // Only allow alphanumeric and hyphens
    if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(subdomain)) {
      return { valid: false, error: 'Subdomain can only contain letters, numbers, and hyphens' };
    }

    // Reserved subdomains
    const reserved = ['www', 'api', 'admin', 'mail', 'ftp', 'blog', 'shop', 'app'];
    if (reserved.includes(subdomain.toLowerCase())) {
      return { valid: false, error: 'This subdomain is reserved' };
    }

    return { valid: true };
  }

  /**
   * Check if subdomain is available
   */
  async isSubdomainAvailable(subdomain: string): Promise<boolean> {
    try {
      // Check database first
      const [existingRows] = await Database.query(
        'SELECT id FROM sites WHERE subdomain = ?',
        [subdomain]
      );

      if (Array.isArray(existingRows) && existingRows.length > 0) {
        return false;
      }

      // Optionally check DNS records
      try {
        const params = {
          HostedZoneId: this.config.hostedZoneId,
          StartRecordName: `${subdomain}.${this.config.domain}`,
          StartRecordType: 'CNAME'
        };

        const records = await this.route53.listResourceRecordSets(params).promise();
        const exactMatch = records.ResourceRecordSets?.find(
          record => record.Name === `${subdomain}.${this.config.domain}.`
        );

        return !exactMatch;
      } catch (dnsError) {
        console.log('DNS check failed, assuming available:', dnsError);
        return true;
      }

    } catch (error) {
      console.error('Error checking subdomain availability:', error);
      return false;
    }
  }
}

export default new DNSService();
```

## Updated Sites Route with DNS Integration

```typescript
// backend/src/routes/sites.ts (addition)
import dnsService from '../services/dnsService';

// Create site endpoint update
router.post('/', authenticateToken, [
  body('name').trim().isLength({ min: 1 }),
  body('subdomain').trim().isLength({ min: 3 }),
  body('description').optional().trim()
], async (req: express.Request, res: express.Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { name, subdomain, description, customDomain } = req.body;
    const userId = (req as any).user.id;

    // Validate subdomain
    const validation = dnsService.validateSubdomain(subdomain);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }

    // Check availability
    const isAvailable = await dnsService.isSubdomainAvailable(subdomain);
    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        error: 'Subdomain is already taken'
      });
    }

    // Create DNS record first
    const dnsCreated = await dnsService.createSubdomain(subdomain);
    if (!dnsCreated) {
      return res.status(500).json({
        success: false,
        error: 'Failed to create DNS record'
      });
    }

    // Create site in database
    const siteId = `site-${subdomain}-${Date.now()}`;
    const query = `
      INSERT INTO sites (id, user_id, name, subdomain, custom_domain, description, is_active)
      VALUES (?, ?, ?, ?, ?, ?, true)
    `;

    await Database.query(query, [
      siteId,
      userId,
      name,
      subdomain,
      customDomain || null,
      description || null
    ]);

    // Return success
    res.json({
      success: true,
      data: {
        id: siteId,
        name,
        subdomain,
        customDomain,
        description,
        isActive: true,
        url: `https://${subdomain}.rentalhubstr.us`
      },
      message: 'Site created successfully'
    });

  } catch (error) {
    console.error('Site creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Delete site endpoint update
router.delete('/:id', authenticateToken, async (req: express.Request, res: express.Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    // Get site info before deletion
    const [siteRows] = await Database.query(
      'SELECT subdomain FROM sites WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (!Array.isArray(siteRows) || siteRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Site not found'
      });
    }

    const site = siteRows[0] as any;

    // Delete from database first
    await Database.query('DELETE FROM sites WHERE id = ? AND user_id = ?', [id, userId]);

    // Then remove DNS record
    await dnsService.deleteSubdomain(site.subdomain);

    res.json({
      success: true,
      message: 'Site deleted successfully'
    });

  } catch (error) {
    console.error('Site deletion error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});
```

## Environment Variables for DNS

```bash
# Additional environment variables for production
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
ROUTE53_HOSTED_ZONE_ID=Z1234567890ABC
MAIN_DOMAIN=rentalhubstr.us
```

## IAM Policy for DNS Management

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "route53:ChangeResourceRecordSets",
        "route53:ListResourceRecordSets",
        "route53:GetChange"
      ],
      "Resource": [
        "arn:aws:route53:::hostedzone/Z1234567890ABC",
        "arn:aws:route53:::change/*"
      ]
    }
  ]
}
```
