"use client";

import { useEffect, useState } from "react";
import { ACCENT_COLORS } from "../lib/resumeEditor";
import ResumePreview from "./ResumePreview";

// Selected template ke mutabik initial dummy resume draft banata hai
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

// Inline contentEditable helper: plain-text paste aur blur par state sync karta hai
function InlineEditable({
  value = "",
  onChange,
  placeholder = "",
  as: Tag = "span",
  multiline = false,
  className = "",
  style,
}) {
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      style={style}
      onBlur={(e) => {
        const next = multiline
          ? e.currentTarget.innerText
          : e.currentTarget.textContent || "";
        onChange?.(next.trim());
      }}
      onPaste={(e) => {
        e.preventDefault();
        const text = e.clipboardData.getData("text/plain");
        document.execCommand("insertText", false, text);
      }}
      onKeyDown={(e) => {
        if (!multiline && e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      className={[
        "outline-none rounded px-0.5 -mx-0.5 transition cursor-text",
        "hover:bg-amber-50/80 focus:bg-amber-50 focus:ring-1 focus:ring-slate-300",
        "empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400",
        className,
      ].join(" ")}
    >
      {value}
    </Tag>
  );
}

export default function TemplatePreviewDrawer({
  template,
  user,
  onClose,
  onCreateFromTemplate,
}) {
  const [draft, setDraft] = useState(() => buildDummyResume(template?.id, user));
  const [editMode, setEditMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!template) return;
    setDraft(buildDummyResume(template.id, user));
    setEditMode(false);
    setSubmitting(false);
    setError("");
  }, [template?.id, user]);

  if (!template) return null;

  const info = draft.personalInfo || {};
  const accent = draft.accentColor || "#0f172a";

  const setInfo = (field, value) =>
    setDraft((prev) => ({
      ...prev,
      personalInfo: { ...(prev.personalInfo || {}), [field]: value },
    }));

  const setExp = (idx, field, value) =>
    setDraft((prev) => ({
      ...prev,
      experience: (prev.experience || []).map((item, i) =>
        i === idx ? { ...item, [field]: value } : item
      ),
    }));

  const setEdu = (idx, field, value) =>
    setDraft((prev) => ({
      ...prev,
      education: (prev.education || []).map((item, i) =>
        i === idx ? { ...item, [field]: value } : item
      ),
    }));

  const setProject = (idx, field, value) =>
    setDraft((prev) => ({
      ...prev,
      projects: (prev.projects || []).map((item, i) =>
        i === idx ? { ...item, [field]: value } : item
      ),
    }));

  const handleSave = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      await onCreateFromTemplate({
        ...draft,
        template: template.id,
      });
      onClose?.();
    } catch (err) {
      setError(err?.message || "Failed to save resume");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 sm:p-6 backdrop-blur-[2px]">
      <div className="relative flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-slate-100 shadow-2xl border border-slate-200">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 border-b border-slate-200">
          <div className="flex items-center gap-3 min-w-0">
            <span className="shrink-0 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white">
              {template.name}
            </span>
            <InlineEditable
              value={draft.title}
              onChange={(val) => setDraft((prev) => ({ ...prev, title: val }))}
              placeholder="Resume Title"
              className="text-sm font-semibold text-slate-900 truncate"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              {ACCENT_COLORS.map((c) => {
                const active =
                  accent.toLowerCase() === c.value.toLowerCase();
                return (
                  <button
                    key={c.value}
                    type="button"
                    title={c.name}
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, accentColor: c.value }))
                    }
                    style={{ backgroundColor: c.value }}
                    className={`h-5 w-5 rounded-full transition ${
                      active
                        ? "ring-2 ring-offset-1 ring-slate-900 scale-110"
                        : "border border-slate-300 opacity-85 hover:opacity-100"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setEditMode((prev) => !prev)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                editMode
                  ? "border-amber-300 bg-amber-50 text-amber-900"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {editMode ? "Preview Layout" : "Edit Inline"}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSave}
              className="rounded-xl bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Save & Open Editor"}
            </button>
          </div>
        </div>

        {error && (
          <div className="mx-4 mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="mx-auto max-w-4xl">
            {!editMode ? (
              <ResumePreview
                key={`${template.id}-${accent}`}
                resume={draft}
                template={template.id}
                accentColor={accent}
              />
            ) : (
              <div className="rounded-xl bg-white p-6 sm:p-10 shadow-sm border border-slate-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Main Column */}
                  <div className="md:col-span-2 space-y-6">
                    <header>
                      <InlineEditable
                        as="h1"
                        value={info.fullName || ""}
                        onChange={(v) => setInfo("fullName", v)}
                        placeholder="Full Name"
                        className="text-2xl font-bold text-slate-900 block"
                      />
                      <InlineEditable
                        value={info.roleTitle || ""}
                        onChange={(v) => setInfo("roleTitle", v)}
                        placeholder="Role Title"
                        className="text-sm text-slate-600 block mt-0.5"
                      />
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
                        <InlineEditable value={info.email || ""} onChange={(v) => setInfo("email", v)} placeholder="email" />
                        <InlineEditable value={info.phone || ""} onChange={(v) => setInfo("phone", v)} placeholder="phone" />
                        <InlineEditable value={info.location || ""} onChange={(v) => setInfo("location", v)} placeholder="location" />
                      </div>
                    </header>

                    <section>
                      <h2
                        className="text-xs font-bold uppercase tracking-wider pb-1 border-b"
                        style={{ color: accent, borderColor: accent }}
                      >
                        Summary
                      </h2>
                      <InlineEditable
                        as="p"
                        multiline
                        value={info.summary || ""}
                        onChange={(v) => setInfo("summary", v)}
                        placeholder="Write summary..."
                        className="mt-2 text-xs leading-relaxed text-slate-700 block whitespace-pre-line"
                      />
                    </section>

                    <section>
                      <h2
                        className="text-xs font-bold uppercase tracking-wider pb-1 border-b"
                        style={{ color: accent, borderColor: accent }}
                      >
                        Experience
                      </h2>
                      <div className="mt-3 space-y-4">
                        {(draft.experience || []).map((exp, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex flex-wrap justify-between gap-2 text-xs font-semibold text-slate-900">
                              <InlineEditable
                                value={exp.position || ""}
                                onChange={(v) => setExp(idx, "position", v)}
                                placeholder="Position"
                              />
                              <InlineEditable
                                value={exp.company || ""}
                                onChange={(v) => setExp(idx, "company", v)}
                                placeholder="Company"
                              />
                            </div>
                            <InlineEditable
                              as="p"
                              multiline
                              value={exp.description || ""}
                              onChange={(v) => setExp(idx, "description", v)}
                              placeholder="Responsibilities..."
                              className="text-xs leading-relaxed text-slate-700 block whitespace-pre-line"
                            />
                          </div>
                        ))}
                      </div>
                    </section>

                    <section>
                      <h2
                        className="text-xs font-bold uppercase tracking-wider pb-1 border-b"
                        style={{ color: accent, borderColor: accent }}
                      >
                        Education
                      </h2>
                      <div className="mt-3 space-y-3">
                        {(draft.education || []).map((edu, idx) => (
                          <div key={idx} className="text-xs">
                            <div className="flex flex-wrap justify-between gap-2 font-semibold text-slate-900">
                              <InlineEditable
                                value={edu.degree || ""}
                                onChange={(v) => setEdu(idx, "degree", v)}
                                placeholder="Degree"
                              />
                              <InlineEditable
                                value={edu.institution || ""}
                                onChange={(v) => setEdu(idx, "institution", v)}
                                placeholder="Institution"
                              />
                            </div>
                            <div className="text-slate-500 mt-0.5 flex gap-2">
                              <InlineEditable
                                value={edu.startDate || ""}
                                onChange={(v) => setEdu(idx, "startDate", v)}
                                placeholder="Start"
                              />
                              <span>–</span>
                              <InlineEditable
                                value={edu.endDate || ""}
                                onChange={(v) => setEdu(idx, "endDate", v)}
                                placeholder="End"
                              />
                              {edu.grade && (
                                <>
                                  <span>•</span>
                                  <InlineEditable
                                    value={edu.grade}
                                    onChange={(v) => setEdu(idx, "grade", v)}
                                    placeholder="Grade"
                                  />
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section>
                      <h2
                        className="text-xs font-bold uppercase tracking-wider pb-1 border-b"
                        style={{ color: accent, borderColor: accent }}
                      >
                        Projects
                      </h2>
                      <div className="mt-3 space-y-3">
                        {(draft.projects || []).map((proj, idx) => (
                          <div key={idx} className="text-xs space-y-0.5">
                            <div className="flex flex-wrap justify-between gap-2 font-semibold text-slate-900">
                              <InlineEditable
                                value={proj.name || ""}
                                onChange={(v) => setProject(idx, "name", v)}
                                placeholder="Project Name"
                              />
                              <InlineEditable
                                value={proj.techStack || ""}
                                onChange={(v) => setProject(idx, "techStack", v)}
                                placeholder="Tech Stack"
                                className="font-normal text-slate-500"
                              />
                            </div>
                            <InlineEditable
                              as="p"
                              multiline
                              value={proj.description || ""}
                              onChange={(v) => setProject(idx, "description", v)}
                              placeholder="Project description..."
                              className="text-slate-700 block whitespace-pre-line"
                            />
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>

                  {/* Right Sidebar */}
                  <aside className="space-y-6 md:border-l md:border-slate-200 md:pl-6">
                    <div className="flex justify-end">
                      {info.photoUrl ? (
                        <img
                          src={info.photoUrl}
                          alt={info.fullName || "Avatar"}
                          className="h-20 w-20 rounded-full object-cover border border-slate-200"
                        />
                      ) : (
                        <div
                          className="h-20 w-20 rounded-full text-white flex items-center justify-center text-2xl font-semibold"
                          style={{ backgroundColor: accent }}
                        >
                          {(info.fullName || "D")[0]?.toUpperCase()}
                        </div>
                      )}
                    </div>

                    <section>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                        Certifications
                      </h3>
                      <InlineEditable
                        as="p"
                        multiline
                        value={(draft.certifications || []).join("\n")}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            certifications: v
                              .split("\n")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }))
                        }
                        placeholder="One certification per line"
                        className="mt-2 text-xs leading-relaxed text-slate-700 block whitespace-pre-line"
                      />
                    </section>

                    <section>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                        Skills
                      </h3>
                      <InlineEditable
                        as="p"
                        multiline
                        value={(draft.skills || []).join(", ")}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            skills: v
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }))
                        }
                        placeholder="Next.js, React, Node.js"
                        className="mt-2 text-xs leading-relaxed text-slate-700 block"
                      />
                    </section>

                    <section>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                        Hobbies
                      </h3>
                      <InlineEditable
                        as="p"
                        multiline
                        value={(draft.hobbies || []).join(", ")}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            hobbies: v
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }))
                        }
                        placeholder="Open Source, Hiking"
                        className="mt-2 text-xs leading-relaxed text-slate-700 block"
                      />
                    </section>

                    <section>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                        Languages
                      </h3>
                      <InlineEditable
                        as="p"
                        multiline
                        value={(draft.languages || []).join(", ")}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            languages: v
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }))
                        }
                        placeholder="English, Urdu"
                        className="mt-2 text-xs leading-relaxed text-slate-700 block"
                      />
                    </section>
                  </aside>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}