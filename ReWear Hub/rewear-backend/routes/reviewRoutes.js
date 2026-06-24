// routes/reviewRoutes.js

import express from 'express';
import {
  createReviewController,
  getReviewsForSellerController,
} from '../controllers/reviewController.js';
import { requireSignIn } from '../middleware/authMiddleware.js';

const router = express.Router();

// POST a review
router.post('/', requireSignIn, createReviewController);

// GET reviews for seller
router.get('/:sellerId', getReviewsForSellerController);

export default router;
