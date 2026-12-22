import { z } from "zod";
import { RESUME_TEMPLATES } from "./resumeTemplate";

export const ALLOWED_TEMPLATE_IDS = RESUME_TEMPLATES.map((t) => t.id);
export const DEFAULT_ACCENT = "#0f172a";
export const PHONE_ERROR_MESSAGE =
  "Enter a valid phone number (7–15 digits, e.g. +92 300 1234567).";

const PHONE_REGEX = /^\+?[\d\s\-().]{7,20}$/;
const DATE_VALUE_REGEX =
  /^(\d{4}(-\d{2}(-\d{2})?)?|present|current|now)$/i;



export const ACCENT_COLORS = [
  { name: "Midnight Slate", value: "#0f172a" },
  { name: "Navy Blue", value: "#1e3a8a" },
  { name: "Forest Charcoal", value: "#14532d" },
  { name: "Steel Teal", value: "#0f766e" },
  { name: "Deep Burgundy", value: "#7f1d1d" },
  { name: "Warm Graphite", value: "#334155" },
];

export const EMPTY_EDUCATION = {
  institution: "",
  degree: "",
  fieldOfStudy: "",
  startDate: "",
  endDate: "",
  grade: "",
};

export const EMPTY_EXPERIENCE = {
  company: "",
  position: "",
  location: "",
  startDate: "",
  endDate: "",
  current: false,
  description: "",
};

export const EMPTY_PROJECT = {
  name: "",
  techStack: "",
  liveUrl: "",
  repoUrl: "",
  description: "",
};

export const EMPTY_RESUME = {
  title: "",
  personalInfo: {
    fullName: "",
    roleTitle: "",
    photoUrl: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    portfolio: "",
    summary: "",
  },
  education: [],
  experience: [],
  projects: [],
  skills: [],
  languages: [],
  certifications: [],
  hobbies: [],
};

export const normalizePhoneInput = (val = "") =>
  String(val || "")
    .replace(/[^\d+\s\-().]/g, "")
    .replace(/\s{2,}/g, " ")
    .trimStart();

export const isValidPhone = (val = "", { required = false } = {}) => {
  const trimmed = String(val || "").trim();
  if (!trimmed) return !required;
  if (!PHONE_REGEX.test(trimmed)) return false;
  if (trimmed.includes("+") && !trimmed.startsWith("+")) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
};

export const normalizeUrl = (val = "") => {
  const trimmed = String(val || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export const isValidUrl = (val = "") => {
  const trimmed = String(val || "").trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(normalizeUrl(trimmed));
    return (
      ["http:", "https:"].includes(parsed.protocol) &&
      parsed.hostname.includes(".")
    );
  } catch {
    return false;
  }
};

export const isValidDateField = (val = "") => {
  const trimmed = String(val || "").trim();
  if (!trimmed) return true;
  return DATE_VALUE_REGEX.test(trimmed);
};

export const toDateInputValue = (val = "") => {
  const trimmed = String(val || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  if (/^\d{4}-\d{2}$/.test(trimmed)) return `${trimmed}-01`;
  return "";
};

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine(isValidUrl, "Please enter a valid URL (e.g. github.com/username)");

const optionalDateSchema = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine(isValidDateField, "Use YYYY-MM-DD, YYYY-MM, YYYY, or Present");

export const resumeEditorSchema = z
  .object({
    title: z.string().trim().min(1, "Resume title is required"),
    template: z.enum(ALLOWED_TEMPLATE_IDS).default("classic"),
    accentColor: z.string().trim().default(DEFAULT_ACCENT),
    personalInfo: z.object({
      fullName: z.string().trim().min(1, "Full name is required"),
      roleTitle: z.string().trim().optional().default(""),
      photoUrl: z.string().trim().optional().default(""),
      photoPublicId: z.string().optional().default(""),
      email: z
        .string()
        .trim()
        .min(1, "Email is required")
        .email("Please enter a valid email address"),
      phone: z
        .string()
        .trim()
        .optional()
        .default("")
        .refine(
          (val) => isValidPhone(val, { required: false }),
          PHONE_ERROR_MESSAGE
        ),
      location: z.string().trim().optional().default(""),
      linkedin: optionalUrlSchema,
      github: optionalUrlSchema,
      portfolio: optionalUrlSchema,
      summary: z.string().trim().optional().default(""),
    }),
    education: z.array(
      z.object({
        institution: z.string().trim().min(1, "Institution is required"),
        degree: z.string().trim().min(1, "Degree is required"),
        fieldOfStudy: z.string().trim().optional().default(""),
        startDate: optionalDateSchema,
        endDate: optionalDateSchema,
        grade: z.string().trim().optional().default(""),
      })
    ),
    experience: z.array(
      z.object({
        company: z.string().trim().min(1, "Company is required"),
        position: z.string().trim().min(1, "Position is required"),
        location: z.string().trim().optional().default(""),
        startDate: optionalDateSchema,
        endDate: optionalDateSchema,
        current: z.boolean().optional().default(false),
        description: z.string().trim().optional().default(""),
      })
    ),
    projects: z.array(
      z.object({
        name: z.string().trim().min(1, "Project name is required"),
        techStack: z.string().trim().optional().default(""),
        liveUrl: optionalUrlSchema,
        repoUrl: optionalUrlSchema,
        description: z.string().trim().optional().default(""),
      })
    ),
    skills: z.array(z.string().trim().min(1)),
    languages: z.array(z.string().trim().min(1)).optional().default([]),
    certifications: z.array(z.string().trim().min(1)).optional().default([]),
    hobbies: z.array(z.string().trim().min(1)).optional().default([]),
  })
  .superRefine((data, ctx) => {
    data.experience.forEach((exp, idx) => {
      if (
        exp.startDate &&
        exp.endDate &&
        !exp.current &&
        !/present|current|now/i.test(exp.endDate) &&
        exp.endDate < exp.startDate
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["experience", idx, "endDate"],
          message: "End date cannot be before start date",
        });
      }
    });

    data.education.forEach((edu, idx) => {
      if (
        edu.startDate &&
        edu.endDate &&
        !/present|current|now/i.test(edu.endDate) &&
        edu.endDate < edu.startDate
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["education", idx, "endDate"],
          message: "End date cannot be before start date",
        });
      }
    });
  });

export function extractZodErrors(result) {
  if (result.success) return {};
  const map = {};
  for (const issue of result.error.issues) {
    const pathKey = issue.path.join(".");
    if (!map[pathKey]) {
      map[pathKey] = issue.message;
    }
  }
  return map;
}

export function resolveTemplate(docTemplate, queryTemplate) {
  if (docTemplate && ALLOWED_TEMPLATE_IDS.includes(docTemplate)) {
    return docTemplate;
  }
  if (queryTemplate && ALLOWED_TEMPLATE_IDS.includes(queryTemplate)) {
    return queryTemplate;
  }
  if (typeof window !== "undefined") {
    try {
      const raw = sessionStorage.getItem("pendingResumeDraft");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.template && ALLOWED_TEMPLATE_IDS.includes(parsed.template)) {
          return parsed.template;
        }
      }
    } catch {
      // ignore storage errors
    }
  }
  return "classic";
}

export function hydrateResumeDoc(doc = {}) {
  return {
    title: doc.title || "",
    personalInfo: {
      fullName: doc.personalInfo?.fullName || "",
      roleTitle: doc.personalInfo?.roleTitle || "",
      photoUrl: doc.personalInfo?.photoUrl || "",
      email: doc.personalInfo?.email || "",
      phone: doc.personalInfo?.phone || "",
      location: doc.personalInfo?.location || "",
      linkedin: doc.personalInfo?.linkedin || "",
      github: doc.personalInfo?.github || "",
      portfolio: doc.personalInfo?.portfolio || "",
      summary: doc.personalInfo?.summary || "",
    },
    education: Array.isArray(doc.education) ? doc.education : [],
    experience: Array.isArray(doc.experience) ? doc.experience : [],
    projects: Array.isArray(doc.projects) ? doc.projects : [],
    skills: Array.isArray(doc.skills) ? doc.skills : [],
    languages: Array.isArray(doc.languages) ? doc.languages : [],
    certifications: Array.isArray(doc.certifications) ? doc.certifications : [],
    hobbies: Array.isArray(doc.hobbies) ? doc.hobbies : [],
  };
}