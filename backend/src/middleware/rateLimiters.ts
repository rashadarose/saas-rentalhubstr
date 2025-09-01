import express from 'express';
import rateLimit from 'express-rate-limit';

/**
 * Rate limiting middleware configurations
 * Provides different rate limiters for different types of endpoints
 */

// Standard limiter for general API endpoints
export const standardLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Stricter limiter for authentication endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 auth requests per windowMs
  message: 'Too many authentication attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Very strict limiter for sensitive operations
export const sensitiveOpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit each IP to 10 requests per hour
  message: 'Too many sensitive operations attempted, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Allow list for trusted IPs that bypass rate limiting
// Can be configured from environment variables
const trustedIps = (process.env.TRUSTED_IPS || '127.0.0.1,::1').split(',');

// IP-based whitelist middleware
export const ipWhitelist = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const ip = req.ip || req.connection.remoteAddress || '';
  if (trustedIps.includes(ip)) {
    // Skip rate limiting for trusted IPs
    return next();
  }
  // For non-trusted IPs, continue to the rate limiter
  return standardLimiter(req, res, next);
};

// Dynamic rate limiter that can be adjusted based on user role or other criteria
export const createDynamicRateLimiter = (options: {
  windowMs?: number,
  maxRequests?: number,
  message?: string
}) => {
  return rateLimit({
    windowMs: options.windowMs || 15 * 60 * 1000,
    max: options.maxRequests || 100,
    message: options.message || 'Too many requests, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  });
};
