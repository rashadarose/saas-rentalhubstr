import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWTPayload } from '@property-rental/shared';
import Database from '../database';

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ success: false, error: 'Invalid token' });
  }
};

export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Insufficient permissions' });
    }

    next();
  };
};

// Site ownership verification
export const verifySiteOwnership = async (req: Request, res: Response, next: NextFunction) => {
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
