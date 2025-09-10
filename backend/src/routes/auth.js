import express from 'express';
import db from '../db.js';

const router = express.Router();

// Simple login endpoint (no JWT for prototype)
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = await db('users')
      .where({ username, password })
      .first();
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // In production, return JWT token instead of user data
    res.json({ 
      user: { 
        id: user.id, 
        username: user.username, 
        role: user.role 
      } 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

