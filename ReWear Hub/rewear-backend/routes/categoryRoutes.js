// routes/categoryRoutes.js

import express from 'express';
import { getAllCategoriesController } from '../controllers/categoryController.js';

const router = express.Router();

// GET ALL CATEGORIES
router.get('/', getAllCategoriesController);

export default router;
