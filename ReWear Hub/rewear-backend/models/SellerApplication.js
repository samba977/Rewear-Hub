// backend/models/SellerApplication.js
import mongoose from 'mongoose';

const sellerApplicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    shopName: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    govIdType: { type: String, required: true },
    govIdNumber: { type: String, required: true },
    categories: [{ type: String, required: true }],
    bio: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

export default mongoose.model('SellerApplication', sellerApplicationSchema);
