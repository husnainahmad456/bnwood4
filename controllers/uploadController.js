const asyncHandler = require('express-async-handler');
const cloudinary = require('../utils/cloudinary');
const streamifier = require('streamifier');

exports.uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  const buffer = req.file.buffer;

  const uploadFromBuffer = (buffer) => new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream({ folder: 'bnwood/uploads' }, (error, result) => {
      if (result) resolve(result);
      else reject(error);
    });
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });

  const result = await uploadFromBuffer(buffer);
  res.json({ url: result.secure_url, public_id: result.public_id });
});
