// routes/resumeShare.js
import express from "express";
import nodemailer from "nodemailer";
import Resume from "../models/Resume.js";
import { generateResumePdfBuffer } from "../services/resumePdf.js";

const router = express.Router();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD, // 2FA ke saath Gmail App Password
  },
});

router.post("/:id/send-email", async (req, res) => {
  try {
    const { to, subject, message } = req.body || {};
    const recipient = String(to || "").trim();

    if (!recipient) {
      return res.status(400).json({ message: "Recipient email is required." });
    }

    const resume = await Resume.findById(req.params.id).lean();
    if (!resume) {
      return res.status(404).json({ message: "Resume not found." });
    }

    const pdfBuffer = await generateResumePdfBuffer(resume);
    const safeTitle = (resume.title || "Resume").replace(/[^a-z0-9-_]/gi, "_");

    await transporter.sendMail({
      from: `"Resume Studio" <${process.env.GMAIL_USER}>`,
      to: recipient,
      subject: subject?.trim() || `Resume: ${resume.title || "Resume"}`,
      text:
        message?.trim() ||
        `Hi,\n\nPlease find my resume (${resume.title || "Resume"}) attached as a PDF.\n\nBest regards,`,
      attachments: [
        {
          filename: `${safeTitle}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    });

    return res.json({ ok: true, message: "Resume PDF sent via email." });
  } catch (err) {
    console.error("Send resume email failed:", err);
    return res.status(500).json({ message: "Failed to send resume email." });
  }
});

export default router;