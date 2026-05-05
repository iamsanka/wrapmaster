import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { env } from '../config/env.js';

let transporter = null;
let resendClient = null;

// -----------------------------
// RESEND SETUP (if available)
// -----------------------------
if (process.env.RESEND_API_KEY) {
  resendClient = new Resend(process.env.RESEND_API_KEY);
}

// -----------------------------
// GMAIL SMTP SETUP (fallback)
// -----------------------------
if (!resendClient) {
  transporter = nodemailer.createTransport({
    host: env.email.host,
    port: env.email.port,
    secure: false,
    auth: {
      user: env.email.user,
      pass: env.email.pass,
    },
  });
}

// -----------------------------
// SEND EMAIL (auto-select provider)
// -----------------------------
export async function sendEmail({ to, subject, html }) {
  // Use RESEND if available
  if (resendClient) {
    return await resendClient.emails.send({
      from: env.email.from,
      to,
      subject,
      html,
    });
  }

  // Otherwise use Gmail SMTP
  return await transporter.sendMail({
    from: env.email.from,
    to,
    subject,
    html,
  });
}
