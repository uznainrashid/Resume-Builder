"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "../context/authContext";

const features = [
  {
    title: "Live Split-Screen Preview",
    description:
      "Update your details on the left and watch your resume format cleanly in real time on the right.",
  },
  {
    title: "One-Click Print / PDF",
    description:
      "Export a crisp, print-ready PDF directly from the editor without messy layouts or watermarks.",
  },
  {
    title: "Secure Account & Alerts",
    description:
      "Protected with HTTP-only JWT cookies and instant Gmail security alerts whenever your password changes.",
  },
];

const templates = [
  {
    name: "Modern",
    tag: "Most Popular",
    description:
      "Clean hierarchy with sharp section dividers and ATS-friendly spacing.",
    accent: "bg-teal-600",
  },
  {
    name: "Classic",
    tag: "Executive",
    description:
      "Timeless single-column structure built for traditional and corporate roles.",
    accent: "bg-slate-800",
  },
  {
    name: "Minimal",
    tag: "Focused",
    description:
      "Generous whitespace and balanced typography that highlights impact first.",
    accent: "bg-emerald-600",
  },
];

export default function Home() {
  const { isAuthenticated, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const primaryHref = !loading && isAuthenticated ? "/dashboard" : "/signup";

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-teal-700 text-white text-sm font-bold flex items-center justify-center shadow-sm">
              RB
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Resume Builder
            </span>
          </Link>

          {/* Tablet / Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-teal-700 transition">
              Features
            </a>
            <a href="#templates" className="hover:text-teal-700 transition">
              Templates
            </a>
          </nav>

          {/* Desktop / Tablet Auth Actions */}
          <nav className="hidden md:flex items-center gap-3">
            {!loading && isAuthenticated ? (
              <Link
                href="/dashboard"
                className="rounded-lg bg-teal-700 text-white px-4 py-2 text-sm font-semibold hover:bg-teal-800 transition shadow-sm"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-slate-700 hover:text-teal-700 px-3 py-2 rounded-lg hover:bg-slate-100 transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="rounded-lg bg-teal-700 text-white px-4 py-2 text-sm font-semibold hover:bg-teal-800 transition shadow-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {menuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              <a
                href="#features"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-2.5 py-2 hover:bg-slate-50"
              >
                Features
              </a>
              <a
                href="#templates"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-2.5 py-2 hover:bg-slate-50"
              >
                Templates
              </a>
            </div>
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              {!loading && isAuthenticated ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg bg-teal-700 text-white px-4 py-2.5 text-center text-sm font-semibold"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg border border-slate-300 text-slate-800 px-4 py-2.5 text-center text-sm font-semibold"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg bg-teal-700 text-white px-4 py-2.5 text-center text-sm font-semibold"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-teal-50/80 via-white to-[#F8FAFC] border-b border-slate-200/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 text-center lg:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-800 mb-5">
                <span className="h-2 w-2 rounded-full bg-teal-600" />
                Fast • Clean • Free MVP
              </span>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Build a job-ready resume in{" "}
                <span className="text-teal-700">minutes.</span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Create, edit, and manage multiple resumes with a live
                split-screen preview, instant PDF printing, and secure cloud
                storage.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                <Link
                  href={primaryHref}
                  className="w-full sm:w-auto rounded-xl bg-teal-700 text-white px-6 py-3.5 text-sm font-semibold hover:bg-teal-800 transition shadow-sm text-center"
                >
                  {!loading && isAuthenticated
                    ? "Open Your Dashboard"
                    : "Create Your Free Resume"}
                </Link>
                <Link
                  href="/login"
                  className="w-full sm:w-auto rounded-xl border border-slate-300 bg-white text-slate-800 px-6 py-3.5 text-sm font-semibold hover:bg-slate-50 transition text-center"
                >
                  Sign In
                </Link>
              </div>
            </div>

            {/* TealHQ-Style Product Preview */}
            <div className="lg:col-span-6">
              <div className="max-w-xl mx-auto rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xl shadow-slate-200/60">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="flex gap-1.5 rounded-lg bg-slate-100 p-1 text-[11px] font-medium">
                    <span className="rounded-md bg-white px-2 py-0.5 text-teal-700 shadow-sm">
                      Modern
                    </span>
                    <span className="px-2 py-0.5 text-slate-500">Classic</span>
                    <span className="px-2 py-0.5 text-slate-500">Minimal</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-5 rounded-xl bg-slate-50 p-3.5 space-y-2.5 border border-slate-100">
                    <div className="h-2.5 w-20 rounded bg-teal-700/80" />
                    <div className="h-8 rounded-lg bg-white border border-slate-200" />
                    <div className="h-8 rounded-lg bg-white border border-slate-200" />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                        Next.js
                      </span>
                      <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                        Node.js
                      </span>
                    </div>
                  </div>

                  <div className="sm:col-span-7 rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Alex Morgan
                        </p>
                        <p className="text-[11px] font-medium text-teal-700">
                          Full-Stack Engineer
                        </p>
                      </div>
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        PDF Ready
                      </span>
                    </div>
                    <div className="mt-3 space-y-2">
                      <div className="h-2 w-24 rounded bg-slate-300" />
                      <div className="h-2 w-full rounded bg-slate-100" />
                      <div className="h-2 w-4/5 rounded bg-slate-100" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section
          id="features"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {features.map((item) => (
              <div
                key={item.title}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-teal-200 transition"
              >
                <div className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700 font-bold">
                  ✓
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Templates Section */}
        <section
          id="templates"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Templates
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Switch layouts in one click
              </h2>
            </div>
            <Link
              href={primaryHref}
              className="text-sm font-semibold text-teal-700 hover:text-teal-800"
            >
              Start editing →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {templates.map((tpl) => (
              <div
                key={tpl.name}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-300 transition"
              >
                <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className={`mb-3 h-2 w-14 rounded-full ${tpl.accent}`} />
                  <div className="space-y-2">
                    <div className="h-2.5 w-2/3 rounded bg-slate-200" />
                    <div className="h-2 w-full rounded bg-slate-100" />
                    <div className="h-2 w-4/5 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    {tpl.name}
                  </h3>
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                    {tpl.tag}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{tpl.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Resume Builder. Built with Next.js,
          Node.js &amp; MongoDB.
        </div>
      </footer>
    </div>
  );
}