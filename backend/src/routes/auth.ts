import express from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { CreateUser, LoginSchema, ApiResponse, AuthTokens } from '@property-rental/shared';
import Database from '../database';

const router = express.Router();

// Generate JWT tokens
const generateTokens = (payload: {userId: string; email: string; name?: string; role: string}): AuthTokens => {
  const signOptions: SignOptions = {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m'
  };
  
  const refreshOptions: SignOptions = {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET!, signOptions);
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, refreshOptions);

  return { accessToken, refreshToken };
};

// Register
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('name').trim().isLength({ min: 1 }),
  body('role').optional().isIn(['admin', 'owner'])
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

    const { email, password, name, role = 'owner' } = req.body;

    // Check if user already exists
    const [existingUsers] = await Database.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    
    if (Array.isArray(existingUsers) && existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'User already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const [result] = await Database.query(
      'INSERT INTO users (email, name, password, role) VALUES (?, ?, ?, ?)',
      [email, name, hashedPassword, role]
    );

    // Get the created user
    const [users] = await Database.query(
      'SELECT id, email, name, role, created_at FROM users WHERE email = ?',
      [email]
    );
    
    const userArray = users as any[];
    const user = userArray && userArray.length > 0 ? userArray[0] : null;
    if (!user) {
      throw new Error('Failed to create user');
    }

    // Generate tokens
    const tokens = generateTokens({ 
      userId: user.id, 
      email: user.email, 
      name: user.name,
      role: user.role 
    });

    const response: ApiResponse<{ user: any; tokens: AuthTokens }> = {
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          createdAt: user.created_at
        },
        tokens
      },
      message: 'User registered successfully'
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').exists()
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

    const { email, password } = req.body;

    // Find user
    const [users] = await Database.query(
      'SELECT id, email, name, password, role, created_at FROM users WHERE email = ?',
      [email]
    );
    
    const userArray = users as any[];
    const user = userArray && userArray.length > 0 ? userArray[0] : null;
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Generate tokens
    const tokens = generateTokens({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    });

    const response: ApiResponse<{ user: any; tokens: AuthTokens }> = {
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          createdAt: user.created_at
        },
        tokens
      },
      message: 'Login successful'
    };

    res.json(response);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Refresh token
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        error: 'Refresh token required'
      });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as any;
    
    // Generate new tokens
    const tokens = generateTokens({
      userId: decoded.userId,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role
    });

    const response: ApiResponse<AuthTokens> = {
      success: true,
      data: tokens,
      message: 'Tokens refreshed successfully'
    };

    res.json(response);
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(403).json({
      success: false,
      error: 'Invalid refresh token'
    });
  }
});

// Validate session - check if current token is valid
router.get('/validate', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        error: 'No authorization header'
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'No token provided'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    // Optionally, check if user still exists in database
    const [users] = await Database.query(
      'SELECT id, email, name, role FROM users WHERE id = ?',
      [decoded.userId]
    ) as [any[], any];

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        userId: decoded.userId,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role
      },
      message: 'Session valid'
    });
  } catch (error) {
    console.error('Session validation error:', error);
    res.status(401).json({
      success: false,
      error: 'Invalid token'
    });
  }
});

export default router;
