const asyncHandler = require('express-async-handler');
const Coupon = require('../models/Coupon');

exports.getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find({ active: true });
  res.json(coupons);
});

exports.createCoupon = asyncHandler(async (req, res) => {
  const { code, discountPercent, expiresAt } = req.body;
  if (!code || typeof discountPercent !== 'number') {
    res.status(400);
    throw new Error('Coupon code and numeric discountPercent are required');
  }
  if (discountPercent <= 0 || discountPercent > 100) {
    res.status(400);
    throw new Error('discountPercent must be between 1 and 100');
  }
  const coupon = await Coupon.create({ code, discountPercent, expiresAt });
  res.status(201).json(coupon);
});

exports.updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) { res.status(404); throw new Error('Coupon not found'); }
  Object.assign(coupon, req.body);
  await coupon.save();
  res.json(coupon);
});

exports.deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) { res.status(404); throw new Error('Coupon not found'); }
  await coupon.remove();
  res.json({ message: 'Coupon deleted' });
});
