// backend/routes/paymentRoutes.js
import express from 'express';
import { requireSignIn } from '../middleware/authMiddleware.js';
import {
  initiateEsewaPayment,
  verifyEsewaPayment,
} from '../controllers/paymentController.js';

const router = express.Router();

router.post('/init', requireSignIn, initiateEsewaPayment);
router.all('/verify', verifyEsewaPayment);

export default router;
