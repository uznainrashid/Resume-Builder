export function buildResumeShareUrl(resumeId) {
  if (!resumeId) return "";
  const configuredOrigin = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
  const origin =
    configuredOrigin || (typeof window !== "undefined" ? window.location.origin : "");
  return origin ? `${origin}/resume/${resumeId}` : "";
}

export function openGmailCompose({
  to = "",
  resumeTitle = "Resume",
  template = "classic",
  resumeId,
}) {
  const shareUrl = buildResumeShareUrl(resumeId);
  const subject = `Resume: ${resumeTitle}`;
  const body = [
    "Hi,",
    "",
    `Please find my resume (${resumeTitle} — ${template} layout) here:`,
    shareUrl,
    "",
    "You can also download it as PDF from that page.",
    "",
    "Best regards,",
  ].join("\n");

  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: to.trim(),
    su: subject,
    body,
  });

  window.open(`https://mail.google.com/mail/?${params.toString()}`, "_blank", "noopener,noreferrer");
}