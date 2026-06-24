// backend/routes/authRoutes.js
import express from 'express';
import {
  registerController,
  loginController,
  getCurrentUserController,
} from '../controllers/authController.js';
import {
  registerInitiateController,
  registerVerifyController,
  resendOtpController,
} from '../controllers/otpRegisterController.js';
import { requireSignIn } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { registerSchema, loginSchema } from '../validators/userValidation.js';

const router = express.Router();

// Legacy non-OTP register (optional)
router.post('/register', validate(registerSchema), registerController);

// ✅ OTP registration endpoints (NO extra /auth here)
router.post('/register/initiate', registerInitiateController);
router.post('/register/verify', registerVerifyController);
router.post('/otp/resend', resendOtpController);

// Auth
router.post('/login', validate(loginSchema), loginController);
router.get('/me', requireSignIn, getCurrentUserController);

export default router;
