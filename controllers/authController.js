const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');

const genToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });

// Password strength validation: at least 8 chars, 1 uppercase, 1 number, 1 special char
const validatePassword = (password) => {
  const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return regex.test(password);
};

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email and password are required');
  }
  if (name.trim().length < 2) {
    res.status(400);
    throw new Error('Name must be at least 2 characters');
  }
  // simple email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    res.status(400);
    throw new Error('Invalid email address');
  }
  if (!validatePassword(password)) {
    res.status(400);
    throw new Error('Password must be at least 8 characters with uppercase letter, number, and special character (@$!%*?&)');
  }
  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('User already exists');
  }
  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed });
  res.status(201).json({ token: genToken(user._id), user: { id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin } });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }
  const user = await User.findOne({ email });
  if (!user) {
    res.status(401);
    throw new Error('Invalid credentials');
  }
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    res.status(401);
    throw new Error('Invalid credentials');
  }
  res.json({ token: genToken(user._id), user: { id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin } });
});

exports.profile = asyncHandler(async (req, res) => {
  res.json(req.user);
});

exports.logout = asyncHandler(async (req, res) => {
  // JWT is stateless; logout is handled by frontend clearing token
  res.json({ message: 'Logged out successfully. Clear token from client.' });
});

exports.refreshToken = asyncHandler(async (req, res) => {
  const { token } = req.body;
  if (!token) {
    res.status(400);
    throw new Error('Token is required');
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    res.json({ token: genToken(user._id), user: { id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin } });
  } catch (err) {
    res.status(401);
    throw new Error('Token refresh failed');
  }
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    res.status(400);
    throw new Error('Current password and new password are required');
  }
  const user = await User.findById(req.user._id);
  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) {
    res.status(401);
    throw new Error('Current password is incorrect');
  }
  if (!validatePassword(newPassword)) {
    res.status(400);
    throw new Error('New password must be at least 8 characters with uppercase letter, number, and special character (@$!%*?&)');
  }
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ message: 'Password changed successfully' });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = await User.findOne({ email });
  if (!user) return res.json({ message: 'If an account exists, a reset link has been sent.' });
  const token = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
  user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
  await user.save();
  const response = { message: 'If an account exists, a reset link has been sent.' };
  if (process.env.NODE_ENV !== 'production') response.resetToken = token;
  res.json(response);
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const token = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({ resetPasswordToken: token, resetPasswordExpires: { $gt: Date.now() } });
  if (!user) { res.status(400); throw new Error('This reset link is invalid or has expired.'); }
  if (!validatePassword(req.body.password)) { res.status(400); throw new Error('Password must be at least 8 characters with an uppercase letter, number, and special character.'); }
  user.password = await bcrypt.hash(req.body.password, 10); user.resetPasswordToken = undefined; user.resetPasswordExpires = undefined;
  await user.save(); res.json({ message: 'Password reset successfully.' });
});
