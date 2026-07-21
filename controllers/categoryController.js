const asyncHandler = require('express-async-handler');
const Category = require('../models/Category');

exports.getCategories = asyncHandler(async (req, res) => {
  const cats = await Category.find({}).sort({ name: 1 });
  res.json(cats);
});

exports.getCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findOne({ slug: req.params.slug });
  if (!cat) { res.status(404); throw new Error('Category not found'); }
  res.json(cat);
});

exports.createCategory = asyncHandler(async (req, res) => {
  const { name, slug, description } = req.body;
  if (!name || !slug) {
    res.status(400);
    throw new Error('Category name and slug are required');
  }
  const exists = await Category.findOne({ slug });
  if (exists) { res.status(400); throw new Error('Category already exists'); }
  const cat = await Category.create({ name, slug, description });
  res.status(201).json(cat);
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) { res.status(404); throw new Error('Category not found'); }
  if (req.body.slug && req.body.slug !== cat.slug) {
    const exists = await Category.findOne({ slug: req.body.slug });
    if (exists) {
      res.status(400);
      throw new Error('Category slug already exists');
    }
  }
  Object.assign(cat, req.body);
  await cat.save();
  res.json(cat);
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) { res.status(404); throw new Error('Category not found'); }
  await cat.remove();
  res.json({ message: 'Category removed' });
});
