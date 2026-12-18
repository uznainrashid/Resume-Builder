"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../context/authContext";
import { apiRequest } from "../../lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAuthenticated, logout } = useAuth();

  const [resumes, setResumes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    if (user?.role === "admin") {
      router.replace("/admin");
    }
  }, [authLoading, isAuthenticated, user?.role, router]);

  useEffect(() => {
    if (!isAuthenticated || user?.role === "admin") return;

    const fetchResumes = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest("/resumes");
        setResumes(data.resumes || []);
      } catch (err) {
        setError(err.message || "Failed to load resumes");
      } finally {
        setLoading(false);
      }
    };

    fetchResumes();
  }, [isAuthenticated, user?.role]);

  // Browser Back / Return par "Creating..." button reset aur latest list sync
  useEffect(() => {
    const handlePageShow = () => {
      setCreating(false);
      if (isAuthenticated && user?.role !== "admin") {
        apiRequest("/resumes")
          .then((data) => setResumes(data.resumes || []))
          .catch(() => {});
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [isAuthenticated, user?.role]);

  const filteredResumes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return resumes;
    return resumes.filter((item) =>
      (item.title || "Untitled Resume").toLowerCase().includes(q)
    );
  }, [resumes, searchQuery]);

  const latestUpdateLabel = useMemo(() => {
    if (!resumes.length) return "—";
    const sorted = [...resumes].sort(
      (a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
    );
    return sorted[0]?.updatedAt
      ? new Date(sorted[0].updatedAt).toLocaleDateString("en-PK", {
          day: "numeric",
          month: "short",
        })
      : "Today";
  }, [resumes]);

  const totalSkillsCount = useMemo(() => {
    return resumes.reduce(
      (sum, r) => sum + (Array.isArray(r.skills) ? r.skills.length : 0),
      0
    );
  }, [resumes]);

  const handleCreateResume = async () => {
    setCreating(true);
    setError("");
    try {
      const data = await apiRequest("/resumes", {
        method: "POST",
        body: {
          title: "Untitled Resume",
          personalInfo: {
            fullName: user?.name || "",
            email: user?.email || "",
            phone: "",
            location: "",
            linkedin: "",
            github: "",
            portfolio: "",
            summary: "",
          },
          education: [],
          experience: [],
          projects: [],
          skills: [],
        },
      });
      const newResume = data.resume ?? data;
      router.push(`/editor/${newResume._id}`);
    } catch (err) {
      setError(err.message || "Failed to create resume");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteResume = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this resume?"
    );
    if (!confirmed) return;

    setError("");
    try {
      await apiRequest(`/resumes/${id}`, { method: "DELETE" });
      setResumes((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message || "Failed to delete resume");
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const userInitial = (user?.name || user?.email || "U")
    .charAt(0)
    .toUpperCase();

  if (authLoading || user?.role === "admin" || (!isAuthenticated && !error)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading your workspace...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              RB
            </div>
            <div>
              <Link href="/" className="text-base font-bold tracking-tight">
                Resume Builder
              </Link>
              <p className="text-xs text-slate-500 hidden sm:block">
                Create, customize, and export job-ready resumes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/profile"
              className="rounded-lg px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
            >
              Profile &amp; Security
            </Link>

            <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-200">
              <span className="h-7 w-7 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center">
                {userInitial}
              </span>
              <span className="text-xs font-medium text-slate-700 max-w-[140px] truncate">
                {user?.name || user?.email}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Hero / Action Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-300 font-medium">
              Workspace Overview
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1">
              Welcome back, {user?.name ? user.name.split(" ")[0] : "Creator"}!
            </h1>
            <p className="text-sm text-slate-300 mt-1.5 max-w-xl">
              Switch between Modern, Classic, and Minimal templates in the live
              editor and export clean PDFs anytime.
            </p>
          </div>

          <button
            onClick={handleCreateResume}
            disabled={creating}
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-white text-slate-900 px-5 py-3 text-sm font-semibold hover:bg-slate-100 disabled:opacity-60 transition shadow-sm"
          >
            <span>{creating ? "Creating..." : "+ New Resume"}</span>
          </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
            <p className="text-xs font-medium text-slate-500">Total Resumes</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {resumes.length}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
            <p className="text-xs font-medium text-slate-500">Last Updated</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {latestUpdateLabel}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
            <p className="text-xs font-medium text-slate-500">
              Added Skills Across Resumes
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {totalSkillsCount}
            </p>
          </div>
        </div>

        {/* Section Header + Search */}
        <div className="mt-8 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">Your Resumes</h2>

          {resumes.length > 0 && (
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resumes by title..."
              className="w-full sm:w-64 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          )}
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Resumes Grid / States */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-40 rounded-2xl bg-white border border-slate-200 p-5 animate-pulse"
              />
            ))}
          </div>
        ) : resumes.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
            <div className="mx-auto h-11 w-11 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold mb-3">
              +
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              No resumes created yet
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Start with a blank resume and fill in your experience, education,
              projects, and skills with instant live preview.
            </p>
            <button
              onClick={handleCreateResume}
              disabled={creating}
              className="mt-5 rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50 transition"
            >
              {creating ? "Creating..." : "Create Your First Resume"}
            </button>
          </div>
        ) : filteredResumes.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
            No resumes match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredResumes.map((resume) => {
              const expCount = Array.isArray(resume.experience)
                ? resume.experience.length
                : 0;
              const projCount = Array.isArray(resume.projects)
                ? resume.projects.length
                : 0;
              const skillCount = Array.isArray(resume.skills)
                ? resume.skills.length
                : 0;
              const isLocked = Boolean(resume.deleteLocked);

              return (
                <div
                  key={resume._id}
                  className="group bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs hover:shadow-md hover:border-slate-300 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                          Resume
                        </span>
                        {isLocked && (
                          <span className="inline-flex items-center rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                            Locked
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">
                        {resume.updatedAt
                          ? new Date(resume.updatedAt).toLocaleDateString(
                              "en-PK",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Recent"}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 mt-3 truncate">
                      {resume.title || "Untitled Resume"}
                    </h3>

                    <p className="text-xs text-slate-500 mt-1 truncate">
                      {resume.personalInfo?.fullName ||
                        user?.name ||
                        "Add your details in editor"}
                    </p>

                    <div className="flex flex-wrap gap-2 mt-4 text-[11px] text-slate-600">
                      <span className="rounded-md bg-slate-50 border border-slate-200 px-2 py-1">
                        {expCount} Exp
                      </span>
                      <span className="rounded-md bg-slate-50 border border-slate-200 px-2 py-1">
                        {projCount} Projects
                      </span>
                      <span className="rounded-md bg-slate-50 border border-slate-200 px-2 py-1">
                        {skillCount} Skills
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2">
                    <Link
                      href={`/editor/${resume._id}`}
                      className="flex-1 text-center rounded-xl bg-slate-900 text-white py-2 text-xs sm:text-sm font-medium hover:bg-slate-800 transition"
                    >
                      Open Editor
                    </Link>
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => handleDeleteResume(resume._id)}
                      title={
                        isLocked
                          ? "Deletion is locked by admin"
                          : "Delete resume"
                      }
                      className="rounded-xl border border-red-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      {isLocked ? "Locked" : "Delete"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}