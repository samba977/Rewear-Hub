import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
    },
    price: {
      type: Number,
      required: true,
    },
    condition: {
      type: String,
      enum: ['new', 'used'],
      default: 'used',
    },
    size: {
      type: String,
      enum: ['XS', 'S', 'M', 'L', 'XL'],
    },
    material: {
      type: String,
      enum: ['cotton', 'wool', 'denim', 'silk', 'leather', 'polyester'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    photos: [
      {
        type: String,
      },
    ],
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    isSold: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
