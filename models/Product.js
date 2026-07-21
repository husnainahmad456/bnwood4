const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  name: String,
  sku: String,
  barcode: String,
  stock: { type: Number, default: 0 },
  price: Number,
});

const imageSchema = new mongoose.Schema({
  url: String,
  public_id: String,
});

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  images: [imageSchema],
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  price: { type: Number, required: true },
  salePrice: Number,
  variants: [variantSchema],
  sku: String,
  barcode: String,
  stock: { type: Number, default: 0 },
  tags: [String],
  rating: { type: Number, default: 0 },
  reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Review' }],
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
