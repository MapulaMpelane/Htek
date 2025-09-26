// utils/sendEmail.js
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send an email
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} text - Plain text version
 * @param {string} html - HTML version (optional)
 */
async function sendEmail(to, subject, text, html = null) {
  try {
    const info = await transporter.sendMail({
      from: `"HiTeknology Solutions" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html: html || text, // fallback if html not provided
    });

    console.log(`📧 Email sent to ${to}: ${info.response}`);
    return info;
  } catch (err) {
    console.error("❌ Email sending error:", err.message);
    throw err;
  }
}

module.exports = sendEmail;
