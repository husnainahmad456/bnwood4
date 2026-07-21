const mongoose = require('mongoose');
const itemSchema = new mongoose.Schema({ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, qty: { type: Number, min: 1, required: true }, price: { type: Number, required: true } }, { _id: false });
module.exports = mongoose.model('Cart', new mongoose.Schema({ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true }, items: [itemSchema], coupon: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' } }, { timestamps: true }));
