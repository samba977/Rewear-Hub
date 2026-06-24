// backend/controllers/userController.js
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Otp from '../models/Otp.js';
import Report from '../models/Report.js';
import SellerApplication from '../models/SellerApplication.js';
import { sendOtpEmail } from '../utils/emailService.js';

/* ===== Get user profile ===== */
const getUserProfileController = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
};

/* ===== Update user profile ===== */
const updateUserProfileController = async (req, res) => {
  try {
    const updates = req.body;
    const updated = await User.findByIdAndUpdate(req.params.userId, updates, { new: true });
    res.status(200).json({ message: 'Profile updated', user: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
};

/* ===== Upload user avatar ===== */
const uploadAvatarController = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image uploaded' });

    const publicPath = req.file.filename
      ? `/uploads/${req.file.filename}`
      : (req.file.path || '').replace(/\\/g, '/');

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { avatar: publicPath },
      { new: true }
    ).select('avatar');

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.status(200).json({ message: 'Avatar uploaded', avatar: user.avatar });
  } catch (err) {
    res.status(500).json({ message: 'Failed to upload avatar' });
  }
};

/* ===== Get dashboard data (fixed orders for buyer) ===== */
const getUserDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    const [user, products, orders] = await Promise.all([
      User.findById(userId).select('-password'),
      Product.find({ postedBy: userId }).sort({ createdAt: -1 }),
      Order.find({ buyer: userId })
        .populate({ path: 'product', select: 'title photos price condition' })
        .sort({ createdAt: -1 }),
    ]);

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ user, products, orders });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard data' });
  }
};

/* ===== Verify user (generic) ===== */
const verifyUserController = async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(
      req.params.userId,
      { verified: true },
      { new: true }
    );
    res.status(200).json({ message: 'User verified', user: updated });
  } catch (err) {
    res.status(500).json({ message: 'Verification failed' });
  }
};

/* ===== Send Gmail OTP ===== */
const sendEmailOtpController = async (req, res) => {
  try {
    const { email } = req.body;
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60000);

    await Otp.findOneAndDelete({ email });
    await Otp.create({ email, code, expiresAt });

    await sendOtpEmail(email, code);
    res.status(200).json({ message: 'OTP sent to email' });
  } catch (err) {
    console.error('Email OTP Error:', err);
    res.status(500).json({ message: 'Failed to send OTP' });
  }
};

/* ===== Verify Gmail OTP ===== */
const verifyEmailOtpController = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const existing = await Otp.findOne({ email });

    if (!existing) return res.status(400).json({ message: 'No OTP found' });
    if (existing.code !== otp) return res.status(400).json({ message: 'Invalid OTP' });
    if (existing.expiresAt < new Date()) return res.status(400).json({ message: 'OTP expired' });

    await Otp.deleteOne({ email });
    const updatedUser = await User.findOneAndUpdate(
      { email },
      { emailVerified: true },
      { new: true }
    );

    res.status(200).json({ message: 'Email verified', user: updatedUser });
  } catch (err) {
    console.error('Verify OTP Error:', err);
    res.status(500).json({ message: 'OTP verification failed' });
  }
};

/* ===== Get user by ID (minimal) ===== */
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('fullName avatar');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch user' });
  }
};

/* ===== Report a user ===== */
const reportUserController = async (req, res) => {
  try {
    const { reason } = req.body;
    const reportedBy = req.user._id;
    const reportedUser = req.params.userId;

    if (!reason) return res.status(400).json({ message: 'Reason is required' });

    const report = await Report.create({ reportedBy, reportedUser, reason });
    res.status(201).json({ message: 'Report submitted successfully', report });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit report' });
  }
};

/* ===== Submit Seller Application ===== */
const submitSellerApplicationController = async (req, res) => {
  try {
    const userId = req.user._id;

    const {
      name, phone, address, city,
      region, postal, country,
      govIdType, govIdNumber, bio
    } = req.body;

    if (!name || !phone || !address || !city || !govIdType || !govIdNumber) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const upsert = await SellerApplication.findOneAndUpdate(
      { user: userId },
      {
        name, phone, address, city,
        region, postal, country,
        govIdType, govIdNumber, bio,
        status: 'pending',
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ message: 'Application saved', application: upsert });
  } catch (err) {
    console.error('Seller Application Error:', err);
    res.status(500).json({ message: 'Failed to save application' });
  }
};

/* ===== Become a Verified Seller ===== */
const verifySellerController = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isSeller = true;
    user.sellerVerified = true;
    await user.save();

    await SellerApplication.findOneAndUpdate(
      { user: user._id },
      { status: 'approved' },
      { new: true }
    );

    res.status(200).json({
      message: 'Seller profile activated',
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        isSeller: user.isSeller,
        sellerVerified: user.sellerVerified,
      },
    });
  } catch (err) {
    console.error('Verify Seller Error:', err);
    res.status(500).json({ message: 'Failed to activate seller profile' });
  }
};

export {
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
};
