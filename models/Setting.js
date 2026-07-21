const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
  companyName: { type: String, default: 'BNwood' },
  tagline: { type: String, default: 'Premium Wooden Furniture & Home Interior Solutions' },
  contact: {
    phone: String,
    email: String,
    address: String,
    whatsapp: String,
  },
  businessHours: [{ day: String, hours: String }],
  social: {
    facebook: String,
    instagram: String,
    linkedin: String,
  },
  homepageSlider: [{ title: String, subtitle: String, image: { url: String, public_id: String }, buttonText: String, buttonLink: String }],
  seo: {
    title: String,
    description: String,
  },
}, { timestamps: true });

module.exports = mongoose.model('Setting', settingSchema);
