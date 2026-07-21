const asyncHandler = require('express-async-handler');
const GalleryItem = require('../models/GalleryItem');
const cloudinary = require('../utils/cloudinary');

exports.getGallery = asyncHandler(async (req, res) => {
  const items = await GalleryItem.find().sort({ createdAt: -1 });
  res.json(items);
});

exports.createGalleryItem = asyncHandler(async (req, res) => {
  const data = req.body;
  if (!data.title || !data.title.trim()) {
    res.status(400);
    throw new Error('Gallery item title is required');
  }
  const uploads = {};
  if (data.beforeImage && !data.beforeImage.url) {
    const up = await cloudinary.uploader.upload(data.beforeImage, { folder: 'bnwood/gallery' });
    uploads.beforeImage = { url: up.secure_url, public_id: up.public_id };
  }
  if (data.afterImage && !data.afterImage.url) {
    const up = await cloudinary.uploader.upload(data.afterImage, { folder: 'bnwood/gallery' });
    uploads.afterImage = { url: up.secure_url, public_id: up.public_id };
  }
  const item = await GalleryItem.create({ ...data, ...uploads });
  res.status(201).json(item);
});

exports.deleteGalleryItem = asyncHandler(async (req, res) => {
  const item = await GalleryItem.findById(req.params.id);
  if (!item) { res.status(404); throw new Error('Gallery item not found'); }
  await item.remove();
  res.json({ message: 'Gallery item removed' });
});

exports.updateGalleryItem = asyncHandler(async (req, res) => {
  const item = await GalleryItem.findById(req.params.id);
  if (!item) { res.status(404); throw new Error('Gallery item not found'); }
  Object.assign(item, req.body);
  await item.save();
  res.json(item);
});
