// controllers/cartController.js

import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

// GET user's cart
export const getCartController = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    res.status(200).json({ success: true, cart: cart || { items: [] } });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
};

// ADD product to cart
export const addToCartController = async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ error: 'Product ID is required' });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: [{ product: product._id }],
      });
    } else {
      const alreadyInCart = cart.items.find(
        (item) => item.product.toString() === productId
      );

      if (!alreadyInCart) {
        cart.items.push({ product: product._id });
      }
    }

    await cart.save();
    const populatedCart = await Cart.findById(cart._id).populate('items.product');

    res.status(200).json({ success: true, cart: populatedCart });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ error: 'Failed to add to cart' });
  }
};

// REMOVE product from cart
export const removeFromCartController = async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ error: 'Product ID is required' });

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ error: 'Cart not found' });

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );
    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate('items.product');

    res.status(200).json({ success: true, cart: populatedCart });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove from cart' });
  }
};
