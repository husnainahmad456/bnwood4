const mongoose = require('mongoose');

const galleryItemSchema = new mongoose.Schema({
  title: String,
  description: String,
  beforeImage: { url: String, public_id: String },
  afterImage: { url: String, public_id: String },
  category: String,
}, { timestamps: true });

module.exports = mongoose.model('GalleryItem', galleryItemSchema);
