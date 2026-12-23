import PDFDocument from "pdfkit";

function safeHex(hex, fallback = "#111827") {
  const v = String(hex || "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback;
}

function toExternalHref(url = "") {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function normalizeTemplateKey(raw = "") {
  const t = String(raw || "").trim().toLowerCase();
  if (t.includes("photo") || t.includes("split")) return "photo-split";
  if (t.includes("sidebar") || t.includes("timeline")) return "sidebar-timeline";
  if (t.includes("minimal")) return "minimal-ats";
  if (t.includes("classic")) return "classic-ats";
  return "executive-banner";
}

function extractSocialLinks(resume = {}, info = {}) {
  const linksObj = resume?.links || {};
  const linkedin = toExternalHref(
    info.linkedin || resume?.linkedin || linksObj.linkedin
  );
  const github = toExternalHref(
    info.github || resume?.github || linksObj.github
  );
  const portfolio = toExternalHref(
    info.portfolio ||
      info.website ||
      resume?.portfolio ||
      resume?.website ||
      linksObj.portfolio ||
      linksObj.website
  );

  return [
    linkedin ? { label: "LinkedIn", href: linkedin } : null,
    github ? { label: "GitHub", href: github } : null,
    portfolio ? { label: "Portfolio", href: portfolio } : null,
  ].filter(Boolean);
}

async function fetchAvatarBuffer(photoUrl = "", timeoutMs = 4000) {
  const trimmed = String(photoUrl || "").trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(trimmed, { signal: controller.signal });
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.startsWith("image/")) return null;
    const arrBuf = await res.arrayBuffer();
    return Buffer.from(arrBuf);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function drawAvatarOrInitial(doc, { avatarBuffer, initial, cx, cy, radius, accent, isRail = false }) {
  const diameter = radius * 2;
  doc.save();
  doc.circle(cx, cy, radius).clip();

  if (avatarBuffer) {
    try {
      doc.image(avatarBuffer, cx - radius, cy - radius, {
        width: diameter,
        height: diameter,
        fit: [diameter, diameter],
        align: "center",
        valign: "center",
      });
      doc.restore();
      return;
    } catch {
      doc.restore();
      doc.save();
      doc.circle(cx, cy, radius).clip();
    }
  }

  if (isRail) {
    doc.fillOpacity(0.24).fill("#000000");
    doc.fillOpacity(1);
  } else {
    doc.fill(accent);
  }

  doc
    .fillColor("#FFFFFF")
    .font("Helvetica-Bold")
    .fontSize(radius * 0.62)
    .text(initial, cx - radius, cy - radius * 0.34, {
      width: diameter,
      align: "center",
      lineBreak: false,
    });
  doc.restore();
}

export async function generateResumePdfBuffer(resume = {}, options = {}) {
  const templateKey = normalizeTemplateKey(
    options.template || resume?.template || "executive-banner"
  );
  const accent = safeHex(
    options.accentColor || resume?.accentColor,
    "#111827"
  );

  const info = resume.personalInfo || {};
  const avatarBuffer = await fetchAvatarBuffer(
    info.photoUrl || info.avatarUrl || resume?.photoUrl || ""
  );

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 40,
      bufferPages: true,
    });
    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const socialLinks = extractSocialLinks(resume, info);
    const experience = Array.isArray(resume.experience) ? resume.experience : [];
    const education = Array.isArray(resume.education) ? resume.education : [];
    const projects = Array.isArray(resume.projects) ? resume.projects : [];
    const skills = Array.isArray(resume.skills) ? resume.skills : [];
    const certifications = Array.isArray(resume.certifications)
      ? resume.certifications
      : [];
    const hobbies = Array.isArray(resume.hobbies) ? resume.hobbies : [];
    const languages = Array.isArray(resume.languages) ? resume.languages : [];

    const pageWidth = doc.page.width;
    const leftMargin = doc.page.margins.left;
    const contentWidth = pageWidth - leftMargin - doc.page.margins.right;
    const bottomLimit = doc.page.height - 44;

    const metaItems = [
      info.email
        ? {
            label: String(info.email).trim(),
            href: `mailto:${String(info.email).trim()}`,
            underline: true,
          }
        : null,
      info.phone ? { label: String(info.phone).trim(), href: null } : null,
      info.location
        ? { label: String(info.location).trim(), href: null }
        : null,
      ...socialLinks.map((item) => ({ ...item, underline: true })),
    ].filter(Boolean);

    const drawMetaRow = (
      startX,
      startY,
      maxWidth,
      { fontSize = 8.8, color = "#475569", linkColor = null, rowGap = 3 } = {}
    ) => {
      if (!metaItems.length) {
        doc.x = startX;
        return startY;
      }

      const sep = "  •  ";
      let x = startX;
      let y = startY;

      doc.font("Helvetica").fontSize(fontSize);
      const sepWidth = doc.widthOfString(sep);
      const lineHeight = doc.currentLineHeight(true);

      metaItems.forEach((item, idx) => {
        const labelWidth = doc.widthOfString(item.label);
        const needsSep = idx > 0;

        if (
          x > startX &&
          x + (needsSep ? sepWidth : 0) + labelWidth > startX + maxWidth
        ) {
          y += lineHeight + rowGap;
          x = startX;
        }

        if (needsSep && x > startX) {
          doc.fillColor(color).text(sep, x, y, { lineBreak: false });
          x += sepWidth;
        }

        const activeColor = item.href ? linkColor || color : color;
        doc.fillColor(activeColor).text(item.label, x, y, {
          lineBreak: false,
          ...(item.href ? { link: item.href } : {}),
        });

        if (item.underline && item.href) {
          const underlineY = y + lineHeight - 1.5;
          doc
            .save()
            .moveTo(x, underlineY)
            .lineTo(x + labelWidth, underlineY)
            .strokeColor(activeColor)
            .lineWidth(0.6)
            .stroke()
            .restore();
        }

        x += labelWidth;
      });

      const nextY = y + lineHeight + rowGap;
      doc.x = startX;
      doc.y = nextY;
      return nextY;
    };

    console.log("PDF OPTIONS:", {
      template: templateKey,
      accent,
      resumeTemplate: resume?.template,
      resumeAccent: resume?.accentColor,
      linksCount: socialLinks.length,
    });

    // 1. PHOTO SPLIT
    if (templateKey === "photo-split") {
      const initial = String(info.fullName || resume.title || "U")
        .trim()
        .charAt(0)
        .toUpperCase();

      const avatarRadius = 30;
      const avatarCx = pageWidth - doc.page.margins.right - avatarRadius;
      const avatarCy = 62;
      const headerTextWidth = contentWidth - avatarRadius * 2 - 20;

      doc
        .fillColor(accent)
        .font("Helvetica-Bold")
        .fontSize(19)
        .text(info.fullName || resume.title || "Resume", leftMargin, 30, {
          width: headerTextWidth,
          lineBreak: false,
        });

      let headerCursorY = 54;
      if (info.roleTitle) {
        doc
          .font("Helvetica-Bold")
          .fontSize(10)
          .fillColor("#334155")
          .text(info.roleTitle, leftMargin, headerCursorY, {
            width: headerTextWidth,
          });
        headerCursorY = doc.y + 3;
      }

      if (metaItems.length) {
        headerCursorY = drawMetaRow(leftMargin, headerCursorY, headerTextWidth, {
          fontSize: 8.2,
          color: "#475569",
          linkColor: accent,
        });
      }

      drawAvatarOrInitial(doc, {
        avatarBuffer,
        initial,
        cx: avatarCx,
        cy: avatarCy,
        radius: avatarRadius,
        accent,
        isRail: false,
      });

      const headerBottomY = Math.max(
        headerCursorY + 8,
        avatarCy + avatarRadius + 10
      );
      doc
        .moveTo(leftMargin, headerBottomY)
        .lineTo(leftMargin + contentWidth, headerBottomY)
        .strokeColor(accent)
        .lineWidth(1.5)
        .stroke();

      const gap = 18;
      const colLeftW = (contentWidth - gap) * 0.58;
      const colRightW = contentWidth - gap - colLeftW;
      const colLeftX = leftMargin;
      const colRightX = leftMargin + colLeftW + gap;
      const startY = headerBottomY + 12;
      const pageBottom = doc.page.height - 36;

      const drawTextSafe = (text, x, y, opts = {}) => {
        const {
          width,
          font = "Helvetica",
          size = 8.6,
          color = "#334155",
          lineGap = 1.5,
        } = opts;
        doc.font(font).fontSize(size).fillColor(color);
        const str = String(text);
        const h = doc.heightOfString(str, { width, lineGap });
        doc.text(str, x, y, { width, lineGap, lineBreak: true });
        return y + h;
      };

      let leftY = startY;
      const drawLeftHeading = (title) => {
        if (leftY + 24 > pageBottom) return false;
        leftY = drawTextSafe(title.toUpperCase(), colLeftX, leftY, {
          width: colLeftW,
          font: "Helvetica-Bold",
          size: 9.2,
          color: accent,
          lineGap: 0,
        });
        leftY += 2;
        doc
          .moveTo(colLeftX, leftY)
          .lineTo(colLeftX + colLeftW, leftY)
          .strokeColor(accent)
          .lineWidth(1)
          .stroke();
        leftY += 6;
        return true;
      };

      if (resume.summary || info.summary) {
        if (drawLeftHeading("Summary")) {
          leftY = drawTextSafe(resume.summary || info.summary, colLeftX, leftY, {
            width: colLeftW,
            size: 8.6,
            lineGap: 1.6,
          });
          leftY += 9;
        }
      }

      if (experience.length && drawLeftHeading("Experience")) {
        for (const exp of experience) {
          if (leftY + 32 > pageBottom) break;
          const role = exp.position || exp.role || exp.title || "Role";
          const headerText = exp.company ? `${role} — ${exp.company}` : role;
          leftY = drawTextSafe(headerText, colLeftX, leftY, {
            width: colLeftW,
            font: "Helvetica-Bold",
            size: 9.1,
            color: "#0F172A",
            lineGap: 0,
          });
          leftY += 1;

          const period = [exp.startDate, exp.current ? "Present" : exp.endDate]
            .filter(Boolean)
            .join(" - ");
          if (period) {
            leftY = drawTextSafe(period, colLeftX, leftY, {
              width: colLeftW,
              size: 8,
              color: "#64748B",
              lineGap: 0,
            });
            leftY += 1.5;
          }

          if (exp.description) {
            leftY = drawTextSafe(exp.description, colLeftX, leftY, {
              width: colLeftW,
              size: 8.3,
              lineGap: 1.3,
            });
            leftY += 6.5;
          }
        }
      }

      if (education.length && leftY + 28 < pageBottom && drawLeftHeading("Education")) {
        for (const edu of education) {
          if (leftY + 24 > pageBottom) break;
          leftY = drawTextSafe(edu.degree || "Degree", colLeftX, leftY, {
            width: colLeftW,
            font: "Helvetica-Bold",
            size: 8.9,
            color: "#0F172A",
          });
          const sub = [edu.institution || edu.school, edu.grade]
            .filter(Boolean)
            .join("  •  ");
          if (sub) {
            leftY = drawTextSafe(sub, colLeftX, leftY + 1, {
              width: colLeftW,
              size: 8.1,
              color: "#475569",
            });
          }
          leftY += 6.5;
        }
      }

      if (projects.length && leftY + 28 < pageBottom && drawLeftHeading("Projects")) {
        for (const proj of projects) {
          if (leftY + 24 > pageBottom) break;
          leftY = drawTextSafe(proj.name || "Project", colLeftX, leftY, {
            width: colLeftW,
            font: "Helvetica-Bold",
            size: 8.9,
            color: "#0F172A",
          });
          if (proj.techStack) {
            leftY = drawTextSafe(proj.techStack, colLeftX, leftY + 1, {
              width: colLeftW,
              size: 8,
              color: accent,
            });
          }
          if (proj.description) {
            leftY = drawTextSafe(proj.description, colLeftX, leftY + 1, {
              width: colLeftW,
              size: 8.2,
              lineGap: 1.2,
            });
          }
          leftY += 6.5;
        }
      }

      const range = doc.bufferedPageRange();
      if (range.count > 1) {
        doc.switchToPage(0);
      }

      let rightY = startY;
      const drawRightHeading = (title) => {
        if (rightY + 24 > pageBottom) return false;
        rightY = drawTextSafe(title.toUpperCase(), colRightX, rightY, {
          width: colRightW,
          font: "Helvetica-Bold",
          size: 9.2,
          color: accent,
          lineGap: 0,
        });
        rightY += 2;
        doc
          .moveTo(colRightX, rightY)
          .lineTo(colRightX + colRightW, rightY)
          .strokeColor(accent)
          .lineWidth(1)
          .stroke();
        rightY += 6;
        return true;
      };

      if (certifications.length && drawRightHeading("Certifications")) {
        rightY = drawTextSafe(
          certifications.map((c) => `• ${c}`).join("\n"),
          colRightX,
          rightY,
          { width: colRightW, size: 8.2, lineGap: 1.8 }
        );
        rightY += 9;
      }

      if (skills.length && drawRightHeading("Skills")) {
        rightY = drawTextSafe(
          skills
            .map((s) => (typeof s === "string" ? s : s?.name || ""))
            .filter(Boolean)
            .join(", "),
          colRightX,
          rightY,
          { width: colRightW, size: 8.2, lineGap: 1.6 }
        );
        rightY += 9;
      }

      if (hobbies.length && drawRightHeading("Hobbies")) {
        rightY = drawTextSafe(hobbies.join(", "), colRightX, rightY, {
          width: colRightW,
          size: 8.2,
          lineGap: 1.6,
        });
        rightY += 9;
      }

      if (languages.length && drawRightHeading("Languages")) {
        rightY = drawTextSafe(languages.join(", "), colRightX, rightY, {
          width: colRightW,
          size: 8.2,
          lineGap: 1.6,
        });
      }

      const dividerBottom = Math.min(Math.max(leftY, rightY), pageBottom);
      doc
        .save()
        .moveTo(colLeftX + colLeftW + gap / 2, startY)
        .lineTo(colLeftX + colLeftW + gap / 2, dividerBottom)
        .strokeColor("#E2E8F0")
        .lineWidth(0.8)
        .stroke()
        .restore();

      doc.flushPages();
      doc.end();
      return;
    }

    // 2. SIDEBAR TIMELINE
    if (templateKey === "sidebar-timeline") {
      const railWidth = 172;
      const paintSidebarRail = () => {
        doc.save();
        doc.rect(0, 0, railWidth, doc.page.height).fill(accent);
        doc.restore();
      };

      const drawRail = (includeProfile = true) => {
        paintSidebarRail();
        if (!includeProfile) return;

        const initial = String(info.fullName || resume.title || "U")
          .trim()
          .charAt(0)
          .toUpperCase();
        const avatarR = 30;
        const avatarCx = railWidth / 2;
        const avatarCy = 58;

        drawAvatarOrInitial(doc, {
          avatarBuffer,
          initial,
          cx: avatarCx,
          cy: avatarCy,
          radius: avatarR,
          accent,
          isRail: true,
        });

        doc.save();
        doc
          .circle(avatarCx, avatarCy, avatarR)
          .strokeColor("rgba(255,255,255,0.65)")
          .lineWidth(1.2)
          .stroke();
        doc.restore();

        let ry = avatarCy + avatarR + 22;
        const railX = 16;
        const railW = railWidth - railX * 2;
        const railBottom = doc.page.height - 32;

        const addRailHeading = (title) => {
          if (ry + 26 > railBottom) return false;
          doc
            .font("Helvetica-Bold")
            .fontSize(8.5)
            .fillColor("#FFFFFF")
            .text(title.toUpperCase(), railX, ry, { width: railW });
          const lineY = doc.y + 4;
          doc
            .moveTo(railX, lineY)
            .lineTo(railX + railW, lineY)
            .strokeColor("rgba(255,255,255,0.35)")
            .lineWidth(0.8)
            .stroke();
          ry = lineY + 8;
          return true;
        };

        const summaryText = resume.summary || info.summary;
        if (summaryText && addRailHeading("About Me")) {
          doc
            .font("Helvetica")
            .fontSize(8)
            .fillColor("rgba(255,255,255,0.92)")
            .text(summaryText, railX, ry, { width: railW, lineGap: 2.2 });
          ry = doc.y + 14;
        }

        const contactItems = [
          info.email
            ? { label: info.email, href: `mailto:${String(info.email).trim()}` }
            : null,
          info.phone ? { label: info.phone, href: null } : null,
          info.location ? { label: info.location, href: null } : null,
          ...socialLinks,
        ].filter(Boolean);

        if (contactItems.length && addRailHeading("Links & Contact")) {
          for (const item of contactItems) {
            if (ry + 16 > railBottom) break;
            doc.font("Helvetica").fontSize(8).fillColor("rgba(255,255,255,0.95)");
            if (item.href) {
              doc.text(item.label, railX, ry, {
                width: railW,
                link: item.href,
                underline: true,
              });
            } else {
              doc.text(item.label, railX, ry, { width: railW });
            }
            ry = doc.y + 4;
          }
          ry += 10;
        }

        if (languages.length && addRailHeading("Languages")) {
          for (const lang of languages) {
            if (ry + 16 > railBottom) break;
            doc
              .font("Helvetica")
              .fontSize(8)
              .fillColor("rgba(255,255,255,0.92)")
              .text(String(lang), railX, ry, { width: railW, lineGap: 1.5 });
            ry = doc.y + 4;
          }
          ry += 10;
        }

        if (hobbies.length && addRailHeading("Hobbies")) {
          for (const hobby of hobbies) {
            if (ry + 16 > railBottom) break;
            doc
              .font("Helvetica")
              .fontSize(8)
              .fillColor("rgba(255,255,255,0.92)")
              .text(`•  ${String(hobby)}`, railX, ry, {
                width: railW,
                lineGap: 1.5,
              });
            ry = doc.y + 4;
          }
        }
      };

      drawRail(true);

      const mainX = railWidth + 24;
      const mainW = pageWidth - mainX - 36;
      let y = 34;

      doc
        .fillColor(accent)
        .font("Helvetica-Bold")
        .fontSize(19)
        .text(
          String(info.fullName || resume.title || "Resume").toUpperCase(),
          mainX,
          y,
          { width: mainW }
        );
      y = doc.y + 3;

      if (info.roleTitle) {
        doc
          .font("Helvetica-Bold")
          .fontSize(9)
          .fillColor("#64748B")
          .text(String(info.roleTitle).toUpperCase(), mainX, y, {
            width: mainW,
          });
        y = doc.y + 8;
      }

      doc
        .moveTo(mainX, y)
        .lineTo(mainX + mainW, y)
        .strokeColor("#E2E8F0")
        .lineWidth(0.9)
        .stroke();
      y += 14;

      const ensureMainSpace = (needed = 42) => {
        if (y + needed > bottomLimit) {
          doc.addPage();
          drawRail(false);
          y = 36;
        }
      };

      const addSectionHeading = (title) => {
        ensureMainSpace(36);
        doc
          .font("Helvetica-Bold")
          .fontSize(9.5)
          .fillColor(accent)
          .text(title.toUpperCase(), mainX, y, { width: mainW });
        const lineY = doc.y + 3;
        doc
          .moveTo(mainX, lineY)
          .lineTo(mainX + mainW, lineY)
          .strokeColor(accent)
          .lineWidth(1)
          .stroke();
        y = lineY + 10;
      };

      const drawTimelineGroup = (title, items, renderItem) => {
        if (!items.length) return;
        addSectionHeading(title);

        const trackX = mainX + 5;
        const itemX = mainX + 18;
        const itemW = mainW - 18;
        const groupStartY = y;

        for (let i = 0; i < items.length; i++) {
          ensureMainSpace(48);
          const itemTopY = y;

          doc.save();
          doc.circle(trackX, itemTopY + 5, 3.5).fill(accent);
          doc.restore();

          y = renderItem(items[i], itemX, itemW, itemTopY);
          y += 10;
        }

        const lineEndY = Math.min(y - 6, bottomLimit);
        if (lineEndY > groupStartY + 6) {
          doc.save();
          doc
            .moveTo(trackX, groupStartY + 5)
            .lineTo(trackX, lineEndY)
            .strokeColor(accent)
            .lineWidth(1.2)
            .stroke();
          doc.restore();
        }

        y += 4;
      };

      drawTimelineGroup("Experience", experience, (exp, x, w, topY) => {
        const role = exp.position || exp.role || exp.title || "Role";
        const heading = exp.company ? `${role} — ${exp.company}` : role;
        doc
          .font("Helvetica-Bold")
          .fontSize(9.6)
          .fillColor("#0F172A")
          .text(heading, x, topY, { width: w });
        let curY = doc.y + 2;

        const period = [exp.startDate, exp.current ? "Present" : exp.endDate]
          .filter(Boolean)
          .join(" - ");
        if (period) {
          doc
            .font("Helvetica")
            .fontSize(8.2)
            .fillColor("#64748B")
            .text(period, x, curY, { width: w });
          curY = doc.y + 1.5;
        }

        if (exp.location) {
          doc
            .font("Helvetica")
            .fontSize(8)
            .fillColor("#64748B")
            .text(exp.location, x, curY, { width: w });
          curY = doc.y + 3;
        }

        if (exp.description) {
          doc
            .font("Helvetica")
            .fontSize(8.7)
            .fillColor("#334155")
            .text(exp.description, x, curY, { width: w, lineGap: 1.6 });
          curY = doc.y;
        }
        return curY;
      });

      drawTimelineGroup("Education", education, (edu, x, w, topY) => {
        const deg = edu.degree || "Degree";
        const label = edu.fieldOfStudy ? `${deg} in ${edu.fieldOfStudy}` : deg;
        doc
          .font("Helvetica-Bold")
          .fontSize(9.4)
          .fillColor("#0F172A")
          .text(label, x, topY, { width: w });
        let curY = doc.y + 2;

        const sub = [edu.institution || edu.school, edu.grade]
          .filter(Boolean)
          .join("  •  ");
        if (sub) {
          doc
            .font("Helvetica")
            .fontSize(8.4)
            .fillColor("#475569")
            .text(sub, x, curY, { width: w });
          curY = doc.y;
        }
        return curY;
      });

      drawTimelineGroup("Projects", projects, (proj, x, w, topY) => {
        doc
          .font("Helvetica-Bold")
          .fontSize(9.4)
          .fillColor("#0F172A")
          .text(proj.name || "Project", x, topY, { width: w });
        let curY = doc.y + 2;

        if (proj.techStack) {
          doc
            .font("Helvetica")
            .fontSize(8.2)
            .fillColor(accent)
            .text(proj.techStack, x, curY, { width: w });
          curY = doc.y + 2;
        }

        if (proj.description) {
          doc
            .font("Helvetica")
            .fontSize(8.6)
            .fillColor("#334155")
            .text(proj.description, x, curY, { width: w, lineGap: 1.5 });
          curY = doc.y + 3;
        }

        const liveHref = toExternalHref(proj.liveUrl);
        const repoHref = toExternalHref(proj.repoUrl);
        if (liveHref || repoHref) {
          doc.font("Helvetica").fontSize(8.2).fillColor(accent);
          if (liveHref) {
            doc.text("Live Demo", x, curY, {
              link: liveHref,
              underline: true,
              continued: Boolean(repoHref),
            });
          }
          if (repoHref) {
            doc.text(liveHref ? "   Repository" : "Repository", {
              link: repoHref,
              underline: true,
            });
          }
          curY = doc.y;
        }
        return curY;
      });

      if (certifications.length) {
        addSectionHeading("Certifications");
        for (const cert of certifications) {
          ensureMainSpace(22);
          doc
            .font("Helvetica")
            .fontSize(8.6)
            .fillColor("#334155")
            .text(`•  ${cert}`, mainX, y, { width: mainW, lineGap: 1.5 });
          y = doc.y + 4;
        }
        y += 8;
      }

      if (skills.length) {
        addSectionHeading("Skills");
        doc
          .font("Helvetica")
          .fontSize(8.6)
          .fillColor("#334155")
          .text(
            skills
              .map((s) => (typeof s === "string" ? s : s?.name || ""))
              .filter(Boolean)
              .join("  •  "),
            mainX,
            y,
            { width: mainW, lineGap: 2 }
          );
      }

      doc.flushPages();
      doc.end();
      return;
    }

    // 3, 4, 5. EXECUTIVE BANNER, CLASSIC ATS, MINIMAL ATS
    const ensureSpace = (needed = 40) => {
      if (doc.y + needed > bottomLimit) {
        doc.addPage();
        doc.x = leftMargin;
      }
    };

    const isClassic = templateKey === "classic-ats";
    const isMinimal = templateKey === "minimal-ats";

    if (templateKey === "executive-banner") {
      doc.save();
      doc.rect(0, 0, pageWidth, 118).fill(accent);
      doc.restore();

      doc
        .fillColor("#FFFFFF")
        .font("Helvetica-Bold")
        .fontSize(20)
        .text(info.fullName || resume.title || "Resume", leftMargin, 24, {
          width: contentWidth,
        });

      if (info.roleTitle) {
        doc
          .moveDown(0.2)
          .font("Helvetica")
          .fontSize(11)
          .fillColor("#F3F4F6")
          .text(info.roleTitle, leftMargin, doc.y, { width: contentWidth });
      }

      if (metaItems.length) {
        doc.y = drawMetaRow(leftMargin, doc.y + 4, contentWidth, {
          fontSize: 9,
          color: "#E5E7EB",
          linkColor: "#FFFFFF",
        });
      }

      doc.x = leftMargin;
      doc.y = 136;
    } else if (isClassic) {
      doc
        .fillColor(accent)
        .font("Helvetica-Bold")
        .fontSize(20)
        .text(info.fullName || resume.title || "Resume", leftMargin, doc.y, {
          width: contentWidth,
          align: "left",
        });
      if (info.roleTitle) {
        doc
          .moveDown(0.15)
          .font("Helvetica-Bold")
          .fontSize(10.5)
          .fillColor("#334155")
          .text(info.roleTitle, leftMargin, doc.y, { width: contentWidth });
      }
      if (metaItems.length) {
        doc.y = drawMetaRow(leftMargin, doc.y + 4, contentWidth, {
          fontSize: 9,
          color: "#475569",
          linkColor: accent,
        });
      }
      doc.x = leftMargin;
      doc.moveDown(0.35);
      doc
        .moveTo(leftMargin, doc.y)
        .lineTo(leftMargin + contentWidth, doc.y)
        .strokeColor(accent)
        .lineWidth(1.5)
        .stroke();
      doc.moveDown(0.5);
    } else {
      // Minimal ATS: accent color on heading & links, clean subtle divider
      doc
        .fillColor(accent)
        .font("Helvetica-Bold")
        .fontSize(22)
        .text(info.fullName || resume.title || "Resume", leftMargin, doc.y, {
          width: contentWidth,
        });
      if (info.roleTitle) {
        doc
          .moveDown(0.2)
          .font("Helvetica")
          .fontSize(10.5)
          .fillColor("#374151")
          .text(info.roleTitle, leftMargin, doc.y, { width: contentWidth });
      }
      if (metaItems.length) {
        doc.y = drawMetaRow(leftMargin, doc.y + 4, contentWidth, {
          fontSize: 9,
          color: "#6B7280",
          linkColor: accent,
        });
      }
      doc.x = leftMargin;
      doc.moveDown(0.65);
    }

    const addSection = (title) => {
      ensureSpace(44);
      doc.moveDown(0.85);
      doc
        .font("Helvetica-Bold")
        .fontSize(10.5)
        .fillColor(accent)
        .text(title.toUpperCase(), leftMargin, doc.y, { width: contentWidth });
      doc
        .moveTo(leftMargin, doc.y + 2)
        .lineTo(leftMargin + contentWidth, doc.y + 2)
        .strokeColor(isMinimal ? "#E5E7EB" : accent)
        .lineWidth(isMinimal ? 0.6 : isClassic ? 1.2 : 1)
        .stroke();
      doc.x = leftMargin;
      doc.moveDown(0.45);
    };

    if (resume.summary || info.summary) {
      addSection("Summary");
      ensureSpace(36);
      doc
        .font("Helvetica")
        .fontSize(9.8)
        .fillColor("#1F2937")
        .text(resume.summary || info.summary, leftMargin, doc.y, {
          width: contentWidth,
          lineGap: 2,
        });
    }

    if (experience.length) {
      addSection("Experience");
      for (const exp of experience) {
        ensureSpace(54);
        const title = exp.position || exp.role || exp.title || "";
        const period = [exp.startDate, exp.current ? "Present" : exp.endDate]
          .filter(Boolean)
          .join(" - ");
        doc
          .font("Helvetica-Bold")
          .fontSize(10.2)
          .fillColor("#111827")
          .text(title, leftMargin, doc.y, {
            width: contentWidth,
            continued: Boolean(period),
          });
        if (period) {
          doc
            .font("Helvetica")
            .fontSize(9)
            .fillColor("#4B5563")
            .text(`  (${period})`);
        }
        if (exp.company) {
          doc
            .font("Helvetica")
            .fontSize(9.2)
            .fillColor(accent)
            .text(exp.company, leftMargin, doc.y, { width: contentWidth });
        }
        if (exp.description) {
          doc
            .moveDown(0.15)
            .font("Helvetica")
            .fontSize(9.3)
            .fillColor("#1F2937")
            .text(exp.description, leftMargin, doc.y, {
              width: contentWidth,
              lineGap: 1.5,
            });
        }
        doc.moveDown(0.45);
      }
    }

    if (education.length) {
      addSection("Education");
      for (const edu of education) {
        ensureSpace(40);
        const deg = edu.degree || "";
        const label = edu.fieldOfStudy ? `${deg} in ${edu.fieldOfStudy}` : deg;
        const period = [edu.startDate, edu.endDate].filter(Boolean).join(" - ");
        doc
          .font("Helvetica-Bold")
          .fontSize(10)
          .fillColor("#111827")
          .text(label, leftMargin, doc.y, {
            width: contentWidth,
            continued: Boolean(period),
          });
        if (period) {
          doc
            .font("Helvetica")
            .fontSize(8.8)
            .fillColor("#64748B")
            .text(`  (${period})`);
        }
        const sub = [edu.institution || edu.school, edu.grade]
          .filter(Boolean)
          .join("  •  ");
        if (sub) {
          doc
            .font("Helvetica")
            .fontSize(9.2)
            .fillColor("#374151")
            .text(sub, leftMargin, doc.y, { width: contentWidth });
        }
        doc.moveDown(0.35);
      }
    }

    if (projects.length) {
      addSection("Projects");
      for (const proj of projects) {
        ensureSpace(48);
        doc
          .font("Helvetica-Bold")
          .fontSize(10)
          .fillColor("#111827")
          .text(proj.name || "", leftMargin, doc.y, { width: contentWidth });
        if (proj.techStack) {
          doc
            .font("Helvetica")
            .fontSize(8.8)
            .fillColor(accent)
            .text(proj.techStack, leftMargin, doc.y, { width: contentWidth });
        }
        if (proj.description) {
          doc
            .font("Helvetica")
            .fontSize(9.2)
            .fillColor("#1F2937")
            .text(proj.description, leftMargin, doc.y, {
              width: contentWidth,
              lineGap: 1.5,
            });
        }
        const liveHref = toExternalHref(proj.liveUrl);
        const repoHref = toExternalHref(proj.repoUrl);
        if (liveHref || repoHref) {
          doc
            .moveDown(0.15)
            .font("Helvetica")
            .fontSize(8.6)
            .fillColor(accent);
          if (liveHref) {
            doc.text("Live Demo", leftMargin, doc.y, {
              link: liveHref,
              underline: true,
              continued: Boolean(repoHref),
            });
          }
          if (repoHref) {
            doc.text(liveHref ? "   Repository" : "Repository", {
              link: repoHref,
              underline: true,
            });
          }
        }
        doc.moveDown(0.4);
      }
    }

    if (certifications.length) {
      addSection("Certifications");
      for (const cert of certifications) {
        ensureSpace(24);
        doc
          .font("Helvetica")
          .fontSize(9.2)
          .fillColor("#1F2937")
          .text(`•  ${cert}`, leftMargin, doc.y, {
            width: contentWidth,
            lineGap: 1.5,
          });
        doc.moveDown(0.2);
      }
    }

    if (skills.length) {
      addSection("Skills");
      ensureSpace(32);
      doc
        .font("Helvetica")
        .fontSize(9.3)
        .fillColor("#1F2937")
        .text(
          skills
            .map((s) => (typeof s === "string" ? s : s?.name || ""))
            .filter(Boolean)
            .join("  •  "),
          leftMargin,
          doc.y,
          { width: contentWidth, lineGap: 2 }
        );
    }

    if (languages.length) {
      addSection("Languages");
      ensureSpace(28);
      doc
        .font("Helvetica")
        .fontSize(9.2)
        .fillColor("#1F2937")
        .text(languages.join(", "), leftMargin, doc.y, {
          width: contentWidth,
          lineGap: 1.5,
        });
    }

    if (hobbies.length) {
      addSection("Hobbies");
      ensureSpace(28);
      doc
        .font("Helvetica")
        .fontSize(9.2)
        .fillColor("#1F2937")
        .text(hobbies.join(", "), leftMargin, doc.y, {
          width: contentWidth,
          lineGap: 1.5,
        });
    }

    doc.flushPages();
    doc.end();
  });
}