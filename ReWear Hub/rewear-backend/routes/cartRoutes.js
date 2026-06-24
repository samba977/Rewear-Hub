// routes/cartRoutes.js

import express from 'express';
import {
  addToCartController,
  removeFromCartController,
  getCartController,
} from '../controllers/cartController.js';
import { requireSignIn } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', requireSignIn, getCartController);
router.post('/add', requireSignIn, addToCartController);
router.post('/remove', requireSignIn, removeFromCartController);

export default router;
