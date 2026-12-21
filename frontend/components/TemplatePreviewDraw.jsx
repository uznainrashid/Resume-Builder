"use client";

import { useEffect, useMemo, useState } from "react";
import ResumePreview from "./ResumePreview";
import { ACCENT_COLORS } from "../lib/resumeEditor";

const buildDummyResume = (templateId, user) => ({
  title: "Daniel — Resume",
  template: templateId || "classic",
  accentColor: "#0f172a",
  personalInfo: {
    fullName: "Daniel Brooks",
    roleTitle: "Full-Stack Software Engineer",
    email: "daniel.brooks@example.com",
    phone: "+92 300 1234567",
    location: "Lahore, Pakistan",
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    portfolio: "",
    summary:
      "Full-stack engineer building fast Next.js and Node.js applications with clean APIs, reliable caching, and ATS-friendly documentation.",
  },
  experience: [
    {
      company: "Skylight Codeworks",
      position: "Senior Software Engineer",
      location: "Lahore",
      startDate: "2025-06",
      current: true,
      description:
        "Architected SSR/ISR storefronts, REST APIs, and reusable UI components with real-time previews.",
    },
    {
      company: "Northstar Cloud Systems",
      position: "Full-Stack Engineer",
      location: "Islamabad",
      startDate: "2023-08",
      endDate: "2025-05",
      current: false,
      description:
        "Delivered multi-tenant dashboards, role-based auth flows, and automated CI/CD release pipelines.",
    },
    {
      company: "BluePeak Digital",
      position: "Frontend Developer",
      location: "Remote",
      startDate: "2022-04",
      endDate: "2023-07",
      current: false,
      description:
        "Improved Core Web Vitals by 35% and built accessible React design system primitives.",
    },
    {
      company: "Harborbyte Labs",
      position: "Junior Software Engineer",
      location: "Lahore",
      startDate: "2021-07",
      endDate: "2022-03",
      current: false,
      description:
        "Maintained Node.js microservices, wrote integration tests, and resolved production API bottlenecks.",
    },
  ],
  education: [
    {
      institution: "University of Central Punjab",
      degree: "BS Computer Science",
      fieldOfStudy: "Computer Science",
      startDate: "2021",
      endDate: "2025",
      grade: "3.21 CGPA",
    },
  ],
  projects: [
    {
      name: "Resume Studio",
      techStack: "Next.js, Node.js, MongoDB",
      description:
        "Live multi-template resume builder with accent palettes and print-ready PDF export.",
      liveUrl: "",
      repoUrl: "",
    },
  ],
  skills: ["Next.js", "React", "Node.js", "MongoDB", "PostgreSQL", "Tailwind CSS"],
  certifications: ["AWS Cloud Practitioner (Sample)"],
  languages: ["English", "Urdu"],
  hobbies: ["Cricket", "Open Source"],
});

export default function TemplatePreviewDrawer({
  template,
  user,
  onClose,
  onCreateFromTemplate,
}) {
  const [draft, setDraft] = useState(() => buildDummyResume(template?.id, user));
  const [skillsText, setSkillsText] = useState(() =>
    draft.skills.join(", ")
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!template) return;
    const next = buildDummyResume(template.id, user);
    setDraft(next);
    setSkillsText(next.skills.join(", "));
    setError("");
  }, [template, user]);

  const previewResume = useMemo(
    () => ({
      ...draft,
      skills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    }),
    [draft, skillsText]
  );

  if (!template) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await onCreateFromTemplate(previewResume);
    } catch (err) {
      setError(err?.message || "Failed to save resume");
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[2px]">
      <div className="relative flex h-full w-full max-w-5xl flex-col bg-white shadow-2xl lg:flex-row">
        {/* Left: Quick Edit & Save to DB */}
        <form
          onSubmit={handleSubmit}
          className="flex w-full flex-col justify-between border-b border-slate-200 p-5 lg:w-96 lg:border-b-0 lg:border-r overflow-y-auto"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Template Setup
                </p>
                <h2 className="text-lg font-semibold text-slate-900">
                  {template.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-2.5 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Resume Title
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, title: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Accent Color
              </label>
              <div className="flex items-center gap-2">
                {ACCENT_COLORS.map((c) => {
                  const active =
                    draft.accentColor.toLowerCase() === c.value.toLowerCase();
                  return (
                    <button
                      key={c.value}
                      type="button"
                      title={c.name}
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, accentColor: c.value }))
                      }
                      style={{ backgroundColor: c.value }}
                      className={`h-6 w-6 rounded-full transition ${
                        active
                          ? "ring-2 ring-offset-2 ring-slate-900 scale-110"
                          : "border border-slate-300 opacity-85 hover:opacity-100"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={draft.personalInfo.fullName}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    personalInfo: {
                      ...prev.personalInfo,
                      fullName: e.target.value,
                    },
                  }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Role Title
              </label>
              <input
                type="text"
                value={draft.personalInfo.roleTitle}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    personalInfo: {
                      ...prev.personalInfo,
                      roleTitle: e.target.value,
                    },
                  }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Summary
              </label>
              <textarea
                rows={3}
                value={draft.personalInfo.summary}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    personalInfo: {
                      ...prev.personalInfo,
                      summary: e.target.value,
                    },
                  }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Skills (comma separated)
              </label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Save & Open Editor"}
            </button>
          </div>
        </form>

        {/* Right: Live Side Preview */}
        <div className="flex-1 overflow-y-auto bg-slate-100 p-4 sm:p-6">
          <div className="mx-auto max-w-[780px]">
            <ResumePreview
              resume={previewResume}
              template={previewResume.template}
            />
          </div>
        </div>
      </div>
    </div>
  );
}