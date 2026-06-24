// backend/middleware/authMiddleware.js  (REPLACE FILE)
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const getToken = (req) => {
  const h = req.headers.authorization || req.headers.Authorization;
  if (h && h.startsWith('Bearer ')) return h.split(' ')[1];
  if (req.cookies?.token) return req.cookies.token; // optional cookie support
  return null;
};

export const requireSignIn = async (req, res, next) => {
  try {
    const token = getToken(req);
    if (!token) return res.status(401).json({ message: 'No token provided' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Support tokens that were signed as { id: "..."} or { _id: "..." }
    const userId = decoded.id || decoded._id;
    if (!userId) return res.status(401).json({ message: 'Invalid token payload' });

    const user = await User.findById(userId).select('_id fullName email role isSuspended');
    if (!user) return res.status(401).json({ message: 'User not found' });
    if (user.isSuspended) return res.status(403).json({ message: 'Account suspended' });

    req.user = user; // attach full user doc with _id + role
    next();
  } catch (err) {
    console.error('requireSignIn error:', err);
    return res.status(401).json({ message: 'Unauthorized access' });
  }
};

export const isAdmin = (req, res, next) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: Admin only' });
    }
    next();
  } catch (err) {
    console.error('isAdmin error:', err);
    return res.status(500).json({ message: 'Server error in admin check' });
  }
};
