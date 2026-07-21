const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const Review = require('../models/Review');

exports.getStats = asyncHandler(async (req, res) => {
  const totalProducts = await Product.countDocuments();
  const totalOrders = await Order.countDocuments();
  const totalCustomers = await User.countDocuments({ isAdmin: false });
  const revenueAgg = await Order.aggregate([{ $group: { _id: null, revenue: { $sum: '$totalPrice' } } }]);
  const revenue = revenueAgg[0] ? revenueAgg[0].revenue : 0;
  const ordersByStatus = await Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  res.json({ totalProducts, totalOrders, totalCustomers, revenue, ordersByStatus });
});

exports.getCustomers = asyncHandler(async (req, res) => {
  const customers = await User.find({ isAdmin: false }).select('-password');
  res.json(customers);
});

exports.getReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find().populate('user', 'name email').populate('product', 'title');
  res.json(reviews);
});

exports.getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').populate('items.product', 'title');
  res.json(orders);
});
