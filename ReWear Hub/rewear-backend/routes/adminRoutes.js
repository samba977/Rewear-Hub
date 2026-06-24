// backend/routes/adminRoutes.js
import express from 'express';
import {
  getAllUsersController,
  suspendUserController,
  deleteUserController,
  deleteReviewController,
  getDashboardStatsController,
  getAllOrdersController,
  deleteOrderController,
  updateOrderStatusController,
  getAllProductsController,
  getAllReviewsController,
  getAllReportsController,
  verifySellerController,
  // ⬇️ add this import
  deleteReportController,
} from '../controllers/adminController.js';

import { deleteProductController } from '../controllers/productController.js';
import { requireSignIn, isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// USERS
router.get('/users', requireSignIn, isAdmin, getAllUsersController);
router.put('/users/:id/suspend', requireSignIn, isAdmin, suspendUserController);
router.delete('/users/:id', requireSignIn, isAdmin, deleteUserController);

// VERIFY SELLER
router.put('/verify-seller/:userId', requireSignIn, isAdmin, verifySellerController);

// REVIEWS
router.get('/reviews', requireSignIn, isAdmin, getAllReviewsController);
router.delete('/reviews/:id', requireSignIn, isAdmin, deleteReviewController);

// ORDERS
router.get('/orders', requireSignIn, isAdmin, getAllOrdersController);
router.put('/orders/:orderId/status', requireSignIn, isAdmin, updateOrderStatusController);
router.delete('/orders/:orderId', requireSignIn, isAdmin, deleteOrderController);

// PRODUCTS
router.get('/products', requireSignIn, isAdmin, getAllProductsController);
router.delete('/products/:id', requireSignIn, isAdmin, deleteProductController);

// REPORTS
router.get('/reports', requireSignIn, isAdmin, getAllReportsController);
// ⬇️ add this line
router.delete('/reports/:id', requireSignIn, isAdmin, deleteReportController);

// DASHBOARD STATS
router.get('/stats', requireSignIn, isAdmin, getDashboardStatsController);

export default router;
