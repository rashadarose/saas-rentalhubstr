import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken, verifySiteOwnership } from '../middleware/auth';
import { CreateSite, ApiResponse } from '@property-rental/shared';
import Database from '../database';

const router = express.Router();

// Helper function to convert snake_case to camelCase for frontend compatibility
const convertSiteToFrontend = (site: any) => {
  return {
    id: site.id,
    userId: site.user_id,
    name: site.name,
    subdomain: site.subdomain,
    customDomain: site.custom_domain,
    description: site.description,
    logo: site.logo,
    theme: site.theme,
    isActive: site.is_active,
    createdAt: site.created_at,
    updatedAt: site.updated_at
  };
};

// Get all sites for authenticated user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await Database.query(
      'SELECT * FROM sites WHERE user_id = ? ORDER BY created_at DESC',
      [req.user?.userId]
    );

    const sites = Array.isArray(rows) ? rows.map(convertSiteToFrontend) : [];

    res.json({
      success: true,
      data: sites
    });
  } catch (error) {
    console.error('Error fetching sites:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Create new site
router.post('/', [
  authenticateToken,
  body('name').trim().isLength({ min: 1 }),
  body('subdomain').trim().isLength({ min: 1 }).matches(/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/),
  body('description').optional().trim()
], async (req: express.Request, res: express.Response) => {
  try {
    console.log('Creating site with data:', req.body);
    console.log('User ID:', req.user?.userId);
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { name, subdomain, description, customDomain } = req.body;
    console.log('Extracted data:', { name, subdomain, description, customDomain });

    // Check if subdomain already exists
    console.log('Checking if subdomain exists...');
    const [existingSubdomain] = await Database.query(
      'SELECT id FROM sites WHERE subdomain = ?',
      [subdomain]
    );

    if (Array.isArray(existingSubdomain) && existingSubdomain.length > 0) {
      console.log('Subdomain already exists:', subdomain);
      return res.status(400).json({
        success: false,
        error: 'Subdomain already exists'
      });
    }

    // Generate unique site ID
    const siteId = `site-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log('Generated site ID:', siteId);

    // Insert new site
    console.log('Inserting new site into database...');
    await Database.query(
      'INSERT INTO sites (id, user_id, name, subdomain, custom_domain, description, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())',
      [siteId, req.user?.userId, name, subdomain, customDomain || null, description || null, true]
    );
    console.log('Site inserted successfully!');

    // Fetch the created site
    const [createdSite] = await Database.query(
      'SELECT * FROM sites WHERE id = ?',
      [siteId]
    );

    res.status(201).json({
      success: true,
      data: Array.isArray(createdSite) && createdSite[0] ? convertSiteToFrontend(createdSite[0]) : null,
      message: 'Site created successfully'
    });
  } catch (error) {
    console.error('Error creating site:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Get site by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await Database.query(
      'SELECT * FROM sites WHERE id = ? AND user_id = ?',
      [id, req.user?.userId]
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Site not found'
      });
    }

    res.json({
      success: true,
      data: convertSiteToFrontend(rows[0])
    });
  } catch (error) {
    console.error('Error fetching site:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Update site
router.put('/:id', [
  authenticateToken,
  body('name').optional().trim().isLength({ min: 1 }),
  body('subdomain').optional().trim().matches(/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/),
  body('description').optional().trim(),
  body('isActive').optional().isBoolean()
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

    const { id } = req.params;
    const { name, subdomain, description, customDomain, isActive } = req.body;

    // Check if site exists and belongs to user
    const [existingSite] = await Database.query(
      'SELECT id FROM sites WHERE id = ? AND user_id = ?',
      [id, req.user?.userId]
    );

    if (!Array.isArray(existingSite) || existingSite.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Site not found'
      });
    }

    // If subdomain is being updated, check if it's already taken
    if (subdomain) {
      const [existingSubdomain] = await Database.query(
        'SELECT id FROM sites WHERE subdomain = ? AND id != ?',
        [subdomain, id]
      );

      if (Array.isArray(existingSubdomain) && existingSubdomain.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Subdomain already exists'
        });
      }
    }

    // Build update query dynamically
    const updateFields = [];
    const updateValues = [];

    if (name !== undefined) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }
    if (subdomain !== undefined) {
      updateFields.push('subdomain = ?');
      updateValues.push(subdomain);
    }
    if (description !== undefined) {
      updateFields.push('description = ?');
      updateValues.push(description);
    }
    if (customDomain !== undefined) {
      updateFields.push('custom_domain = ?');
      updateValues.push(customDomain);
    }
    if (isActive !== undefined) {
      updateFields.push('is_active = ?');
      updateValues.push(isActive);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }

    updateFields.push('updated_at = NOW()');
    updateValues.push(id, req.user?.userId);

    await Database.query(
      `UPDATE sites SET ${updateFields.join(', ')} WHERE id = ? AND user_id = ?`,
      updateValues
    );

    // Fetch updated site
    const [updatedSite] = await Database.query(
      'SELECT * FROM sites WHERE id = ? AND user_id = ?',
      [id, req.user?.userId]
    );

    res.json({
      success: true,
      data: Array.isArray(updatedSite) && updatedSite[0] ? convertSiteToFrontend(updatedSite[0]) : null,
      message: 'Site updated successfully'
    });
  } catch (error) {
    console.error('Error updating site:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Generate/Deploy site
router.post('/:id/generate', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if site exists and belongs to user
    const [site] = await Database.query(
      'SELECT * FROM sites WHERE id = ? AND user_id = ?',
      [id, req.user?.userId]
    );

    if (!Array.isArray(site) || site.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Site not found'
      });
    }

    const siteData = site[0] as any;
    
    // For now, we'll create a preview URL that points to our property template
    // with the site's configuration
    const previewUrl = `http://localhost:3001?site=${id}`;
    const deploymentUrl = `https://${siteData.subdomain}.rentalhubstr.us`;

    // Update the site with generation status
    await Database.query(
      'UPDATE sites SET updated_at = NOW() WHERE id = ?',
      [id]
    );

    // In a real implementation, this would:
    // 1. Load the property config for this site
    // 2. Generate static files using the property template
    // 3. Deploy to AWS S3/CloudFront
    // 4. Update DNS for the subdomain
    
    res.json({
      success: true,
      data: { 
        deploymentUrl, 
        previewUrl,
        status: 'generated'
      },
      message: 'Site generated successfully! Use the preview URL to view your site.'
    });
  } catch (error) {
    console.error('Error generating site:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Delete site
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if site exists and belongs to user
    const [site] = await Database.query(
      'SELECT id FROM sites WHERE id = ? AND user_id = ?',
      [id, req.user?.userId]
    );

    if (!Array.isArray(site) || site.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Site not found'
      });
    }

    // Delete the site
    await Database.query(
      'DELETE FROM sites WHERE id = ? AND user_id = ?',
      [id, req.user?.userId]
    );

    res.json({
      success: true,
      message: 'Site deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting site:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Save site configuration
router.put('/:id/config', authenticateToken, async (req, res) => {
  try {
    const siteId = req.params.id;
    const config = req.body;

    // Verify the site belongs to the authenticated user
    const [sites] = await Database.query(
      'SELECT user_id FROM sites WHERE id = ?',
      [siteId]
    );

    if (!Array.isArray(sites) || sites.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Site not found'
      });
    }

    const site = sites[0] as any;
    if (site.user_id !== req.user?.userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    // Save configuration (for now, we'll store it as JSON in the database)
    await Database.query(
      'UPDATE sites SET property_config = ? WHERE id = ?',
      [JSON.stringify(config), siteId]
    );

    res.json({
      success: true,
      message: 'Site configuration saved successfully'
    });
  } catch (error) {
    console.error('Error saving site config:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save site configuration'
    });
  }
});

// Get site configuration
router.get('/:id/config', authenticateToken, async (req, res) => {
  try {
    const siteId = req.params.id;

    // Verify the site belongs to the authenticated user
    const [sites] = await Database.query(
      'SELECT user_id, property_config FROM sites WHERE id = ?',
      [siteId]
    );

    if (!Array.isArray(sites) || sites.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Site not found'
      });
    }

    const site = sites[0] as any;
    if (site.user_id !== req.user?.userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const config = site.property_config ? JSON.parse(site.property_config) : null;

    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Error fetching site config:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch site configuration'
    });
  }
});

// Get site configuration (PUBLIC - for property template sites)
router.get('/:id/config/public', async (req, res) => {
  try {
    const siteId = req.params.id;

    // Get site configuration without authentication (public access for property templates)
    const [sites] = await Database.query(
      'SELECT property_config, is_active FROM sites WHERE id = ?',
      [siteId]
    );

    if (!Array.isArray(sites) || sites.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Site not found'
      });
    }

    const site = sites[0] as any;
    
    // Only return config for active sites
    if (!site.is_active) {
      return res.status(403).json({
        success: false,
        error: 'Site is not active'
      });
    }

    const config = site.property_config ? JSON.parse(site.property_config) : null;

    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Error fetching public site config:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch site configuration'
    });
  }
});

// Test endpoint to verify API is working
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Sites API is working!',
    timestamp: new Date().toISOString()
  });
});

// Get availability for a site
router.get('/:siteId/availability', authenticateToken, async (req: express.Request, res: express.Response) => {
  try {
    const { siteId } = req.params;
    
    // Get the first property for this site
    const [propertyRows] = await Database.query(
      'SELECT id FROM properties WHERE site_id = ? AND is_active = 1 LIMIT 1',
      [siteId]
    );

    if (!Array.isArray(propertyRows) || propertyRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No active property found for this site'
      });
    }

    const propertyId = (propertyRows[0] as any).id;

    // Get availability data for the next year
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

    const [availabilityRows] = await Database.query(
      `SELECT * FROM availability 
       WHERE property_id = ? 
       AND date >= CURDATE() 
       AND date <= ?
       ORDER BY date`,
      [propertyId, oneYearFromNow.toISOString().split('T')[0]]
    );

    res.json({
      success: true,
      data: availabilityRows,
      message: 'Availability data retrieved successfully'
    });

  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Update/create availability for a specific date
router.post('/:siteId/availability', authenticateToken, [
  body('date').isISO8601().toDate(),
  body('isAvailable').isBoolean(),
  body('price').optional().isFloat({ min: 0 }),
  body('minimumStay').optional().isInt({ min: 1, max: 30 }),
  body('notes').optional().trim().isLength({ max: 500 })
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

    const { siteId } = req.params;
    const { date, isAvailable, price, minimumStay, notes } = req.body;

    // Get the first property for this site
    const [propertyRows] = await Database.query(
      'SELECT id FROM properties WHERE site_id = ? AND is_active = 1 LIMIT 1',
      [siteId]
    );

    if (!Array.isArray(propertyRows) || propertyRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No active property found for this site'
      });
    }

    const propertyId = (propertyRows[0] as any).id;
    const dateStr = new Date(date).toISOString().split('T')[0];

    // Insert or update availability record
    const query = `
      INSERT INTO availability (property_id, date, is_available, price, minimum_stay, notes)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        is_available = VALUES(is_available),
        price = VALUES(price),
        minimum_stay = VALUES(minimum_stay),
        notes = VALUES(notes),
        updated_at = CURRENT_TIMESTAMP
    `;

    const priceInCents = price ? Math.round(price * 100) : null;

    await Database.query(query, [
      propertyId,
      dateStr,
      isAvailable,
      priceInCents,
      minimumStay || null,
      notes || null
    ]);

    res.json({
      success: true,
      message: 'Availability updated successfully'
    });

  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Bulk update availability
router.post('/:siteId/availability/bulk', authenticateToken, [
  body('updates').isArray({ min: 1, max: 366 }),
  body('updates.*.date').isISO8601(),
  body('updates.*.isAvailable').isBoolean(),
  body('updates.*.price').optional().isFloat({ min: 0 }),
  body('updates.*.minimumStay').optional().isInt({ min: 1, max: 30 }),
  body('updates.*.notes').optional().trim().isLength({ max: 500 })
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

    const { siteId } = req.params;
    const { updates } = req.body;

    // Get the first property for this site
    const [propertyRows] = await Database.query(
      'SELECT id FROM properties WHERE site_id = ? AND is_active = 1 LIMIT 1',
      [siteId]
    );

    if (!Array.isArray(propertyRows) || propertyRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No active property found for this site'
      });
    }

    const propertyId = (propertyRows[0] as any).id;

    // Perform bulk update
    try {
      const query = `
        INSERT INTO availability (property_id, date, is_available, price, minimum_stay, notes)
        VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          is_available = VALUES(is_available),
          price = VALUES(price),
          minimum_stay = VALUES(minimum_stay),
          notes = VALUES(notes),
          updated_at = CURRENT_TIMESTAMP
      `;

      for (const update of updates) {
        const dateStr = new Date(update.date).toISOString().split('T')[0];
        const priceInCents = update.price ? Math.round(update.price * 100) : null;

        await Database.query(query, [
          propertyId,
          dateStr,
          update.isAvailable,
          priceInCents,
          update.minimumStay || null,
          update.notes || null
        ]);
      }
    } catch (updateError) {
      throw new Error('Failed to update availability records');
    }

    res.json({
      success: true,
      message: `Successfully updated ${updates.length} dates`
    });

  } catch (error) {
    console.error('Bulk update availability error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Delete availability record for a specific date
router.delete('/:siteId/availability/:date', authenticateToken, async (req: express.Request, res: express.Response) => {
  try {
    const { siteId, date } = req.params;

    // Get the first property for this site
    const [propertyRows] = await Database.query(
      'SELECT id FROM properties WHERE site_id = ? AND is_active = 1 LIMIT 1',
      [siteId]
    );

    if (!Array.isArray(propertyRows) || propertyRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No active property found for this site'
      });
    }

    const propertyId = (propertyRows[0] as any).id;

    await Database.query(
      'DELETE FROM availability WHERE property_id = ? AND date = ?',
      [propertyId, date]
    );

    res.json({
      success: true,
      message: 'Availability record deleted successfully'
    });

  } catch (error) {
    console.error('Delete availability error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

export default router;
