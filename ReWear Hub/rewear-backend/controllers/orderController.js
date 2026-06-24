// backend/controllers/orderController.js
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';

/* ===== Create order (direct / eSewa success) ===== */
export const createOrderController = async (req, res) => {
  try {
    const { productId, amount } = req.body;

    if (!productId || typeof amount !== 'number') {
      return res.status(400).json({ message: 'productId and amount are required' });
    }

    const product = await Product.findById(productId).populate('postedBy', '_id');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.isSold) return res.status(400).json({ message: 'Product is already sold' });

    const order = await Order.create({
      buyer: req.user._id,
      seller: product.postedBy,
      product: product._id,
      amount,
      paymentStatus: 'pending',
      deliveryStatus: 'processing',
    });

    product.isSold = true;
    await product.save();

    const populated = await Order.findById(order._id)
      .populate('buyer', 'fullName email avatar')
      .populate('seller', 'fullName email avatar')
      .populate('product', 'title photos price');

    res.status(201).json({ message: 'Order placed successfully', order: populated });
  } catch (err) {
    res.status(500).json({ message: 'Error placing order' });
  }
};

/* ===== COD order from cart ===== */
export const placeCODOrderController = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    let createdCount = 0;
    for (const item of cart.items) {
      const prod = item.product;
      if (!prod || prod.isSold) continue;

      await Order.create({
        buyer: req.user._id,
        seller: prod.postedBy,
        product: prod._id,
        amount: prod.price,
        paymentStatus: 'cod',
        deliveryStatus: 'processing',
      });

      prod.isSold = true;
      await prod.save();
      createdCount++;
    }

    await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });

    if (createdCount === 0) {
      return res.status(400).json({ message: 'No available items to place as COD orders' });
    }

    res.json({ message: 'Order(s) placed successfully (COD)', count: createdCount });
  } catch (err) {
    res.status(500).json({ message: 'Failed to place order' });
  }
};

/* ===== Buyer orders ===== */
export const getOrdersByUserController = async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('product', 'title photos price')
      .populate('seller', 'fullName email avatar')
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch user orders' });
  }
};

/* ===== Seller orders ===== */
export const getOrdersForSellerController = async (req, res) => {
  try {
    const orders = await Order.find({ seller: req.user._id })
      .populate('product', 'title photos price')
      .populate('buyer', 'fullName email avatar')
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch seller orders' });
  }
};

/* ===== Mark as Done (✔) — seller or admin ===== */
export const markOrderDoneController = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const isSeller = order.seller.toString() === req.user._id.toString();
    const isAdmin = req.user?.role === 'admin';
    if (!isSeller && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to complete this order' });
    }

    order.deliveryStatus = 'delivered';
    await order.save();

    const populated = await Order.findById(order._id)
      .populate('buyer', 'fullName email avatar')
      .populate('seller', 'fullName email avatar')
      .populate('product', 'title photos price');

    res.status(200).json({ message: 'Order marked as completed', order: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to mark as done' });
  }
};

/* ===== Update order status (seller only) ===== */
export const updateOrderStatusController = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { paymentStatus, deliveryStatus } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this order' });
    }

    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (deliveryStatus) order.deliveryStatus = deliveryStatus;

    await order.save();

    const populated = await Order.findById(order._id)
      .populate('buyer', 'fullName email avatar')
      .populate('seller', 'fullName email avatar')
      .populate('product', 'title photos price');

    res.status(200).json({ message: 'Order updated successfully', order: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update order' });
  }
};

/* ===== Delete order (seller only) ===== */
export const deleteOrderController = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findOne({ _id: id, seller: req.user._id }).populate('product');
    if (!order) {
      return res.status(404).json({ message: 'Order not found or not authorized' });
    }

    // If not delivered yet, make product available again
    if (order.product && order.deliveryStatus !== 'delivered') {
      try {
        const product = await Product.findById(order.product._id);
        if (product) {
          product.isSold = false;
          await product.save();
        }
      } catch {
        // ignore product update failure
      }
    }

    await Order.deleteOne({ _id: id });
    res.status(200).json({ message: 'Order deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting order' });
  }
};

/* ===== Admin: Completed orders list ===== */
export const getCompletedOrdersForAdminController = async (req, res) => {
  try {
    const orders = await Order.find({ deliveryStatus: 'delivered' })
      .sort({ updatedAt: -1 })
      .populate('product', 'title photos price')
      .populate('buyer', 'fullName email')
      .populate('seller', 'fullName email');

    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch completed orders' });
  }
};

/* ===== Admin: Delete any order ===== */
export const adminDeleteOrderController = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    await Order.deleteOne({ _id: id });
    res.status(200).json({ message: 'Order deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete order' });
  }
};
