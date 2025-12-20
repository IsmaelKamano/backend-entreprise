// utils/mailer.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Debug logs to verify credentials are loaded (do not log actual password)
console.log('[MAILER] Config:', {
  user: process.env.EMAIL_USER ? process.env.EMAIL_USER : 'MISSING',
  passLength: process.env.EMAIL_PASS ? process.env.EMAIL_PASS.length : 0
});

const sendMail = async ({ to, subject, text, html }) => {
  const info = await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject,
    text,
    html,
  });
  return info;
};

module.exports = { sendMail };
