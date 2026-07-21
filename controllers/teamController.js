const asyncHandler = require('express-async-handler');
const TeamMember = require('../models/TeamMember');
const cloudinary = require('../utils/cloudinary');

exports.getTeam = asyncHandler(async (req, res) => {
  const members = await TeamMember.find().sort({ createdAt: -1 });
  res.json(members);
});

exports.createTeamMember = asyncHandler(async (req, res) => {
  const data = req.body;
  if (!data.name || !data.name.trim()) {
    res.status(400);
    throw new Error('Team member name is required');
  }
  if (!data.position || !data.position.trim()) {
    res.status(400);
    throw new Error('Team member position is required');
  }
  if (data.image && !data.image.url) {
    const up = await cloudinary.uploader.upload(data.image, { folder: 'bnwood/team' });
    data.image = { url: up.secure_url, public_id: up.public_id };
  }
  const member = await TeamMember.create(data);
  res.status(201).json(member);
});

exports.deleteTeamMember = asyncHandler(async (req, res) => {
  const member = await TeamMember.findById(req.params.id);
  if (!member) { res.status(404); throw new Error('Team member not found'); }
  await member.remove();
  res.json({ message: 'Team member removed' });
});

exports.updateTeamMember = asyncHandler(async (req, res) => {
  const member = await TeamMember.findById(req.params.id);
  if (!member) { res.status(404); throw new Error('Team member not found'); }
  Object.assign(member, req.body);
  await member.save();
  res.json(member);
});
