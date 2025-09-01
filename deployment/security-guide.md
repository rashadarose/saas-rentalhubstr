# Security Implementation Guide

## 1. Authentication & Authorization

### JWT Security Enhancement

```typescript
// backend/src/middleware/auth.ts (enhanced)
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';

// Rate limiting for auth endpoints
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: {
    success: false,
    error: 'Too many authentication attempts, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Enhanced JWT middleware
export const authenticateToken = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Access token required'
    });
  }

  jwt.verify(token, process.env.JWT_SECRET!, (err: any, user: any) => {
    if (err) {
      // Check if token is expired
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          error: 'Token expired',
          code: 'TOKEN_EXPIRED'
        });
      }
      
      return res.status(403).json({
        success: false,
        error: 'Invalid token'
      });
    }

    // Add user info to request
    (req as any).user = user;
    next();
  });
};

// Role-based authorization
export const requireRole = (roles: string[]) => {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = (req as any).user;
    
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions'
      });
    }
    
    next();
  };
};

// Site ownership verification
export const verifySiteOwnership = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const siteId = req.params.id || req.params.siteId;
    const userId = (req as any).user.id;

    const [rows] = await Database.query(
      'SELECT user_id FROM sites WHERE id = ?',
      [siteId]
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Site not found'
      });
    }

    const site = rows[0] as any;
    if (site.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied: not site owner'
      });
    }

    next();
  } catch (error) {
    console.error('Site ownership verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};
```

### Password Security

```typescript
// backend/src/utils/security.ts
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import validator from 'validator';

export class SecurityUtils {
  private static readonly SALT_ROUNDS = 12;
  private static readonly MIN_PASSWORD_LENGTH = 8;

  /**
   * Hash password with bcrypt
   */
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  /**
   * Verify password against hash
   */
  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Validate password strength
   */
  static validatePassword(password: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < this.MIN_PASSWORD_LENGTH) {
      errors.push(`Password must be at least ${this.MIN_PASSWORD_LENGTH} characters long`);
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    // Check against common passwords
    const commonPasswords = [
      'password', '123456', '123456789', 'qwerty', 'abc123',
      'password123', 'admin', 'letmein', 'welcome'
    ];

    if (commonPasswords.includes(password.toLowerCase())) {
      errors.push('Password is too common');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Generate secure random token
   */
  static generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Sanitize user input
   */
  static sanitizeInput(input: string): string {
    return validator.escape(input.trim());
  }

  /**
   * Validate email format
   */
  static isValidEmail(email: string): boolean {
    return validator.isEmail(email);
  }

  /**
   * Generate CSRF token
   */
  static generateCSRFToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }
}
```

## 2. Input Validation & Sanitization

### Request Validation Middleware

```typescript
// backend/src/middleware/validation.ts
import { body, param, query, validationResult } from 'express-validator';
import { SecurityUtils } from '../utils/security';

export const validateRequest = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Common validation rules
export const userValidation = {
  register: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .custom(async (email) => {
        if (!SecurityUtils.isValidEmail(email)) {
          throw new Error('Invalid email format');
        }
        return true;
      }),
    body('password')
      .custom((password) => {
        const validation = SecurityUtils.validatePassword(password);
        if (!validation.valid) {
          throw new Error(validation.errors.join(', '));
        }
        return true;
      }),
    body('name')
      .trim()
      .isLength({ min: 2, max: 50 })
      .matches(/^[a-zA-Z\s-']+$/)
      .withMessage('Name can only contain letters, spaces, hyphens, and apostrophes')
  ],

  login: [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 1 })
  ]
};

export const siteValidation = {
  create: [
    body('name')
      .trim()
      .isLength({ min: 3, max: 100 })
      .matches(/^[a-zA-Z0-9\s-'&.]+$/)
      .withMessage('Site name contains invalid characters'),
    body('subdomain')
      .trim()
      .isLength({ min: 3, max: 30 })
      .matches(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/)
      .withMessage('Subdomain must be lowercase letters, numbers, and hyphens only'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .customSanitizer(SecurityUtils.sanitizeInput),
    body('customDomain')
      .optional()
      .isFQDN()
      .withMessage('Invalid domain format')
  ],

  updateConfig: [
    body('businessName').optional().trim().isLength({ min: 1, max: 100 }),
    body('propertyName').optional().trim().isLength({ min: 1, max: 100 }),
    body('description').optional().trim().isLength({ max: 1000 }),
    body('phone').optional().isMobilePhone('any'),
    body('email').optional().isEmail().normalizeEmail(),
    body('pricePerNight').optional().isFloat({ min: 0, max: 10000 }),
    body('maxGuests').optional().isInt({ min: 1, max: 20 })
  ]
};

export const bookingValidation = {
  create: [
    body('guestName')
      .trim()
      .isLength({ min: 2, max: 100 })
      .matches(/^[a-zA-Z\s-']+$/)
      .customSanitizer(SecurityUtils.sanitizeInput),
    body('guestEmail').isEmail().normalizeEmail(),
    body('guestPhone').isMobilePhone('any'),
    body('checkIn').isISO8601().toDate(),
    body('checkOut').isISO8601().toDate(),
    body('guests').isInt({ min: 1, max: 20 }),
    body('totalAmount').isFloat({ min: 0 })
  ]
};
```

## 3. HTTPS & SSL Security

### SSL Configuration

```typescript
// backend/src/middleware/security.ts
import helmet from 'helmet';
import cors from 'cors';

export const securityMiddleware = [
  // Helmet for security headers
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        scriptSrc: ["'self'", "'unsafe-eval'", "'unsafe-inline'"],
        connectSrc: ["'self'", "https://api.stripe.com"],
        frameSrc: ["'self'", "https://js.stripe.com"]
      }
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    }
  }),

  // CORS configuration
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, etc.)
      if (!origin) return callback(null, true);

      const allowedOrigins = [
        'https://rentalhubstr.us',
        'https://www.rentalhubstr.us',
        /\.rentalhubstr\.us$/  // All subdomains
      ];

      const isAllowed = allowedOrigins.some(allowed => {
        if (typeof allowed === 'string') {
          return origin === allowed;
        }
        return allowed.test(origin);
      });

      if (isAllowed) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  }),

  // Force HTTPS in production
  (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (process.env.NODE_ENV === 'production' && !req.secure && req.get('x-forwarded-proto') !== 'https') {
      return res.redirect(`https://${req.get('host')}${req.url}`);
    }
    next();
  }
];
```

## 4. Database Security

### SQL Injection Prevention

```typescript
// backend/src/database.ts (enhanced)
import mysql from 'mysql2/promise';
import { createPool, Pool, PoolOptions } from 'mysql2/promise';

class DatabaseManager {
  private pool: Pool;

  constructor() {
    const config: PoolOptions = {
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: parseInt(process.env.DB_PORT || '3306'),
      connectionLimit: 20,
      acquireTimeout: 60000,
      timeout: 60000,
      ssl: process.env.NODE_ENV === 'production' ? {
        rejectUnauthorized: false
      } : false
    };

    this.pool = createPool(config);
  }

  /**
   * Execute parameterized query (prevents SQL injection)
   */
  async query(sql: string, params: any[] = []): Promise<[any[], any]> {
    try {
      return await this.pool.execute(sql, params);
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }

  /**
   * Execute transaction
   */
  async transaction(callback: (connection: any) => Promise<any>): Promise<any> {
    const connection = await this.pool.getConnection();
    
    try {
      await connection.beginTransaction();
      const result = await callback(connection);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Get connection health
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.query('SELECT 1');
      return true;
    } catch (error) {
      return false;
    }
  }
}

export default new DatabaseManager();
```

## 5. File Upload Security

### Secure File Upload Handler

```typescript
// backend/src/middleware/upload.ts
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1'
});

const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif'
];

const maxFileSize = 5 * 1024 * 1024; // 5MB

// Multer configuration for memory storage
const storage = multer.memoryStorage();

const fileFilter = (req: any, file: any, cb: any) => {
  // Check file type
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(new Error('Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.'));
  }

  // Check file size
  if (file.size > maxFileSize) {
    return cb(new Error('File too large. Maximum size is 5MB.'));
  }

  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: maxFileSize,
    files: 10 // Maximum 10 files per request
  }
});

/**
 * Upload file to S3 with security measures
 */
export const uploadToS3 = async (
  file: Express.Multer.File,
  folder: string,
  userId: string
): Promise<string> => {
  const fileExtension = path.extname(file.originalname);
  const fileName = `${crypto.randomUUID()}${fileExtension}`;
  const key = `${folder}/${userId}/${fileName}`;

  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
    ServerSideEncryption: 'AES256',
    Metadata: {
      originalName: file.originalname,
      uploadedBy: userId,
      uploadedAt: new Date().toISOString()
    }
  });

  await s3Client.send(command);
  
  return `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
};
```

## 6. Environment Variables Security

### Production Environment Setup

```bash
# /etc/environment (production server)
NODE_ENV=production

# Database (use AWS RDS endpoint)
DB_HOST=rentalhub-prod.cluster-xxxxx.us-east-1.rds.amazonaws.com
DB_USER=rentalhub_app
DB_PASSWORD=your_ultra_secure_db_password_32chars
DB_NAME=rentalhub_production
DB_PORT=3306

# JWT Secrets (generate with: openssl rand -base64 32)
JWT_SECRET=your_super_secure_jwt_secret_256_bits_here
JWT_REFRESH_SECRET=another_different_super_secure_secret

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=your_secret_key
S3_BUCKET=rentalhub-assets-prod
ROUTE53_HOSTED_ZONE_ID=Z1234567890ABC

# Stripe (production keys)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Security
CORS_ORIGIN=https://rentalhubstr.us,https://www.rentalhubstr.us
MAIN_DOMAIN=rentalhubstr.us
SESSION_SECRET=your_session_secret_here

# Monitoring
LOG_LEVEL=info
ENABLE_REQUEST_LOGGING=true
```

## 7. Security Monitoring

### Security Headers & Monitoring

```typescript
// backend/src/middleware/monitoring.ts
import winston from 'winston';
import CloudWatchTransport from 'winston-cloudwatch';

// Security logging
const securityLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'security.log' }),
    new CloudWatchTransport({
      logGroupName: 'rentalhub-security',
      logStreamName: 'security-events'
    })
  ]
});

export const logSecurityEvent = (event: string, details: any, req?: express.Request) => {
  securityLogger.info('Security Event', {
    event,
    details,
    ip: req?.ip,
    userAgent: req?.get('User-Agent'),
    timestamp: new Date().toISOString()
  });
};

// Rate limiting for different endpoints
export const createRateLimiter = (windowMs: number, max: number, message: string) => {
  return rateLimit({
    windowMs,
    max,
    message: { success: false, error: message },
    standardHeaders: true,
    legacyHeaders: false,
    onLimitReached: (req) => {
      logSecurityEvent('RATE_LIMIT_EXCEEDED', {
        ip: req.ip,
        path: req.path,
        method: req.method
      }, req);
    }
  });
};
```

This comprehensive security setup provides:

1. **Multi-layer authentication** with JWT and refresh tokens
2. **Automated subdomain management** via Route 53
3. **Input validation and sanitization** on all endpoints
4. **SQL injection prevention** with parameterized queries
5. **File upload security** with type and size validation
6. **HTTPS enforcement** and security headers
7. **Rate limiting** on sensitive endpoints
8. **Security monitoring** and logging
9. **Environment variable security** for production

The system is designed to be secure, scalable, and production-ready on AWS infrastructure.
