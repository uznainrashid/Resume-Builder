"use client";

import { useEffect, useMemo, useState } from "react";
import ResumePreview from "./ResumePreview";
import { ACCENT_COLORS } from "../lib/resumeEditor";

const buildDummyResume = (templateId, user) => ({
  title: "Daniel Brooks — Senior Full-Stack Engineer",
  template: templateId || "classic",
  accentColor: "#0f172a",
  personalInfo: {
    fullName: "Daniel Brooks",
    roleTitle: "Senior Full-Stack Software Engineer",
    email: "daniel.brooks@example.com",
    phone: "+1 (415) 555-0194",
    location: "Austin, TX (Open to Remote)",
    linkedin: "https://linkedin.com/in/daniel-brooks-dev",
    github: "https://github.com/danielbrooks-dev",
    portfolio: "https://danielbrooks.dev",
    summary:
      "Senior Full-Stack Software Engineer with 5+ years of experience designing scalable web applications, high-throughput REST/GraphQL APIs, and responsive UI systems using Next.js, React, Node.js, and PostgreSQL. Proven track record of reducing latency, improving Core Web Vitals, and mentoring engineering teams to ship reliable cloud software on schedule.",
  },
  experience: [
    {
      company: "Skylight Codeworks",
      position: "Senior Software Engineer",
      location: "Austin, TX",
      startDate: "2025-06",
      current: true,
      description:
        "• Architected SSR/ISR storefronts in Next.js serving 250K+ monthly active users with 99.95% uptime.\n• Led a 4-engineer squad to migrate legacy monolith endpoints to modular Node.js services, cutting p95 API latency by 42%.\n• Established shared TypeScript design-system components, speeding up feature delivery across three product lines.",
    },
    {
      company: "Northstar Cloud Systems",
      position: "Full-Stack Engineer",
      location: "Remote",
      startDate: "2023-08",
      endDate: "2025-05",
      current: false,
      description:
        "• Built multi-tenant analytics dashboards, RBAC authentication flows, and webhook billing integrations using Stripe.\n• Optimized PostgreSQL indexing and Redis caching strategies, lowering database CPU utilization by 38% during peak traffic.\n• Automated CI/CD pipelines with GitHub Actions and Docker, reducing deployment rollbacks by 60%.",
    },
    {
      company: "BluePeak Digital",
      position: "Frontend Developer",
      location: "Chicago, IL",
      startDate: "2022-04",
      endDate: "2023-07",
      current: false,
      description:
        "• Improved Core Web Vitals (LCP down from 3.4s to 1.6s) through code splitting, image optimization, and edge caching.\n• Developed accessible, WCAG AA-compliant React components and interactive data visualizations.\n• Collaborated closely with product designers in Figma to standardize responsive layouts across mobile and desktop.",
    },
    {
      company: "Harborbyte Labs",
      position: "Junior Software Engineer",
      location: "Dallas, TX",
      startDate: "2021-07",
      endDate: "2022-03",
      current: false,
      description:
        "• Maintained Node.js microservices and built internal admin tools for customer onboarding and support.\n• Wrote unit and integration test suites with Jest and Supertest, raising critical path coverage from 48% to 84%.\n• Resolved production API bottlenecks and documented OpenAPI specs for frontend teams.",
    },
  ],
  education: [
    {
      institution: "University of Texas at Austin",
      degree: "BS Computer Science",
      fieldOfStudy: "Computer Science",
      startDate: "2017",
      endDate: "2021",
      grade: "3.72 GPA",
    },
    {
      institution: "Austin Community College",
      degree: "Associate of Science",
      fieldOfStudy: "Software Development",
      startDate: "2015",
      endDate: "2017",
      grade: "Dean's List",
    },
  ],
  projects: [
    {
      name: "Resume Studio",
      techStack: "Next.js, Node.js, MongoDB, Tailwind CSS",
      description:
        "Full-stack resume builder with live multi-template previews, custom accent palettes, autosave, and print-ready PDF export.",
      liveUrl: "https://resume-studio.example.com",
      repoUrl: "https://github.com/danielbrooks-dev/resume-studio",
    },
    {
      name: "PulseBoard Metrics",
      techStack: "React, Express, PostgreSQL, Redis",
      description:
        "Real-time SaaS telemetry dashboard supporting custom alerts, team workspaces, and CSV/PDF reporting.",
      liveUrl: "https://pulseboard.example.com",
      repoUrl: "https://github.com/danielbrooks-dev/pulseboard",
    },
    {
      name: "ShipFast CLI",
      techStack: "TypeScript, Node.js, Docker",
      description:
        "Zero-config deployment CLI tool that validates environment variables, runs smoke tests, and previews staging containers.",
      liveUrl: "",
      repoUrl: "https://github.com/danielbrooks-dev/shipfast-cli",
    },
  ],
  skills: [
    "Next.js",
    "React",
    "TypeScript",
    "JavaScript (ES6+)",
    "Node.js",
    "Express.js",
    "MongoDB",
    "PostgreSQL",
    "Redis",
    "Tailwind CSS",
    "REST & GraphQL APIs",
    "Docker",
    "AWS (EC2, S3, Lambda)",
    "Git & CI/CD",
  ],
  certifications: [
    "AWS Certified Cloud Practitioner (2024)",
    "Meta Front-End Developer Professional Certificate (2023)",
    "MongoDB Certified Developer Associate (2022)",
  ],
  languages: ["English (Native)", "Spanish (Conversational)"],
  hobbies: ["Open Source", "System Design Writing", "Hiking", "Photography"],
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