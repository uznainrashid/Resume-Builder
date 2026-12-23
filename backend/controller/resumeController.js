import mongoose from "mongoose";
import Resume, { ALLOWED_TEMPLATES } from "../model/Resume.js";

const DEFAULT_ACCENT_COLOR = "#0f172a";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const isAdminUser = (req) => req.user?.role === "admin";
const isOwner = (resume, req) =>
  resume.userId.toString() === req.userId?.toString();

// Clean string arrays (trim & remove empty strings)
const normalizeStringArray = (items) => {
  if (!Array.isArray(items)) return undefined;
  return items
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
};

const normalizeTemplate = (template) =>
  ALLOWED_TEMPLATES.includes(template) ? template : "classic";

const normalizeAccentColor = (accentColor) => {
  const trimmed = typeof accentColor === "string" ? accentColor.trim() : "";
  return trimmed || DEFAULT_ACCENT_COLOR;
};

const sendControllerError = (res, fallbackMessage, error) => {
  if (error?.name === "ValidationError") {
    const fieldErrors = {};
    for (const [path, detail] of Object.entries(error.errors || {})) {
      fieldErrors[path] = detail.message;
    }
    return res.status(400).json({
      message: Object.values(fieldErrors)[0] || "Validation failed",
      errors: fieldErrors,
    });
  }

  return res.status(500).json({
    message: fallbackMessage,
    error: error?.message,
  });
};

// POST /api/resumes — Create a new resume
export const createResume = async (req, res) => {
  try {
    const {
      title,
      template,
      accentColor,
      personalInfo,
      education,
      experience,
      projects,
      skills,
      languages,
      certifications,
      hobbies,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Resume name/title is required" });
    }
  

    const resume = await Resume.create({
      userId: req.userId,
      title: title.trim(),
      template: normalizeTemplate(template),
      accentColor: normalizeAccentColor(accentColor),
      personalInfo: personalInfo ?? {},
      education: Array.isArray(education) ? education : [],
      experience: Array.isArray(experience) ? experience : [],
      projects: Array.isArray(projects) ? projects : [],
      skills: normalizeStringArray(skills) ?? [],
      languages: normalizeStringArray(languages) ?? [],
      certifications: normalizeStringArray(certifications) ?? [],
      hobbies: normalizeStringArray(hobbies) ?? [],
    });

    return res.status(201).json({
      message: "Resume created successfully",
      resume,
    });
  } catch (error) {
    return sendControllerError(res, "Failed to create resume", error);
  }
};

// GET /api/resumes — Get all resumes for logged-in user (Dashboard history)
export const getAllResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.userId })
      .select(
        "title template accentColor deleteLocked createdAt updatedAt personalInfo.fullName experience projects skills"
      )
      .sort({ updatedAt: -1 });

    return res.status(200).json({ resumes });
  } catch (error) {
    return sendControllerError(res, "Failed to fetch resumes", error);
  }
};

// GET /api/resumes/:id — Get single resume by ID (for Edit or Preview)
export const getResumeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid resume ID" });
    }

    const resume = await Resume.findById(id);
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    if (!isOwner(resume, req) && !isAdminUser(req)) {
      return res
        .status(403)
        .json({ message: "Forbidden: you do not own this resume" });
    }

    return res.status(200).json({ resume });
  } catch (error) {
    return sendControllerError(res, "Failed to fetch resume", error);
  }
};

// PUT /api/resumes/:id — Update resume fields/sections
export const updateResume = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid resume ID" });
    }

    const resume = await Resume.findById(id);
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    if (!isOwner(resume, req) && !isAdminUser(req)) {
      return res
        .status(403)
        .json({ message: "Forbidden: you do not own this resume" });
    }

    const {
      title,
      template,
      accentColor,
      personalInfo,
      education,
      experience,
      projects,
      skills,
      languages,
      certifications,
      hobbies,
    } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: "Resume title cannot be empty" });
      }
      resume.title = title.trim();
    }

    if (template !== undefined) {
      resume.template = normalizeTemplate(template);
    }

    if (accentColor !== undefined) {
      resume.accentColor = normalizeAccentColor(accentColor);
    }

    if (personalInfo !== undefined && typeof personalInfo === "object") {
      const currentInfo = resume.personalInfo?.toObject
        ? resume.personalInfo.toObject()
        : resume.personalInfo || {};
      resume.personalInfo = {
        ...currentInfo,
        ...personalInfo,
      };
    }

    if (education !== undefined && Array.isArray(education)) {
      resume.education = education;
    }

    if (experience !== undefined && Array.isArray(experience)) {
      resume.experience = experience;
    }

    if (projects !== undefined && Array.isArray(projects)) {
      resume.projects = projects;
    }

    const arrayUpdates = [
      ["skills", skills],
      ["languages", languages],
      ["certifications", certifications],
      ["hobbies", hobbies],
    ];

    for (const [field, value] of arrayUpdates) {
      if (value !== undefined) {
        const cleaned = normalizeStringArray(value);
        if (cleaned !== undefined) {
          resume[field] = cleaned;
        }
      }
    }

    const updatedResume = await resume.save();

    return res.status(200).json({
      message: "Resume updated successfully",
      resume: updatedResume,
    });
  } catch (error) {
    return sendControllerError(res, "Failed to update resume", error);
  }
};

// DELETE /api/resumes/:id — Delete a resume
export const deleteResume = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid resume ID" });
    }

    const resume = await Resume.findById(id);
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    if (!isOwner(resume, req) && !isAdminUser(req)) {
      return res
        .status(403)
        .json({ message: "Forbidden: you do not own this resume" });
    }

    if (resume.deleteLocked && !isAdminUser(req)) {
      return res.status(403).json({
        message: "This resume is locked by admin and cannot be deleted.",
      });
    }

    await resume.deleteOne();

    return res.status(200).json({ message: "Resume deleted successfully" });
  } catch (error) {
    return sendControllerError(res, "Failed to delete resume", error);
  }
};