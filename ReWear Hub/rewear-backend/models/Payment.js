// backend/models/Payment.js
import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        qty: { type: Number, default: 1 },
        price: { type: Number, default: 0 },
        title: String,
      },
    ],
    amount: { type: Number, required: true },
    transaction_uuid: { type: String, required: true, unique: true },
    product_code: { type: String, required: true },
    status: {
      type: String,
      enum: ['initiated', 'pending', 'success', 'failed'],
      default: 'initiated',
    },
    gatewayResponse: { type: Object, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model('Payment', paymentSchema);
