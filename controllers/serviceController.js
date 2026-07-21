const asyncHandler = require('express-async-handler');
const Service = require('../models/Service');
const cloudinary = require('../utils/cloudinary');

exports.getServices = asyncHandler(async (req, res) => {
  const services = await Service.find({}).sort({ createdAt: -1 });
  res.json(services);
});

exports.getService = asyncHandler(async (req, res) => {
  const service = await Service.findOne({ slug: req.params.slug });
  if (!service) { res.status(404); throw new Error('Service not found'); }
  res.json(service);
});

exports.createService = asyncHandler(async (req, res) => {
  const data = req.body;
  if (!data.title || !data.slug) {
    res.status(400);
    throw new Error('Service title and slug are required');
  }
  if (data.image && !data.image.url) {
    const up = await cloudinary.uploader.upload(data.image, { folder: 'bnwood/services' });
    data.image = { url: up.secure_url, public_id: up.public_id };
  }
  const service = await Service.create(data);
  res.status(201).json(service);
});

exports.updateService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) { res.status(404); throw new Error('Service not found'); }
  if (req.body.slug && typeof req.body.slug !== 'string') {
    res.status(400);
    throw new Error('slug must be a string');
  }
  Object.assign(service, req.body);
  await service.save();
  res.json(service);
});

exports.deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) { res.status(404); throw new Error('Service not found'); }
  await service.remove();
  res.json({ message: 'Service removed' });
});
