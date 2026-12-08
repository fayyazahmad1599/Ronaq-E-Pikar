import express from 'express';
import asyncHandler from 'express-async-handler';
import Product from '../models/productModel.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Get all products with filtering, sorting, pagination
// @route   GET /api/products
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const pageSize = Number(req.query.pageSize) || 12;
    const page = Number(req.query.pageNumber) || 1;

    const keyword = req.query.keyword
      ? { name: { $regex: req.query.keyword, $options: 'i' } }
      : {};
    const category = req.query.category ? { category: req.query.category } : {};
    const subCategoryList = req.query.subCategory
      ? req.query.subCategory.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const subCategory = subCategoryList.length > 0 ? { subCategory: { $in: subCategoryList } } : {};
    const sizeList = req.query.size
      ? req.query.size.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const sizes = sizeList.length > 0 ? { sizes: { $in: sizeList } } : {};
    const minPrice = req.query.minPrice ? { price: { $gte: Number(req.query.minPrice) } } : {};
    const maxPrice = req.query.maxPrice
      ? { price: { ...minPrice.price, $lte: Number(req.query.maxPrice) } }
      : {};
    const isFeatured = req.query.featured ? { isFeatured: true } : {};
    const isNewArrival = req.query.newArrival ? { isNewArrival: true } : {};
    const isSale = req.query.sale ? { isSale: true } : {};

    const filters = {
      ...keyword,
      ...category,
      ...subCategory,
      ...sizes,
      ...isFeatured,
      ...isNewArrival,
      ...isSale,
    };

    if (req.query.minPrice || req.query.maxPrice) {
      filters.price = {};
      if (req.query.minPrice) filters.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) filters.price.$lte = Number(req.query.maxPrice);
    }

    let sortOption = { createdAt: -1 };
    if (req.query.sort === 'price_asc') sortOption = { price: 1 };
    if (req.query.sort === 'price_desc') sortOption = { price: -1 };
    if (req.query.sort === 'rating') sortOption = { rating: -1 };

    const count = await Product.countDocuments(filters);
    const products = await Product.find(filters)
      .sort(sortOption)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({ products, page, pages: Math.ceil(count / pageSize), count });
  })
);

// @desc    Get single product
// @route   GET /api/products/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  })
);

// @desc    Create product review
// @route   POST /api/products/:id/reviews
router.post(
  '/:id/reviews',
  protect,
  asyncHandler(async (req, res) => {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (product) {
      const alreadyReviewed = product.reviews.find(
        (r) => r.user.toString() === req.user._id.toString()
      );
      if (alreadyReviewed) {
        res.status(400).json({ message: 'Product already reviewed' });
        return;
      }
      const review = {
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id,
      };
      product.reviews.push(review);
      product.numReviews = product.reviews.length;
      product.rating =
        product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length;
      await product.save();
      res.status(201).json({ message: 'Review added' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  })
);

// @desc    Create product (Admin)
// @route   POST /api/products
router.post(
  '/',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const product = new Product({
      name: req.body.name || 'Sample Product',
      description: req.body.description || 'Sample description',
      price: req.body.price || 1000,
      originalPrice: req.body.originalPrice,
      images: req.body.images || [],
      category: req.body.category || 'Men',
      subCategory: req.body.subCategory,
      sizes: req.body.sizes || ['S', 'M', 'L', 'XL'],
      colors: req.body.colors || [],
      fabric: req.body.fabric,
      countInStock: req.body.countInStock || 10,
      isFeatured: req.body.isFeatured || false,
      isNewArrival: req.body.isNewArrival || false,
      isSale: req.body.isSale || false,
      discount: req.body.discount || 0,
    });
    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  })
);

// @desc    Update product (Admin)
// @route   PUT /api/products/:id
router.put(
  '/:id',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (product) {
      Object.assign(product, req.body);
      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  })
);

// @desc    Delete product (Admin)
// @route   DELETE /api/products/:id
router.delete(
  '/:id',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (product) {
      await product.deleteOne();
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  })
);

export default router;
