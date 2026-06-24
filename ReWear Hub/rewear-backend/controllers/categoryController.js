// controllers/categoryController.js

import Category from '../models/Category.js';

export const getAllCategoriesController = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.status(200).json(categories);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
};
