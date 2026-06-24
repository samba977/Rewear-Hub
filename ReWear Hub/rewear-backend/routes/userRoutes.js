// backend/routes/userRoutes.js
import express from 'express';
import { requireSignIn, isAdmin } from '../middleware/authMiddleware.js';
import upload from '../middleware/upload.js';
import {
  getUserProfileController,
  updateUserProfileController,
  uploadAvatarController,
  getUserDashboard,
  verifyUserController,
  sendEmailOtpController,
  verifyEmailOtpController,
  getUserById,
  reportUserController,
  verifySellerController,
  submitSellerApplicationController,
} from '../controllers/userController.js';

const router = express.Router();

/* ---------------- Profile & Dashboard ---------------- */
router.get('/profile/:userId', requireSignIn, getUserProfileController);
router.put('/profile/:userId', requireSignIn, updateUserProfileController);
router.get('/dashboard', requireSignIn, getUserDashboard);

/* ---------------- Avatar Upload ---------------- */
router.post(
  '/avatar/:userId',
  requireSignIn,
  upload.single('avatar'),
  uploadAvatarController
);

/* ---------------- Email OTP ---------------- */
router.post('/email/send-otp', sendEmailOtpController);
router.post('/email/verify-otp', verifyEmailOtpController);

/* ---------------- User Info & Report ---------------- */
router.get('/info/:id', requireSignIn, getUserById);
router.post('/report/:userId', requireSignIn, reportUserController);

/* ---------------- Seller Flow ---------------- */
router.post('/seller/application', requireSignIn, submitSellerApplicationController);
router.put('/verify-seller', requireSignIn, verifySellerController);

/* ---------------- Admin: Verify User ---------------- */
router.put('/verify/:userId', requireSignIn, isAdmin, verifyUserController);

/* ---------------- Compatibility Alias ---------------- */
router.get('/:id', requireSignIn, getUserById);

export default router;
