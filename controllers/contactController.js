const asyncHandler = require('express-async-handler');
const nodemailer = require('nodemailer');

exports.sendContactMessage = asyncHandler(async (req, res) => {
  const { name, email, phone, message } = req.body;
  if (!name || !email || !message) {
    res.status(400);
    throw new Error('Name, email, and message are required');
  }

  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
    await transporter.sendMail({
      from: email,
      to: process.env.EMAIL_TO || process.env.EMAIL_USER,
      subject: `BNwood contact form: ${name}`,
      text: `${message}

Email: ${email}
Phone: ${phone || 'N/A'}`,
    });
  }

  res.json({ message: 'Your message has been received. We will contact you soon.' });
});
