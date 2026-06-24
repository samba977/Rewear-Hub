// backend/controllers/adminController.js

import User from '../models/User.js';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Report from '../models/Report.js';

/* =========================
   USERS
   ========================= */

// GET all users
export const getAllUsersController = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

// SUSPEND or Reactivate user
export const suspendUserController = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isSuspended = !user.isSuspended;
    await user.save();

    res.status(200).json({
      message: user.isSuspended ? 'User suspended' : 'User reactivated',
      user,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update suspension status' });
  }
};

// DELETE user
export const deleteUserController = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete user' });
  }
};

/* =========================
   PRODUCTS
   ========================= */

// GET all products
export const getAllProductsController = async (req, res) => {
  try {
    const products = await Product.find().populate('category', 'name');
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch products' });
  }
};

/* =========================
   REVIEWS
   ========================= */

// GET all seller reviews
export const getAllReviewsController = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('reviewer', 'fullName email')
      .populate('seller', 'fullName email')
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
};

// DELETE review
export const deleteReviewController = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Review.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Review not found' });

    res.status(200).json({ message: 'Review deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete review' });
  }
};

/* =========================
   ORDERS
   ========================= */

// GET all orders
export const getAllOrdersController = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('buyer', 'fullName email')
      .populate('product', 'title price');
    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
};

// DELETE order
export const deleteOrderController = async (req, res) => {
  try {
    const { orderId } = req.params;
    const deleted = await Order.findByIdAndDelete(orderId);
    if (!deleted) return res.status(404).json({ message: 'Order not found' });

    res.status(200).json({ message: 'Order deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete order' });
  }
};

// UPDATE order status
export const updateOrderStatusController = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { deliveryStatus } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.deliveryStatus = deliveryStatus;
    await order.save();

    res.status(200).json({ message: 'Order status updated', order });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update order status' });
  }
};

/* =========================
   DASHBOARD
   ========================= */

export const getDashboardStatsController = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalReviews = await Review.countDocuments();
    const totalReports = await Report.countDocuments();

    res.status(200).json({
      totalUsers,
      totalProducts,
      totalOrders,
      totalReviews,
      totalReports,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch dashboard stats' });
  }
};

/* =========================
   REPORTS
   ========================= */

// GET all reports
export const getAllReportsController = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('reportedBy', 'fullName email')
      .populate('reportedUser', 'fullName email avatar phone')
      .sort({ createdAt: -1 });

    res.status(200).json(reports);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch reports' });
  }
};

// DELETE a report
export const deleteReportController = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Report.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Report not found' });
    res.status(200).json({ message: 'Report deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete report' });
  }
};

/* =========================
   VERIFY SELLER (Manual)
   ========================= */

export const verifySellerController = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isSeller = true;
    user.sellerVerified = true;

    await user.save();

    res.status(200).json({ message: 'Seller verified successfully', user });
  } catch (err) {
    console.error('Verify Seller Error:', err);
    res.status(500).json({ message: 'Server error during seller verification' });
  }
};
