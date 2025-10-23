// routes/userRoutes.js
import express from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { getUserProfile } from '../controllers/userController.js';

const router = express.Router();

// Simple test route
router.get('/', (req, res) => {
  res.send('User route working');
});

// Protected route to get user profile
router.get('/profile', protect, getUserProfile);

export default router;
