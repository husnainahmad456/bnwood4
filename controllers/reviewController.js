const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const Product = require('../models/Product');

exports.createReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;
  if (!productId) {
    res.status(400);
    throw new Error('productId is required');
  }
  if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
    res.status(400);
    throw new Error('rating must be a number between 1 and 5');
  }
  if (!comment || typeof comment !== 'string' || comment.trim().length === 0) {
    res.status(400);
    throw new Error('comment is required and must not be empty');
  }
  const review = await Review.create({ user: req.user._id, product: productId, rating, comment });
  await Product.findByIdAndUpdate(productId, { $push: { reviews: review._id } });
  res.status(201).json(review);
});

exports.getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId }).populate('user', 'name');
  res.json(reviews);
});

exports.getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find().populate('user', 'name email').populate('product', 'title');
  res.json(reviews);
});

exports.getPublicReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find().populate('user', 'name').sort({ createdAt: -1 }).limit(6);
  res.json(reviews);
});

exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) { res.status(404); throw new Error('Review not found'); }
  await review.remove();
  res.json({ message: 'Review deleted' });
});
