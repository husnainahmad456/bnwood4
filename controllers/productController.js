const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const cloudinary = require('../utils/cloudinary');

exports.getProducts = asyncHandler(async (req, res) => {
  const { search, category, min, max, sort, page = 1, limit = 12 } = req.query;
  const query = {};
  if (search) query.title = { $regex: search, $options: 'i' };
  if (category) query.category = category;
  if (min || max) query.price = {};
  if (min) query.price.$gte = Number(min);
  if (max) query.price.$lte = Number(max);

  const skip = (page - 1) * limit;
  const sortObj = {};
  if (sort === 'price_asc') sortObj.price = 1;
  else if (sort === 'price_desc') sortObj.price = -1;
  else sortObj.createdAt = -1;

  const products = await Product.find(query).populate('category').sort(sortObj).skip(skip).limit(Number(limit));
  const count = await Product.countDocuments(query);
  res.json({ products, count, page: Number(page), pages: Math.max(1, Math.ceil(count / Number(limit))) });
});

exports.getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate('category reviews');
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json(product);
});

exports.createProduct = asyncHandler(async (req, res) => {
  const data = req.body;
  if (!data.title || !data.slug || !data.price) {
    res.status(400);
    throw new Error('Product title, slug and price are required');
  }
  // images expected as array of base64 or URL; handle upload if provided
  if (data.images && data.images.length) {
    const uploads = [];
    for (const img of data.images) {
      if (img.startsWith('http')) {
        uploads.push({ url: img });
      } else {
        const up = await cloudinary.uploader.upload(img, { folder: 'bnwood/products' });
        uploads.push({ url: up.secure_url, public_id: up.public_id });
      }
    }
    data.images = uploads;
  }
  const product = await Product.create(data);
  res.status(201).json(product);
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (req.body.price && typeof req.body.price !== 'number') {
    res.status(400);
    throw new Error('price must be a number');
  }
  Object.assign(product, req.body);
  await product.save();
  res.json(product);
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  // optionally remove images from cloudinary
  await product.remove();
  res.json({ message: 'Product removed' });
});
