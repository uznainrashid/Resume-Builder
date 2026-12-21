export const ALLOWED_TEMPLATE_IDS = [
  "photo-split",
  "banner-executive",
  "sidebar-timeline",
  "classic",
  "minimal",
];

const splitLines = (text = "") =>
  String(text || "")
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

const splitComma = (text = "") =>
  String(text || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const normalizeUrl = (val = "") => {
  const trimmed = String(val || "").trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const isLikelyPhone = (val = "") => {
  const trimmed = String(val || "").trim();
  if (!/^\+?[\d\s\-()]{7,20}$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
};

export function parseContactLine(contactLine = "", current = {}) {
  const parts = String(contactLine || "")
    .split("•")
    .map((p) => p.trim())
    .filter(Boolean);

  let email = current.email || "";
  let phone = current.phone || "";
  let location = current.location || "";

  for (const part of parts) {
    if (part.includes("@")) {
      email = part;
    } else if (isLikelyPhone(part)) {
      phone = part;
    } else {
      location = part;
    }
  }

  return { email, phone, location };
}

function parseDateRange(rawRange = "") {
  const cleaned = String(rawRange || "").trim();
  if (!cleaned) return { startDate: "", endDate: "", current: false };

  const parts = cleaned
    .split(/–|-/)
    .map((p) => p.trim())
    .filter(Boolean);

  const startDate = parts[0] || "";
  const endPart = parts[1] || "";
  const current = /present|current|now/i.test(endPart);

  return {
    startDate,
    endDate: current ? "Present" : endPart,
    current,
  };
}

export function draftToResumePayload(draft = {}, fallbackUser = {}) {
  const template = ALLOWED_TEMPLATE_IDS.includes(draft.template)
    ? draft.template
    : "classic";

  const experience = splitLines(draft.experience).map((line) => {
    const [left, right] = line.split("—").map((s) => s.trim());
    const dateMatch = right?.match(/\(([^)]+)\)/);
    const { startDate, endDate, current } = parseDateRange(
      dateMatch ? dateMatch[1] : ""
    );

    return {
      position: left || draft.roleTitle || "Role",
      company: right ? right.replace(/\([^)]+\)/, "").trim() : "",
      startDate,
      endDate,
      location: draft.location || "",
      current,
      description: right ? "" : line,
    };
  });

  const education = splitLines(draft.education).map((line) => {
    const [degree, institution] = line.split("—").map((s) => s.trim());
    return {
      degree: degree || line,
      institution: institution || "",
      fieldOfStudy: "",
      startDate: "",
      endDate: "",
      grade: "",
    };
  });

  const projects = splitLines(draft.projects).map((line) => {
    const [name, ...rest] = line.split("—").map((s) => s.trim());
    return {
      name: name || line,
      techStack: "",
      liveUrl: "",
      repoUrl: "",
      description: rest.join(" — "),
    };
  });

  const certs = splitLines(draft.certifications);
  const achievements = splitLines(draft.achievements);

  return {
    title: String(draft.title || "Untitled Resume").trim() || "Untitled Resume",
    template,
    accentColor: draft.accentColor || "#0f172a",
    personalInfo: {
      fullName: (draft.fullName || fallbackUser?.name || "").trim(),
      roleTitle: (draft.roleTitle || "").trim(),
      photoUrl: (draft.photoUrl || "").trim(),
      email: (draft.email || fallbackUser?.email || "").trim(),
      phone: (draft.phone || "").trim(),
      location: (draft.location || "").trim(),
      linkedin: normalizeUrl(draft.linkedin),
      github: normalizeUrl(draft.github),
      portfolio: normalizeUrl(draft.portfolio),
      summary: (draft.summary || "").trim(),
    },
    experience,
    education,
    projects,
    skills: splitComma(draft.skills),
    languages: splitComma(draft.languages),
    certifications: [...certs, ...achievements],
    hobbies: splitComma(draft.hobbies),
  };
}