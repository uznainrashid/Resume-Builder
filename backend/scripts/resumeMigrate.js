import "dotenv/config";
import mongoose from "mongoose";
import Resume, { ALLOWED_TEMPLATES } from "../model/Resume.js

const normalizeUrl = (val = "") => {
  const trimmed = String(val || "").trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

async function migrateResumes() {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error("MONGO_URI (ya MONGODB_URI) .env file mein nahi mila.");
    }

    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    const resumes = await Resume.find({});
    console.log(`Total resumes found: ${resumes.length}`);

    let updatedCount = 0;

    for (const resume of resumes) {
      let changed = false;

      if (!resume.template || !ALLOWED_TEMPLATES.includes(resume.template)) {
        resume.template = "classic";
        changed = true;
      }

      if (!resume.accentColor) {
        resume.accentColor = "#0f172a";
        changed = true;
      }

      if (!Array.isArray(resume.languages)) {
        resume.languages = [];
        changed = true;
      }

      if (!Array.isArray(resume.certifications)) {
        resume.certifications = [];
        changed = true;
      }

      if (!Array.isArray(resume.hobbies)) {
        resume.hobbies = [];
        changed = true;
      }

      if (!resume.personalInfo) {
        resume.personalInfo = {};
        changed = true;
      }

      if (resume.personalInfo.roleTitle === undefined) {
        resume.personalInfo.roleTitle = "";
        changed = true;
      }

      if (resume.personalInfo.photoUrl === undefined) {
        resume.personalInfo.photoUrl = "";
        changed = true;
      }

      // Normalize URLs without https://
      for (const field of ["linkedin", "github", "portfolio"]) {
        const current = resume.personalInfo[field];
        if (current) {
          const normalized = normalizeUrl(current);
          if (normalized !== current) {
            resume.personalInfo[field] = normalized;
            changed = true;
          }
        }
      }

      if (Array.isArray(resume.projects)) {
        for (const proj of resume.projects) {
          for (const field of ["liveUrl", "repoUrl"]) {
            if (proj[field]) {
              const normalized = normalizeUrl(proj[field]);
              if (normalized !== proj[field]) {
                proj[field] = normalized;
                changed = true;
              }
            }
          }
        }
      }

      if (changed) {
        // validateBeforeSave: false rakha hai taake agar kisi purane resume mein
        // invalid phone ho to migration fail na ho
        await resume.save({ validateBeforeSave: false });
        updatedCount += 1;
        console.log(`Updated: ${resume._id} (${resume.title})`);
      }
    }

    console.log(`Migration complete! Updated ${updatedCount} resume(s).`);
  } catch (err) {
    console.error("Migration error:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

migrateResumes();