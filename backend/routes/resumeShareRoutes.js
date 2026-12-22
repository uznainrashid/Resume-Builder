import express from "express";
import { google } from "googleapis";
import Resume from "../model/Resume.js";
import User from "../model/UserSchema.js";
import { generateResumePdfBuffer } from "../services/resumePdf.js";
import { decryptToken } from "../utils/crypto.js";

const router = express.Router();

function createRawPdfMessage({ from, to, subject, text, filename, pdfBuffer }) {
  const boundary = `mime_${Date.now()}`;
  const base64Pdf = Buffer.from(pdfBuffer).toString("base64");

  const raw = [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    text,
    "",
    `--${boundary}`,
    `Content-Type: application/pdf; name="${filename}"`,
    "Content-Transfer-Encoding: base64",
    `Content-Disposition: attachment; filename="${filename}"`,
    "",
    base64Pdf,
    "",
    `--${boundary}--`,
  ].join("\r\n");

  return Buffer.from(raw)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

router.post("/:id/send-pdf", async (req, res) => {
  try {
    const userId = req.userId || req.user?._id;
    const to = String(req.body?.to || "").trim();
    if (!to) {
      return res.status(400).json({ message: "Recipient email is required." });
    }

    const [user, resume] = await Promise.all([
      User.findById(userId)
        .select("+gmailRefreshTokenEncrypted gmailEmail")
        .lean(),
      Resume.findOne({ _id: req.params.id, userId }).lean(),
    ]);

    if (!resume) {
      return res.status(404).json({ message: "Resume not found." });
    }

    if (!user?.gmailRefreshTokenEncrypted || !user?.gmailEmail) {
      return res.status(400).json({
        code: "GMAIL_NOT_CONNECTED",
        message: "Connect your Gmail account first to send directly.",
      });
    }

    let refreshToken = "";
    try {
      refreshToken = decryptToken(user.gmailRefreshTokenEncrypted);
    } catch (decryptErr) {
      console.error("Gmail refresh token decrypt failed:", decryptErr);
      return res.status(400).json({
        code: "GMAIL_RECONNECT_REQUIRED",
        message: "Saved Gmail token could not be read. Please reconnect Gmail.",
      });
    }

    const oauth2 = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
    oauth2.setCredentials({ refresh_token: refreshToken });

    const pdfBuffer = await generateResumePdfBuffer(resume);
    const safeName = (resume.title || "Resume").replace(/[^a-z0-9-_]/gi, "_");
    const subject =
      String(req.body?.subject || "").trim() || `Resume — ${resume.title || "Resume"}`;

    const raw = createRawPdfMessage({
      from: user.gmailEmail,
      to,
      subject,
      text: `Dear Hiring Team,\n\nPlease find my resume (${resume.title || "Resume"}) attached as a PDF.\n\nWarm regards,\n${resume.personalInfo?.fullName || ""}`,
      filename: `${safeName}.pdf`,
      pdfBuffer,
    });

    const gmail = google.gmail({ version: "v1", auth: oauth2 });
    await gmail.users.messages.send({
      userId: "me",
      requestBody: { raw },
    });

    return res.json({ ok: true, message: "PDF sent directly to inbox." });
  } catch (err) {
    console.error("Direct send-pdf error:", err);
    return res.status(500).json({ message: "Failed to send resume PDF." });
  }
});

export default router;