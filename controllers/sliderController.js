const asyncHandler = require('express-async-handler');
const Slider = require('../models/Slider');
const cloudinary = require('../utils/cloudinary');

exports.getSliders = asyncHandler(async (req, res) => {
  const slides = await Slider.find().sort({ order: 1 });
  res.json(slides);
});

exports.createSlider = asyncHandler(async (req, res) => {
  const data = req.body;
  if (!data.title || !data.title.trim()) {
    res.status(400);
    throw new Error('Slider title is required');
  }
  if (data.image && !data.image.url) {
    const up = await cloudinary.uploader.upload(data.image, { folder: 'bnwood/slider' });
    data.image = { url: up.secure_url, public_id: up.public_id };
  }
  const slide = await Slider.create(data);
  res.status(201).json(slide);
});

exports.deleteSlider = asyncHandler(async (req, res) => {
  const slide = await Slider.findById(req.params.id);
  if (!slide) { res.status(404); throw new Error('Slider not found'); }
  await slide.remove();
  res.json({ message: 'Slide removed' });
});

exports.updateSlider = asyncHandler(async (req, res) => {
  const slide = await Slider.findById(req.params.id);
  if (!slide) { res.status(404); throw new Error('Slider not found'); }
  Object.assign(slide, req.body);
  await slide.save();
  res.json(slide);
});
