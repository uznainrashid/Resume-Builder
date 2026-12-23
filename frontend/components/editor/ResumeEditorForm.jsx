"use client";

import PersonalInfoSection from "./PersonalInfoSession";
import ExperienceSection from "./experienceSection";
import EducationSection from "./EducationSection";
import ProjectsSection from "./ProjectSection";
import SkillsSection from "./SkillSection";
import ExtraSection from "./ExtraSection";

export default function ResumeEditorForm({ editor }) {
  const resume = editor?.resume || {};
  const fieldErrors = editor?.fieldErrors || {};

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-6 print:hidden min-w-0">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
          Resume Title <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={resume.title || ""}
          onChange={(e) => editor?.handleTitleChange?.(e.target.value)}
          placeholder="e.g. Full Stack Developer Resume"
          className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 ${
            fieldErrors.title ? "border-red-500" : "border-gray-300"
          }`}
        />
        {fieldErrors.title && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.title}</p>
        )}
      </div>

      <PersonalInfoSection
        personalInfo={resume.personalInfo}
        fieldErrors={fieldErrors}
        template={editor?.template || resume?.template || ""}
        uploadingPhoto={Boolean(editor?.uploadingPhoto)}
        removingPhoto={Boolean(editor?.removingPhoto)}
        photoError={editor?.photoError || ""}
        onChange={editor?.handlePersonalChange}
        onPhoneBlur={editor?.handlePhoneBlur}
        onPhotoUpload={editor?.handlePhotoUpload}
        onRemovePhoto={editor?.handleRemovePhoto}
      />

      <ExperienceSection
        items={resume.experience}
        fieldErrors={fieldErrors}
        onAdd={editor?.addItem}
        onUpdate={editor?.updateItem}
        onRemove={editor?.removeItem}
      />

      <EducationSection
        items={resume.education}
        fieldErrors={fieldErrors}
        onAdd={editor?.addItem}
        onUpdate={editor?.updateItem}
        onRemove={editor?.removeItem}
      />

      <ProjectsSection
        items={resume.projects}
        fieldErrors={fieldErrors}
        onAdd={editor?.addItem}
        onUpdate={editor?.updateItem}
        onRemove={editor?.removeItem}
      />

      <SkillsSection
        skills={resume.skills}
        skillInput={editor?.skillInput}
        onSkillInputChange={editor?.setSkillInput}
        onAddSkill={editor?.handleAddSkill}
        onRemoveSkill={editor?.handleRemoveSkill}
      />

      <ExtraSection
        languages={resume.languages}
        certifications={resume.certifications}
        hobbies={resume.hobbies}
        onAddTag={editor?.handleAddTag}
        onRemoveTag={editor?.handleRemoveTag}
      />
    </div>
  );
}