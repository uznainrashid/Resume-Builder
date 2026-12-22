"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/authContext";
import { apiRequest } from "../../lib/api";
import { RESUME_TEMPLATES } from "../../lib/resumeTemplate";
import Navbar from "../../components/Navbar";
import ResumeThumbnail from "../../components/ResumeThumbnail";
import TemplatePreviewDrawer from "../../components/TemplatePreviewDraw";

const buildSampleResume = (templateId, user) => ({
  title: templateId,
  template: templateId,
  accentColor: "#0f172a",
  personalInfo: {
    fullName: user?.name || "Uznain Rashid",
    roleTitle: "Full-Stack Software Engineer",
    email: user?.email || "uznain@example.com",
    phone: "03001234567",
    location: "Lahore, Pakistan",
    summary:
      "ATS-ready resume template with clean typography, scannable sections, and live accent color support.",
  },
  experience: [
    {
      company: "Skylight Codeworks",
      position: "Software Engineer",
      location: "Lahore",
      startDate: "2026-01",
      current: true,
      description:
        "Built SSR/ISR storefronts, REST APIs, and reusable UI components.",
    },
  ],
  education: [
    {
      institution: "University of Central Punjab",
      degree: "BS Computer Science",
      startDate: "2021",
      endDate: "2025",
      grade: "3.21 CGPA",
    },
  ],
  projects: [
    {
      name: "Resume Studio",
      techStack: "Next.js, Node.js, MongoDB",
      description: "Multi-template resume builder with live preview.",
    },
  ],
  skills: ["Next.js", "React", "Node.js", "MongoDB", "PostgreSQL"],
  certifications: ["AWS Cloud Practitioner (Sample)"],
  languages: ["English", "Urdu"],
  hobbies: ["Open Source"],
});

export default function AtsTemplatesPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAuthenticated, logout } = useAuth();

  const [resumesCount, setResumesCount] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.replace("/login");
    } else if (isAdmin) {
      router.replace("/admin");
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  useEffect(() => {
    if (!isAuthenticated || isAdmin) return;
    let active = true;
    apiRequest("/resumes")
      .then((data) => {
        if (!active) return;
        setResumesCount(Array.isArray(data?.resumes) ? data.resumes.length : 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdmin]);

  const templates = useMemo(() => {
    const list = Array.isArray(RESUME_TEMPLATES) ? RESUME_TEMPLATES : [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (tpl) =>
        (tpl.name || "").toLowerCase().includes(q) ||
        (tpl.description || "").toLowerCase().includes(q) ||
        (tpl.id || "").toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleLogout = useCallback(async () => {
    await logout();
    router.push("/login");
  }, [logout, router]);

  const handleCreateFromTemplate = useCallback(
    async (payload) => {
      setError("");
      try {
        const res = await apiRequest("/resumes", {
          method: "POST",
          body: payload,
        });
        const created = res?.resume ?? res;
        setSelectedTemplate(null);
        if (created?._id) {
          router.push(`/editor/${created._id}`);
        } else {
          router.push("/dashboard");
        }
        return created;
      } catch (err) {
        const msg = err?.message || "Failed to create resume from template.";
        setError(msg);
        throw err;
      }
    },
    [router]
  );

  if (authLoading || isAdmin || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f5f7] text-sm text-slate-500">
        Loading templates...
      </div>
    );
  }

  const sidebarContent = (
    <Navbar
      user={user}
      onLogout={handleLogout}
      resumesCount={resumesCount}
      onNavigate={() => setMobileNavOpen(false)}
    />
  );

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-slate-900 flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen bg-white border-r border-slate-200/80">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="w-64 h-full bg-white border-r border-slate-200 shadow-xl">
            {sidebarContent}
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
            className="flex-1 bg-slate-950/30"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                Menu
              </button>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-semibold tracking-tight truncate">
                  ATS Templates
                </h1>
              </div>
              <span className="hidden sm:inline-block text-xs text-slate-400">
                {templates.length} layouts with dummy data
              </span>
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates..."
              className="w-44 sm:w-64 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-slate-900 transition"
            />
          </div>
        </header>

        <main className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-7">
          {error && (
            <div className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {templates.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
              No templates match &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {templates.map((tpl) => {
                const sampleResume = buildSampleResume(tpl.id, user);

                return (
                  <article
                    key={tpl.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedTemplate(tpl)}
                      className="relative block bg-slate-100/80 p-3.5 border-b border-slate-100 text-left"
                    >
                      <div className="overflow-hidden rounded-xl ring-1 ring-slate-900/5">
                        <ResumeThumbnail
                          resume={sampleResume}
                          template={tpl.id}
                        />
                      </div>
                    </button>

                    <div className="px-4 py-3 flex items-center justify-between gap-3 bg-white">
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold text-slate-900">
                          {tpl.name}
                        </h2>
                        <p className="truncate text-[11px] text-slate-400">
                          {tpl.description || "ATS-friendly layout"}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedTemplate(tpl)}
                        className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
                      >
                        Preview
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </div>

      <TemplatePreviewDrawer
        key={selectedTemplate?.id || "closed"}
        template={selectedTemplate}
        user={user}
        onClose={() => setSelectedTemplate(null)}
        onCreateFromTemplate={handleCreateFromTemplate}
      />
    </div>
  );
}