const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Product = require('../models/Product');

exports.getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist');
  res.json(user.wishlist || []);
});

exports.addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  if (!user.wishlist.includes(productId)) {
    user.wishlist.push(productId);
    await user.save();
  }
  const populated = await User.findById(req.user._id).populate('wishlist');
  res.json(populated.wishlist);
});

exports.removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
  await user.save();
  const populated = await User.findById(req.user._id).populate('wishlist');
  res.json(populated.wishlist);
});
