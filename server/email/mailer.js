import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transporter = nodemailer.createTransport({
  host: env.email.host,
  port: env.email.port,
  secure: false,
  auth: { user: env.email.user, pass: env.email.pass },
});

export const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({ from: env.email.from, to, subject, html });
    if (env.isDev) console.log(`Email sent to ${to}`);
  } catch (err) {
    console.error('Email failed:', err.message);
  }
};
