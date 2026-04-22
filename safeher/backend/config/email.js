/**
 * Configures email delivery for account verification and password reset
 * workflows. The implementation uses Nodemailer so that SMTP providers can
 * be changed through environment variables without changing application code.
 */
const nodemailer = require("nodemailer");

const isEmailEnabled = () => {
  const raw = (process.env.EMAIL_ENABLED || "").trim().toLowerCase();
  if (!raw) return true;
  return raw !== "false" && raw !== "0" && raw !== "no" && raw !== "off";
};

/**
 * Creates a reusable SMTP transporter from environment variables.
 * Required variables:
 * EMAIL_HOST, EMAIL_PORT, EMAIL_USER and EMAIL_PASS.
 */
const createTransporter = () => {
  if (!isEmailEnabled()) return null;
  const host = process.env.EMAIL_HOST || "smtp.gmail.com";
  const port = Number(process.env.EMAIL_PORT) || 587;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    console.warn(
      "SafeHer email service is not fully configured. Outgoing emails will be skipped until valid SMTP credentials are provided."
    );
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
};

const transporter = createTransporter();

/**
 * Sends an email message when a valid transporter is available.
 * If email delivery is not configured, the function exits gracefully.
 */
const sendEmail = async (options) => {
  if (!transporter) return;
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER || "SafeHer <noreply@safeher.app>",
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html || options.text,
  });
};

module.exports = { sendEmail, createTransporter };
