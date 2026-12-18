import mongoose from "mongoose";
import Resume from "../model/Resume.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const isAdminUser = (req) => req.user?.role === "admin";
const isOwner = (resume, req) =>
  resume.userId.toString() === req.userId?.toString();

// Clean skills array (trim & remove empty strings)
const normalizeSkills = (skills) => {
  if (!Array.isArray(skills)) return undefined;
  return skills
    .map((skill) => (typeof skill === "string" ? skill.trim() : ""))
    .filter(Boolean);
};

// POST /api/resumes — Create a new resume
export const createResume = async (req, res) => {
  try {
    const { title, personalInfo, education, experience, projects, skills } =
      req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Resume name/title is required" });
    }

    const cleanedSkills = normalizeSkills(skills);

    const resume = await Resume.create({
      userId: req.userId,
      title: title.trim(),
      personalInfo: personalInfo ?? {},
      education: Array.isArray(education) ? education : [],
      experience: Array.isArray(experience) ? experience : [],
      projects: Array.isArray(projects) ? projects : [],
      skills: cleanedSkills ?? [],
    });

    res.status(201).json({
      message: "Resume created successfully",
      resume,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to create resume", error: error.message });
  }
};

// GET /api/resumes — Get all resumes for logged-in user (Dashboard history)
export const getAllResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.userId })
      .select(
        "title deleteLocked createdAt updatedAt personalInfo.fullName experience projects skills"
      )
      .sort({ updatedAt: -1 });

    res.status(200).json({ resumes });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch resumes", error: error.message });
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

    res.status(200).json({ resume });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch resume", error: error.message });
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

    const { title, personalInfo, education, experience, projects, skills } =
      req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: "Resume title cannot be empty" });
      }
      resume.title = title.trim();
    }

    if (personalInfo !== undefined) {
      resume.personalInfo = {
        ...resume.personalInfo.toObject(),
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

    if (skills !== undefined) {
      const cleanedSkills = normalizeSkills(skills);
      if (cleanedSkills !== undefined) {
        resume.skills = cleanedSkills;
      }
    }

    const updatedResume = await resume.save();

    res.status(200).json({
      message: "Resume updated successfully",
      resume: updatedResume,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to update resume", error: error.message });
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

    // Normal user cannot delete a resume locked by admin
    if (resume.deleteLocked && !isAdminUser(req)) {
      return res.status(403).json({
        message: "This resume is locked by admin and cannot be deleted.",
      });
    }

    await resume.deleteOne();

    res.status(200).json({ message: "Resume deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to delete resume", error: error.message });
  }
};