const nodemailer = require('nodemailer');
require('dotenv').config();

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT || 587) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

async function sendNotificationEmail({ to, subject, text, html }) {
  if (!to) return { sent: false, reason: 'No recipient' };
  const transporter = getTransporter();
  if (!transporter) {
    console.log(`[MAIL:DEV] To=${to} | Subject="${subject}" | ${text}`);
    return { sent: true, mode: 'dev-console' };
  }
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `ResMate <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html: html || `<p>${text}</p>`,
    });
    return { sent: true, mode: 'smtp' };
  } catch (err) {
    console.warn('[MAIL:WARN] SMTP failed, logged instead:', err.message);
    return { sent: false, error: err.message };
  }
}

module.exports = { sendNotificationEmail };
