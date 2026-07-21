const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Payment = require('../models/Payment');
const Product = require('../models/Product');
const statuses = ['Pending', 'Payment Pending', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Returned'];

exports.createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, paymentResult, itemsPrice, shippingPrice, taxPrice, totalPrice } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error('Order items are required');
  }
  if (typeof totalPrice !== 'number') {
    res.status(400);
    throw new Error('totalPrice must be a number');
  }
  for (const item of items) { const product = await Product.findById(item.product); if (!product || product.stock < item.qty) { res.status(400); throw new Error(`Unavailable item: ${item.name || item.product}`); } item.price = product.salePrice || product.price; }
  const order = await Order.create({
    user: req.user._id,
    items,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice, paymentResult,
  });
  if (paymentMethod !== 'Cash on Delivery') await Payment.create({ order: order._id, method: paymentMethod, receiptUrl: paymentResult?.receiptUrl });
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], coupon: null });
  res.status(201).json(order);
});

exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user items.product');
  if (!order) { res.status(404); throw new Error('Order not found'); }
  res.json(order);
});

exports.getUserOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (req.body.status && !statuses.includes(req.body.status)) { res.status(400); throw new Error('Invalid order status'); }
  order.status = req.body.status || order.status;
  if (req.body.isPaid) { order.isPaid = true; order.paidAt = Date.now(); }
  if (req.body.deliveredAt) order.deliveredAt = req.body.deliveredAt;
  await order.save();
  if (req.body.isPaid) await Payment.findOneAndUpdate({ order: order._id }, { status: 'Verified', verifiedBy: req.user._id, verifiedAt: new Date() });
  res.json(order);
});

exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (!['Pending', 'Payment Pending', 'Confirmed'].includes(order.status)) { res.status(400); throw new Error('This order can no longer be cancelled'); }
  order.status = 'Cancelled'; await order.save(); res.json(order);
});

exports.invoice = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id }).populate('user');
  if (!order) { res.status(404); throw new Error('Order not found'); }
  res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Content-Disposition', `attachment; filename=BNwood-${order._id}.html`);
  res.send(`<!doctype html><html><body style="font-family:Arial;padding:32px"><h1>BNwood Invoice</h1><p>Order #${order._id}</p><p>Customer: ${order.user.name}</p><table width="100%" border="1" cellspacing="0" cellpadding="8"><tr><th align="left">Item</th><th>Qty</th><th>Price</th></tr>${order.items.map(i=>`<tr><td>${i.name}</td><td>${i.qty}</td><td>Rs. ${i.price}</td></tr>`).join('')}</table><h2>Total: Rs. ${order.totalPrice}</h2><p>Status: ${order.status}</p></body></html>`);
});
