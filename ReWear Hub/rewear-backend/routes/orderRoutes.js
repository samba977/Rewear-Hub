// backend/routes/orderRoutes.js
import express from 'express';
import {
  createOrderController,
  placeCODOrderController,
  getOrdersByUserController,
  getOrdersForSellerController,
  updateOrderStatusController,
  deleteOrderController,
  markOrderDoneController,
  getCompletedOrdersForAdminController,
  adminDeleteOrderController,
} from '../controllers/orderController.js';
import { requireSignIn, isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Create order (direct / eSewa flow)
router.post('/', requireSignIn, createOrderController);

// Cash on Delivery (from cart)
router.post('/cod', requireSignIn, placeCODOrderController);

// Buyer & Seller views
router.get('/buyer', requireSignIn, getOrdersByUserController);
router.get('/seller', requireSignIn, getOrdersForSellerController);

// Seller/Admin mark as completed (✔)
router.put('/:id/done', requireSignIn, markOrderDoneController);

// Optional granular status update (seller)
router.put('/:orderId/status', requireSignIn, updateOrderStatusController);

// Seller delete own order
router.delete('/:id', requireSignIn, deleteOrderController);

// Admin totals (completed orders) & admin delete
router.get('/admin/completed', requireSignIn, isAdmin, getCompletedOrdersForAdminController);
router.delete('/admin/:id', requireSignIn, isAdmin, adminDeleteOrderController);

export default router;
