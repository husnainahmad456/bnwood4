const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: String,
  bio: String,
  image: { url: String, public_id: String },
}, { timestamps: true });

module.exports = mongoose.model('TeamMember', teamMemberSchema);
