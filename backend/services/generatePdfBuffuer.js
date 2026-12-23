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