import mongoose from "mongoose";

const ALLOWED_TEMPLATES = [
  "photo-split",
  "banner-executive",
  "sidebar-timeline",
  "classic",
  "minimal",
];

// Empty allowed (optional); warna 7-15 digits with optional +, spaces, dashes, brackets
const PHONE_REGEX = /^\+?[\d\s\-()]{7,20}$/;

const normalizeUrl = (val = "") => {
  const trimmed = String(val || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const isValidPhone = (val = "") => {
  const trimmed = String(val || "").trim();
  if (!trimmed) return true;
  if (!PHONE_REGEX.test(trimmed)) return false;
  const digitsOnly = trimmed.replace(/\D/g, "");
  return digitsOnly.length >= 7 && digitsOnly.length <= 15;
};

const isValidUrl = (val = "") => {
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

const urlField = {
  type: String,
  default: "",
  trim: true,
  set: normalizeUrl,
  validate: {
    validator: isValidUrl,
    message: "Please enter a valid URL (e.g. https://github.com/username)",
  },
};

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, default: "", trim: true },
    degree: { type: String, default: "", trim: true },
    fieldOfStudy: { type: String, default: "", trim: true },
    startDate: { type: String, default: "", trim: true },
    endDate: { type: String, default: "", trim: true },
    grade: { type: String, default: "", trim: true },
  },
  { _id: true }
);

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, default: "", trim: true },
    position: { type: String, default: "", trim: true },
    location: { type: String, default: "", trim: true },
    startDate: { type: String, default: "", trim: true },
    endDate: { type: String, default: "", trim: true },
    current: { type: Boolean, default: false },
    description: { type: String, default: "", trim: true },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, default: "", trim: true },
    techStack: { type: String, default: "", trim: true },
    liveUrl: urlField,
    repoUrl: urlField,
    description: { type: String, default: "", trim: true },
  },
  { _id: true }
);

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Resume title is required"],
      trim: true,
    },
    template: {
      type: String,
      enum: ALLOWED_TEMPLATES,
      default: "classic",
      trim: true,
    },
    accentColor: {
      type: String,
      default: "#0f172a",
      trim: true,
    },
    deleteLocked: {
      type: Boolean,
      default: false,
    },
    personalInfo: {
      fullName: { type: String, default: "", trim: true },
      roleTitle: { type: String, default: "", trim: true },
      photoUrl: { type: String, default: "", trim: true },
      photoPublicId: { type: String, default: "", trim: true },
      email: { type: String, default: "", trim: true },
      phone: {
        type: String,
        default: "",
        trim: true,
        validate: {
          validator: isValidPhone,
          message:
            "Please enter a valid mobile number (e.g. +92 300 1234567 or 03001234567)",
        },
      },
      location: { type: String, default: "", trim: true },
      linkedin: urlField,
      github: urlField,
      portfolio: urlField,
      summary: { type: String, default: "", trim: true },
    },
    education: { type: [educationSchema], default: [] },
    experience: { type: [experienceSchema], default: [] },
    projects: { type: [projectSchema], default: [] },
    skills: { type: [String], default: [] },
    languages: { type: [String], default: [] },
    certifications: { type: [String], default: [] },
    hobbies: { type: [String], default: [] },
  },
  { timestamps: true }
);

export { ALLOWED_TEMPLATES };
export default mongoose.model("Resume", resumeSchema);