import express from 'express';
import {
  createProductController,
  getAllProductsController,
  getSingleProductController,
  deleteProductController,
  updateProductController,
  getUserProductsController,
} from '../controllers/productController.js';
import { requireSignIn } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// @route   POST /api/v1/products
// @desc    Create a new product (with photo upload)
// @access  Private
router.post('/', requireSignIn, upload.array('photos'), createProductController);

// @route   GET /api/v1/products
// @desc    Get all products with filters
// @access  Public
router.get('/', getAllProductsController);

// @route   GET /api/v1/products/:id
// @desc    Get single product by ID
// @access  Public
router.get('/:id', getSingleProductController);

// @route   DELETE /api/v1/products/:id
// @desc    Delete a product
// @access  Private
router.delete('/:id', requireSignIn, deleteProductController);

// @route   PUT /api/v1/products/:id
// @desc    Update a product
// @access  Private
router.put('/:id', requireSignIn, updateProductController);

// @route   GET /api/v1/products/user/:userId
// @desc    Get all products by user ID
// @access  Public
router.get('/user/:userId', getUserProductsController);

export default router;
