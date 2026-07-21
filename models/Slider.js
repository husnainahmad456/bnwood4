const mongoose = require('mongoose');

const sliderSchema = new mongoose.Schema({
  title: String,
  subtitle: String,
  image: { url: String, public_id: String },
  buttonText: String,
  buttonLink: String,
  order: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Slider', sliderSchema);
