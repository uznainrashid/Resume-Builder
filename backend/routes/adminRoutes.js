import express from "express";
import User from "../model/UserSchema.js";
import Resume from "../model/Resume.js";
import { protect } from "../middlewear/authMiddle.js";
import { requireAdmin } from "../middlewear/adminMiddle.js";

const router = express.Router();

// GET /api/admin/users-resumes
router.get("/users-resumes", protect, requireAdmin, async (req, res) => {
  try {
    const [users, resumes] = await Promise.all([
  User.find({ role: { $ne: "admin" } })
    .select("-password")
    .sort({ createdAt: -1 }),
  Resume.find().sort({ updatedAt: -1 }),
]);

const userIds = new Set(users.map((u) => u._id.toString()));
const resumesByUser = {};
let regularResumesCount = 0;

for (const r of resumes) {
  const uid = r.userId?.toString();
  if (!uid || !userIds.has(uid)) continue;
  regularResumesCount += 1;
  if (!resumesByUser[uid]) resumesByUser[uid] = [];
  resumesByUser[uid].push({
    _id: r._id,
    title: r.title,
    deleteLocked: Boolean(r.deleteLocked),
    updatedAt: r.updatedAt,
    skillsCount: Array.isArray(r.skills) ? r.skills.length : 0,
    experienceCount: Array.isArray(r.experience) ? r.experience.length : 0,
  });
}

    const usersWithResumes = users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      resumes: resumesByUser[u._id.toString()] || [],
    }));

    res.json({
      stats: {
        totalUsers: users.length,
        totalResumes: resumes.length,
      },
      users: usersWithResumes,
    });
  } catch (err) {
    console.error("ADMIN_OVERVIEW_ERROR:", err);
    res.status(500).json({ message: "Failed to fetch admin data" });
  }
});

// PATCH /api/admin/resumes/:id/lock  (toggle user delete lock)
router.patch("/resumes/:id/lock", protect, requireAdmin, async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    const nextLocked =
      typeof req.body?.deleteLocked === "boolean"
        ? req.body.deleteLocked
        : !resume.deleteLocked;

    resume.deleteLocked = nextLocked;
    await resume.save();

    res.json({
      message: nextLocked
        ? "User delete locked for this resume"
        : "User delete unlocked for this resume",
      resume: {
        _id: resume._id,
        deleteLocked: resume.deleteLocked,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to update delete lock" });
  }
});

// PUT /api/admin/resumes/:id  (admin updates any user's resume)
router.put("/resumes/:id", protect, requireAdmin, async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "personalInfo",
      "education",
      "experience",
      "projects",
      "skills",
      "deleteLocked",
    ];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const updated = await Resume.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Resume not found" });
    }

    res.json({ resume: updated });
  } catch (err) {
    res.status(500).json({ message: "Failed to update resume" });
  }
});

// DELETE /api/admin/resumes/:id  (admin deletes any user's resume)
router.delete("/resumes/:id", protect, requireAdmin, async (req, res) => {
  try {
    const deleted = await Resume.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Resume not found" });
    }
    res.json({ message: "Resume deleted by admin" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete resume" });
  }
});

export default router;