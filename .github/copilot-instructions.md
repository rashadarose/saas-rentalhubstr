# Copilot Instructions for Property Rental SaaS

<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

This is a property rental SaaS application with the following architecture:

## Project Structure
- `backend/` - Express.js API server with authentication, property management, and booking system
- `admin-dashboard/` - Next.js frontend for property owners to manage their sites
- `property-template/` - Next.js static site template for guest-facing property pages
- `shared/` - Shared types, utilities, and configurations
- `database/` - Database schemas and migrations for both SQL and MongoDB

## Tech Stack
- **Backend**: Node.js with Express.js, TypeScript
- **Frontend**: React with Next.js, TypeScript, Tailwind CSS
- **Database**: Support for both MySQL and MongoDB
- **Payment**: Stripe integration
- **Hosting**: AWS S3, CloudFront, EC2
- **Static Site Generation**: Next.js for property websites

## Key Features
1. Multi-tenant architecture where each property owner gets their own subdomain/site
2. Static site generation for performance and SEO
3. Real-time availability checking and booking system
4. Stripe payment processing
5. Admin dashboard for property management
6. Automated deployment to AWS

## Coding Guidelines
- Use TypeScript for all new code
- Follow Next.js best practices for both SSG and SSR
- Use proper error handling and validation
- Implement proper authentication and authorization
- Use environment variables for all configuration
- Follow RESTful API design principles
- Implement proper database indexing and queries
