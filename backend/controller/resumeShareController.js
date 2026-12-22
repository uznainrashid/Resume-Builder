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

function normalizeUrl(val) {
  const raw = String(val || "").trim();
  if (!raw) return "";
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
}

function mergeResumeWithSnapshot(resumeDoc, resumeSnapshot) {
  if (!resumeDoc) return resumeSnapshot || null;
  if (!resumeSnapshot) return resumeDoc;

  const snapPersonal = resumeSnapshot.personalInfo || {};
  const docPersonal = resumeDoc.personalInfo || {};

  // Non-empty snapshot values ko prefer karein taake unsaved/latest editor edits miss na hon
  const mergedPersonal = {
    ...docPersonal,
    ...Object.fromEntries(
      Object.entries(snapPersonal).filter(
        ([, v]) => v !== undefined && v !== null && String(v).trim() !== ""
      )
    ),
  };

  const linkedin = normalizeUrl(
    mergedPersonal.linkedin ||
      resumeSnapshot.linkedin ||
      resumeSnapshot.links?.linkedin ||
      resumeDoc.linkedin ||
      resumeDoc.links?.linkedin
  );
  const github = normalizeUrl(
    mergedPersonal.github ||
      resumeSnapshot.github ||
      resumeSnapshot.links?.github ||
      resumeDoc.github ||
      resumeDoc.links?.github
  );
  const portfolio = normalizeUrl(
    mergedPersonal.portfolio ||
      mergedPersonal.website ||
      resumeSnapshot.portfolio ||
      resumeSnapshot.website ||
      resumeSnapshot.links?.portfolio ||
      resumeDoc.portfolio ||
      resumeDoc.website ||
      resumeDoc.links?.portfolio
  );

  return {
    ...resumeDoc,
    ...resumeSnapshot,
    personalInfo: {
      ...mergedPersonal,
      ...(linkedin ? { linkedin } : {}),
      ...(github ? { github } : {}),
      ...(portfolio ? { portfolio } : {}),
    },
    links: {
      ...(resumeDoc.links || {}),
      ...(resumeSnapshot.links || {}),
      ...(linkedin ? { linkedin } : {}),
      ...(github ? { github } : {}),
      ...(portfolio ? { portfolio } : {}),
    },
  };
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
    const resume = mergeResumeWithSnapshot(resumeDoc, resumeSnapshot);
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