# Property Rental SaaS Platform

A comprehensive SaaS platform that enables property owners to create their own rental websites with static site generation, similar to how Shopify works for e-commerce stores.

## 🏗️ Architecture

This is a monorepo containing multiple interconnected applications:

- **Backend API** - Express.js server with authentication, property management, and booking system
- **Admin Dashboard** - Next.js frontend for property owners to manage their sites
- **Property Template** - Next.js static site template for guest-facing property pages
- **Shared Package** - Common types, utilities, and API definitions
- **Database Schemas** - Support for both MySQL and MongoDB

## 🚀 Tech Stack

- **Backend**: Node.js, Express.js, TypeScript
- **Frontend**: React, Next.js, TypeScript, Tailwind CSS
- **Database**: MySQL or MongoDB (configurable)
- **Payment**: Stripe integration
- **File Storage**: AWS S3
- **Hosting**: AWS CloudFront, EC2
- **Static Site Generation**: Next.js for performance and SEO

## 🎯 Key Features

1. **Multi-tenant Architecture** - Each property owner gets their own subdomain/site
2. **Static Site Generation** - Fast, SEO-friendly property websites
3. **Real-time Availability** - Dynamic booking system with availability checking
4. **Payment Processing** - Secure Stripe integration
5. **Admin Dashboard** - Complete property and booking management
6. **Automated Deployment** - One-click deployment to AWS infrastructure

## 📁 Project Structure

```
property-rental-saas/
├── backend/                 # Express.js API server
│   ├── src/
│   │   ├── routes/         # API route handlers
│   │   ├── middleware/     # Authentication & validation
│   │   └── index.ts        # Server entry point
│   └── package.json
├── admin-dashboard/         # Next.js admin interface
│   ├── src/
│   │   ├── app/           # App router pages
│   │   ├── components/    # Reusable UI components
│   │   └── lib/          # Utilities and API clients
│   └── package.json
├── property-template/       # Next.js static site template
│   ├── src/
│   │   ├── app/           # Property website pages
│   │   ├── components/    # Property-specific components
│   │   └── lib/          # Template utilities
│   └── package.json
├── shared/                  # Shared types and utilities
│   ├── src/
│   │   ├── types.ts       # TypeScript type definitions
│   │   ├── api.ts         # API interface definitions
│   │   └── utils.ts       # Common utility functions
│   └── package.json
├── database/               # Database schemas and migrations
│   ├── mysql-schema.sql   # MySQL database schema
│   └── mongodb-schema.js  # MongoDB collection schemas
└── package.json           # Root package.json for workspaces
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js 18+ and npm 9+
- MySQL 8+ or MongoDB 6+
- AWS account for S3 and CloudFront
- Stripe account for payments

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <your-repo-url>
   cd property-rental-saas
   npm install
   ```

2. **Set up the database:**
   
   **For MySQL:**
   ```bash
   mysql -u root -p < database/mysql-schema.sql
   ```
   
   **For MongoDB:**
   ```bash
   mongosh < database/mongodb-schema.js
   ```

3. **Configure environment variables:**
   ```bash
   cp backend/.env.example backend/.env
   # Edit backend/.env with your configuration
   ```

4. **Build shared package:**
   ```bash
   npm run build --workspace=shared
   ```

5. **Start development servers:**
   ```bash
   npm run dev  # Starts all services
   ```

   Or start individually:
   ```bash
   npm run dev:backend     # Backend API (port 3001)
   npm run dev:admin       # Admin Dashboard (port 3000)
   npm run dev:template    # Property Template (port 3002)
   ```

## 🔧 Environment Configuration

### Backend (.env)

```env
# Database
DATABASE_URL=mysql://username:password@localhost:3306/property_rental
MONGODB_URI=mongodb://localhost:27017/property_rental

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# AWS
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
AWS_S3_BUCKET=property-rental-assets

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token

### Sites Management
- `GET /api/sites` - Get user's sites
- `POST /api/sites` - Create new site
- `PUT /api/sites/:id` - Update site
- `POST /api/sites/:id/deploy` - Deploy site to production
- `DELETE /api/sites/:id` - Delete site

### Properties Management
- `GET /api/properties/site/:siteId` - Get properties by site
- `POST /api/properties` - Create new property
- `PUT /api/properties/:id` - Update property
- `POST /api/properties/check-availability` - Check availability

### Bookings Management
- `POST /api/bookings` - Create new booking
- `GET /api/bookings` - Get bookings (authenticated)
- `PUT /api/bookings/:id/status` - Update booking status

### File Upload
- `POST /api/upload/image` - Upload single image
- `POST /api/upload/images` - Upload multiple images

## 🏠 How It Works

### For Property Owners

1. **Sign Up** - Create an account through the admin dashboard
2. **Create Site** - Set up your rental site with custom subdomain
3. **Add Properties** - Upload photos, set pricing, add descriptions
4. **Configure Settings** - Customize theme, policies, and booking rules
5. **Deploy** - One-click deployment to your custom domain
6. **Manage Bookings** - Handle reservations and guest communication

### For Guests

1. **Discover Properties** - Browse beautiful, fast-loading property websites
2. **Check Availability** - Real-time availability and pricing
3. **Book Securely** - Stripe-powered secure payment processing
4. **Get Confirmation** - Automated booking confirmation and communication

## 🔒 Security Features

- JWT-based authentication with refresh tokens
- Input validation with express-validator
- Rate limiting to prevent abuse
- CORS configuration for cross-origin requests
- Helmet.js for security headers
- bcrypt for password hashing

## 🎨 Customization

Each property owner can customize their site with:
- Custom subdomain (e.g., `mountain-retreat.property-rentals.com`)
- Custom domain support
- Theme customization (colors, fonts, layout)
- Custom logo and branding
- Personalized content and descriptions

## 🚀 Deployment

### Backend Deployment (AWS EC2)
```bash
npm run build:backend
# Deploy to EC2 instance with PM2 or similar
```

### Static Site Deployment (AWS S3 + CloudFront)
```bash
npm run build:template
# Automated deployment via AWS SDK
```

### Admin Dashboard Deployment (Vercel/Netlify)
```bash
npm run build:admin
# Deploy to your preferred hosting platform
```

## 📈 Monitoring & Analytics

- Health check endpoint: `GET /health`
- Request logging with Morgan
- Error tracking and reporting
- Performance monitoring
- Booking and revenue analytics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Contact support at support@property-rental-saas.com

---

Built with ❤️ for property owners who want to create beautiful, professional rental websites.
