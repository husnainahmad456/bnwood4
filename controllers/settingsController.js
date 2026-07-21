const asyncHandler = require('express-async-handler');
const Setting = require('../models/Setting');

exports.getSettings = asyncHandler(async (req, res) => {
  const settings = await Setting.findOne();
  res.json(settings || {});
});

exports.updateSettings = asyncHandler(async (req, res) => {
  let settings = await Setting.findOne();
  if (!settings) settings = new Setting(req.body);
  else Object.assign(settings, req.body);
  await settings.save();
  res.json(settings);
});
