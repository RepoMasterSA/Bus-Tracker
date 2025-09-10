import express from 'express';
import authRoutes from './auth.js';
import busRoutes from './buses.js';
import locationRoutes from './locations.js';

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ ok: true });
});

// Mount route modules
router.use('/auth', authRoutes);
router.use('/buses', busRoutes);
router.use('/locations', locationRoutes);

export default router;

