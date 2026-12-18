import nodemailer from "nodemailer";

let cachedTransporter = null;

const sanitizeHeader = (value = "") =>
  String(value).replace(/[\r\n]+/g, " ").trim();

const stripHtml = (html = "") =>
  String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const getTransporter = () => {
  const user = process.env.SMTP_EMAIL?.trim();
  const pass = process.env.SMTP_PASSWORD;

  if (!user || !pass) {
    throw new Error("SMTP_EMAIL or SMTP_PASSWORD is missing in environment");
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      service: "gmail",
      requireTLS: true,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: { user, pass },
    });
  }

  return cachedTransporter;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  const safeTo = sanitizeHeader(to);
  const safeSubject = sanitizeHeader(subject);
  const safeFromEmail = sanitizeHeader(process.env.SMTP_EMAIL);
  const fromName = sanitizeHeader(process.env.MAIL_FROM_NAME || "Resume Builder");

  if (!safeTo || !safeSubject || !html) {
    throw new Error("Email recipient, subject, and html body are required");
  }

  const transporter = getTransporter();

  await transporter.sendMail({
    from: `"${fromName}" <${safeFromEmail}>`,
    to: safeTo,
    subject: safeSubject,
    html,
    text: text || stripHtml(html),
  });
};