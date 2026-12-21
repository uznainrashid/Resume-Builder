export const RESUME_TEMPLATES = [
  {
    id: "photo-split",
    name: "Photo Split",
    tag: "Visual",
    layout: "two-col-photo",
    atsFriendly: false,
    supportsPhoto: true,
    description: "Right photo header, summary, experience, projects & languages.",
    accent: "#0f172a",
    badgeClass: "bg-slate-900 text-white",
  },
  {
    id: "banner-executive",
    name: "Executive Banner",
    tag: "Leadership",
    layout: "top-banner",
    atsFriendly: true,
    supportsPhoto: false,
    description: "Solid black header bar, contact strip, skills & timeline.",
    accent: "#0f172a",
    badgeClass: "bg-slate-900 text-white",
  },
  {
    id: "sidebar-timeline",
    name: "Sidebar Timeline",
    tag: "Sidebar",
    layout: "dark-sidebar-timeline",
    atsFriendly: false,
    supportsPhoto: true,
    description: "Black left rail with profile, links, references & dot timeline.",
    accent: "#0f172a",
    badgeClass: "bg-slate-900 text-white",
  },
  {
    id: "classic",
    name: "Classic ATS",
    tag: "ATS Safe",
    layout: "single-column",
    atsFriendly: true,
    supportsPhoto: false,
    description: "Traditional serif hierarchy for recruiters & ATS parsers.",
    accent: "#0f172a",
    badgeClass: "bg-slate-900 text-white",
  },
  {
    id: "minimal",
    name: "Minimal ATS",
    tag: "ATS Safe",
    layout: "clean-divider",
    atsFriendly: true,
    supportsPhoto: false,
    description: "Clean dividers, high readability, zero visual clutter.",
    accent: "#0f172a",
    badgeClass: "bg-slate-900 text-white",
  },
];

export const getResumeTemplateById = (templateId = "classic") =>
  RESUME_TEMPLATES.find((t) => t.id === templateId) ||
  RESUME_TEMPLATES.find((t) => t.id === "classic") ||
  RESUME_TEMPLATES[0];

export const createDraftResume = (templateId = "classic", userName = "") => {
  const tpl = getResumeTemplateById(templateId);

  return {
    title: `${userName ? `${userName} — ` : ""}${tpl.name} Resume`,
    template: tpl.id,
    accentColor: "#0f172a",
    photoUrl: "",
    fullName: userName || "",
    roleTitle: "Full-Stack Developer",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    portfolio: "",
    summary:
      "",
    skills: "",
    experience: "Software Engineer — Company Name (2024–Present)",
    education: "B.S. in Computer Science",
    projects: "",
    achievements: "",
    certifications: "",
    languages: "English (Fluent), Urdu (Native)",
    references: "",
    hobbies: "",
  };
};