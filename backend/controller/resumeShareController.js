import nodemailer from "nodemailer";
import Resume from "../model/Resume.js";
import { generateResumePdfBuffer } from "../services/resumePdf.js";

function createSmtpTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER || process.env.SMTP_EMAIL;
  const pass = process.env.SMTP_PASSWORD || process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error(
      "SMTP configuration missing (SMTP_HOST, SMTP_USER/SMTP_EMAIL, SMTP_PASSWORD)."
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function normalizeHexColor(value, fallback = "#111827") {
  const raw = String(value || "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(raw) ? raw : fallback;
}

function sanitizeFilename(name = "Resume") {
  return String(name).replace(/[^a-zA-Z0-9-_]+/g, "_").slice(0, 80) || "Resume";
}

export async function sendResumePdf(req, res) {
  try {
    const {
      to,
      recipientEmail,
      subject,
      message,
      template,
      accentColor,
      resumeSnapshot,
    } = req.body || {};

    const targetEmail = String(to || recipientEmail || "").trim();
    if (!targetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      return res.status(400).json({ message: "Valid recipient email is required." });
    }

    const resumeDoc = await Resume.findById(req.params.id).lean();
    const resume = resumeDoc || resumeSnapshot;
    if (!resume) {
      return res.status(404).json({ message: "Resume not found." });
    }

    const selectedTemplate = String(
      template ||
        resume.template ||
        resume.templateId ||
        resume.theme?.template ||
        "executive"
    ).toLowerCase();

    const selectedColor = normalizeHexColor(
      accentColor ||
        resume.accentColor ||
        resume.themeColor ||
        resume.color ||
        resume.theme?.accentColor,
      "#111827"
    );

    const pdfBuffer = await generateResumePdfBuffer(resume, {
      template: selectedTemplate,
      accentColor: selectedColor,
    });

    if (!pdfBuffer || !pdfBuffer.length) {
      return res.status(500).json({ message: "Failed to generate resume PDF." });
    }

    const candidateName = resume.personalInfo?.fullName || resume.title || "Resume";
    const mailSubject =
      String(subject || "").trim() || `Resume — ${candidateName}`;
    const senderEmail = req.user?.email || resume.personalInfo?.email;

    const transporter = createSmtpTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER || process.env.SMTP_EMAIL,
      replyTo: senderEmail || undefined,
      to: targetEmail,
      subject: mailSubject,
      text:
        String(message || "").trim() ||
        `Please find attached the resume PDF for ${candidateName}.`,
      attachments: [
        {
          filename: `${sanitizeFilename(candidateName)}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    });

    return res.status(200).json({
      message: "Resume PDF sent successfully.",
      sentTo: targetEmail,
      template: selectedTemplate,
      accentColor: selectedColor,
    });
  } catch (err) {
    console.error("Direct send-pdf error:", err);
    return res.status(500).json({ message: "Failed to send resume PDF." });
  }
}