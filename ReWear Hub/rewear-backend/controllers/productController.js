import Product from '../models/Product.js';

export const createProductController = async (req, res) => {
  try {
    const { title, description, price, condition, category, size, material } = req.body;

    if (!title || !price || !category) {
      return res.status(400).json({ message: 'Required fields missing' });
    }

    const photos = req.files?.map((file) => `/uploads/products/${file.filename}`) || [];

    const product = await Product.create({
      title,
      description,
      price,
      condition,
      category,
      size,
      material,
      photos,
      postedBy: req.user._id,
    });

    res.status(201).json({ message: 'Product created', product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error creating product' });
  }
};

export const getAllProductsController = async (req, res) => {
  try {
    const { category, size, condition, priceRange, material } = req.query;

    const filter = {};

    if (category) filter.category = category;
    if (size) filter.size = size;
    if (condition) filter.condition = condition;
    if (material) filter.material = material;

    if (priceRange === 'low') filter.price = { $lt: 500 };
    else if (priceRange === 'medium') filter.price = { $gte: 500, $lte: 1000 };
    else if (priceRange === 'high') filter.price = { $gt: 1000 };

    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .populate('category', 'name')
      .populate('postedBy', 'fullName email avatar');

    res.status(200).json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch products' });
  }
};

export const getSingleProductController = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('postedBy', 'fullName email avatar _id')
      .populate('category', 'name')
      .lean();

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.seller = {
      _id: product.postedBy._id,
      name: product.postedBy.fullName,
      avatar: product.postedBy.avatar || '',
    };

    res.status(200).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching product' });
  }
};

export const deleteProductController = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting product' });
  }
};

export const updateProductController = async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!updated) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json({ message: 'Product updated', product: updated });
  } catch (err) {
    res.status(500).json({ message: 'Error updating product' });
  }
};

export const getUserProductsController = async (req, res) => {
  try {
    const products = await Product.find({ postedBy: req.params.userId }).sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching user products' });
  }
};
