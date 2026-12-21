export function openGmailCompose({
  to = "",
  resumeTitle = "Resume",
  template = "classic",
  senderName = "",
}) {
  const cleanTo = String(to || "").trim();
  const cleanTitle = String(resumeTitle || "Resume").trim();
  const cleanSender = String(senderName || "").trim();

  const subject = cleanSender
    ? `Resume — ${cleanTitle} (${cleanSender})`
    : `Resume — ${cleanTitle}`;

  const body = [
    "Dear Hiring Team,",
    "",
    `Thank you for your time and consideration. Please find my resume (${cleanTitle}) attached as a PDF for your review.`,
    "",
    "Should you need any additional information or portfolio links, please feel free to reach out.",
    "",
    "Warm regards,",
    cleanSender || "[Your Name]",
  ].join("\n");

  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: cleanTo,
    su: subject,
    body,
  });

  window.open(
    `https://mail.google.com/mail/?${params.toString()}`,
    "_blank",
    "noopener,noreferrer"
  );
}