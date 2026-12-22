function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildResumeHtml(resume = {}) {
  const info = resume.personalInfo || {};
  const experience = Array.isArray(resume.experience) ? resume.experience : [];
  const education = Array.isArray(resume.education) ? resume.education : [];
  const skills = Array.isArray(resume.skills) ? resume.skills : [];

  const experienceHtml = experience
    .map(
      (exp) => `
        <div class="item">
          <div class="row">
            <strong>${escapeHtml(exp.role || exp.title || exp.position || "")}</strong>
            <span>${escapeHtml(exp.period || exp.duration || "")}</span>
          </div>
          <div class="sub">${escapeHtml(exp.company || "")}</div>
          ${exp.description ? `<p>${escapeHtml(exp.description)}</p>` : ""}
        </div>
      `
    )
    .join("");

  const educationHtml = education
    .map(
      (edu) => `
        <div class="item">
          <div class="row">
            <strong>${escapeHtml(edu.degree || "")}</strong>
            <span>${escapeHtml(edu.year || edu.period || "")}</span>
          </div>
          <div class="sub">${escapeHtml(edu.institution || edu.school || "")}</div>
        </div>
      `
    )
    .join("");

  const skillsHtml = skills
    .map(
      (skill) =>
        `<span class="tag">${escapeHtml(typeof skill === "string" ? skill : skill?.name || "")}</span>`
    )
    .join("");

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <style>
          body { font-family: Arial, sans-serif; color: #1f2937; margin: 32px; line-height: 1.5; }
          h1 { margin: 0 0 4px; font-size: 26px; color: #111827; }
          .contact { font-size: 13px; color: #4b5563; margin-bottom: 18px; }
          h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; margin: 20px 0 10px; color: #111827; }
          .item { margin-bottom: 10px; }
          .row { display: flex; justify-content: space-between; font-size: 14px; }
          .sub { font-size: 13px; color: #4b5563; }
          p { margin: 4px 0 0; font-size: 13px; }
          .tag { display: inline-block; background: #f3f4f6; border: 1px solid #e5e7eb; border-radius: 4px; padding: 2px 8px; margin: 0 6px 6px 0; font-size: 12px; }
        </style>
      </head>
      <body>
        <h1>${escapeHtml(info.fullName || resume.title || "Resume")}</h1>
        <div class="contact">
          ${[info.email, info.phone, info.location].filter(Boolean).map(escapeHtml).join(" • ")}
        </div>

        ${resume.summary ? `<h2>Summary</h2><p>${escapeHtml(resume.summary)}</p>` : ""}
        ${experienceHtml ? `<h2>Experience</h2>${experienceHtml}` : ""}
        ${educationHtml ? `<h2>Education</h2>${educationHtml}` : ""}
        ${skillsHtml ? `<h2>Skills</h2><div>${skillsHtml}</div>` : ""}
      </body>
    </html>
  `;
}

async function launchBrowser() {
  const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_VERSION);

  if (isServerless) {
    const [{ default: puppeteerCore }, { default: chromium }] = await Promise.all([
      import("puppeteer-core"),
      import("@sparticuz/chromium"),
    ]);

    chromium.setGraphicsMode?.(false);
    const executablePath = await chromium.executablePath();

    return puppeteerCore.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath,
      headless: chromium.headless ?? true,
    });
  }

  const { default: puppeteer } = await import("puppeteer");
  return puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
}

export async function generateResumePdfBuffer(resume) {
  let browser;
  try {
    browser = await launchBrowser();

    const page = await browser.newPage();
    await page.setContent(buildResumeHtml(resume), { waitUntil: "networkidle0" });

    const pdfUint8 = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "14mm", right: "14mm", bottom: "14mm", left: "14mm" },
    });

    return Buffer.from(pdfUint8);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}