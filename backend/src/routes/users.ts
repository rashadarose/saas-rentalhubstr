import express from 'express';
import { authenticateToken } from '../middleware/auth';
import Database from '../database';
import jwt, { SignOptions } from 'jsonwebtoken';
import { ApiResponse, AuthTokens } from '@property-rental/shared';

// Generate JWT tokens - same implementation as in auth.ts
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

const router = express.Router();

// Get current user profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    // Mock user data for now
    const user = {
      id: req.user?.userId,
      email: req.user?.email,
      name: 'Test User',
      role: req.user?.role,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Update user profile
router.put('/me', authenticateToken, async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Name is required'
      });
    }

    // Update the user in the database
    await Database.query(
      'UPDATE users SET name = ?, updated_at = NOW() WHERE id = ?',
      [name.trim(), req.user?.userId]
    );
    
    // Get updated user
    const [users] = await Database.query(
      'SELECT id, email, name, role, created_at, updated_at FROM users WHERE id = ?',
      [req.user?.userId]
    ) as [any[], any];
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    const updatedUser = {
      id: users[0].id,
      email: users[0].email,
      name: users[0].name,
      role: users[0].role,
      createdAt: users[0].created_at,
      updatedAt: users[0].updated_at
    };

    // Generate new tokens with updated name
    const tokens = generateTokens({
      userId: updatedUser.id,
      email: updatedUser.email,
      name: updatedUser.name,
      role: updatedUser.role
    });

    res.json({
      success: true,
      data: {
        user: updatedUser,
        tokens
      },
      message: 'Profile updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

export default router;
