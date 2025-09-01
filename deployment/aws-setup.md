# AWS Deployment Guide for RentalHub SaaS

## Infrastructure Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        AWS Architecture                      │
├─────────────────────────────────────────────────────────────┤
│ Route 53 DNS                                               │
│ ├── rentalhubstr.us (main domain)                          │
│ ├── *.rentalhubstr.us (wildcard for subdomains)            │
│ └── api.rentalhubstr.us (API subdomain)                    │
├─────────────────────────────────────────────────────────────┤
│ CloudFront CDN                                             │
│ ├── Static asset caching                                   │
│ ├── SSL termination                                        │
│ └── Geographic distribution                                │
├─────────────────────────────────────────────────────────────┤
│ Application Load Balancer (ALB)                            │
│ ├── SSL certificates (ACM)                                 │
│ ├── Host-based routing                                     │
│ └── Health checks                                          │
├─────────────────────────────────────────────────────────────┤
│ EC2 Instances (Auto Scaling Group)                         │
│ ├── Nginx (reverse proxy)                                  │
│ ├── Node.js backend (PM2)                                  │
│ ├── Next.js admin dashboard                                │
│ └── Next.js property template engine                       │
├─────────────────────────────────────────────────────────────┤
│ RDS MySQL (Multi-AZ)                                       │
│ ├── Primary database                                       │
│ ├── Read replicas                                          │
│ └── Automated backups                                      │
├─────────────────────────────────────────────────────────────┤
│ S3 Buckets                                                 │
│ ├── Static assets                                          │
│ ├── Generated property sites                               │
│ └── User uploads                                           │
└─────────────────────────────────────────────────────────────┘
```

## 1. EC2 Instance Setup

### Base AMI: Ubuntu 22.04 LTS
### Instance Type: t3.medium (production: m5.large+)

```bash
# Initial server setup
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx nodejs npm git certbot python3-certbot-nginx

# Install Node.js 18+ via NodeSource
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Install Docker for containerization (optional)
sudo apt install -y docker.io docker-compose
sudo usermod -aG docker ubuntu
```

## 2. Nginx Configuration

### Main Nginx Config (`/etc/nginx/sites-available/rentalhub`)

```nginx
# Main admin dashboard and API
server {
    listen 80;
    server_name rentalhubstr.us www.rentalhubstr.us api.rentalhubstr.us;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name rentalhubstr.us www.rentalhubstr.us;
    
    ssl_certificate /etc/letsencrypt/live/rentalhubstr.us/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/rentalhubstr.us/privkey.pem;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    
    # Admin dashboard (Next.js)
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# API server
server {
    listen 443 ssl http2;
    server_name api.rentalhubstr.us;
    
    ssl_certificate /etc/letsencrypt/live/rentalhubstr.us/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/rentalhubstr.us/privkey.pem;
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req zone=api burst=20 nodelay;
    
    location / {
        proxy_pass http://localhost:8889;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # CORS headers for API
        add_header Access-Control-Allow-Origin "https://rentalhubstr.us" always;
        add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS" always;
        add_header Access-Control-Allow-Headers "Authorization, Content-Type" always;
    }
}

# Wildcard subdomain handler for property sites
server {
    listen 443 ssl http2;
    server_name *.rentalhubstr.us;
    
    ssl_certificate /etc/letsencrypt/live/rentalhubstr.us/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/rentalhubstr.us/privkey.pem;
    
    # Extract subdomain
    set $subdomain "";
    if ($host ~* "^([^.]+)\.rentalhubstr\.us$") {
        set $subdomain $1;
    }
    
    # Skip admin subdomains
    if ($subdomain ~* "^(www|api|admin)$") {
        return 404;
    }
    
    # Serve property sites (Next.js on different port)
    location / {
        proxy_pass http://localhost:3002;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Subdomain $subdomain;
    }
}
```

## 3. RDS MySQL Setup

### Security Group Rules
```
Inbound:
- Port 3306 from EC2 security group only
- No public access

Outbound:
- All traffic (managed by AWS)
```

### Environment Variables
```bash
# /home/ubuntu/.env
DB_HOST=rentalhub-prod.cluster-xxxxx.us-east-1.rds.amazonaws.com
DB_USER=rentalhub_app
DB_PASSWORD=secure_random_password_here
DB_NAME=rentalhub_production
DB_PORT=3306

# JWT Secrets
JWT_SECRET=your_super_secret_jwt_key_256_bits
JWT_REFRESH_SECRET=another_super_secret_refresh_key

# AWS S3
AWS_REGION=us-east-1
S3_BUCKET=rentalhub-assets
S3_BUCKET_REGION=us-east-1

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# CORS
CORS_ORIGIN=https://rentalhubstr.us,https://www.rentalhubstr.us
```

## 4. PM2 Process Management

### PM2 Ecosystem File (`ecosystem.config.js`)
```javascript
module.exports = {
  apps: [
    {
      name: 'rentalhub-backend',
      script: './backend/dist/index.js',
      instances: 2,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 8889
      }
    },
    {
      name: 'rentalhub-admin',
      script: 'npm',
      args: 'start',
      cwd: './admin-dashboard',
      instances: 1,
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    },
    {
      name: 'rentalhub-template',
      script: 'npm',
      args: 'start',
      cwd: './property-template',
      instances: 1,
      env: {
        NODE_ENV: 'production',
        PORT: 3002
      }
    }
  ]
};
```

## 5. SSL Certificate Setup

```bash
# Get wildcard SSL certificate
sudo certbot certonly --nginx -d rentalhubstr.us -d *.rentalhubstr.us

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## 6. Monitoring & Logging

### CloudWatch Agent Setup
```bash
# Install CloudWatch agent
wget https://s3.amazonaws.com/amazoncloudwatch-agent/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb
sudo dpkg -i amazon-cloudwatch-agent.deb

# Configure logs
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-config-wizard
```

### PM2 Monitoring
```bash
# Set up PM2 monitoring
pm2 install pm2-server-monit
pm2 set pm2-server-monit:user your_username
pm2 set pm2-server-monit:password your_password
```

## 7. Auto-Scaling Configuration

### Launch Template
- AMI: Custom AMI with app pre-installed
- Instance Type: t3.medium
- Security Groups: Web tier SG
- IAM Role: EC2-RentalHub-Role

### Auto Scaling Group
- Min: 2 instances
- Max: 10 instances
- Desired: 2 instances
- Health check: ALB health check
- Scale on CPU > 70%
