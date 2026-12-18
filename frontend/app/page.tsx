"use client";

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

export default function Home() {
  const { isAuthenticated, loading } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold text-gray-900">
            Resume Builder
          </Link>

          <nav className="flex items-center gap-3">
            {!loading && isAuthenticated ? (
              <Link
                href="/dashboard"
                className="rounded-lg bg-black text-white px-4 py-2 text-sm font-medium hover:bg-gray-800"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-gray-600 hover:text-black px-3 py-2"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="rounded-lg bg-black text-white px-4 py-2 text-sm font-medium hover:bg-gray-800"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="max-w-4xl mx-auto px-4 pt-20 pb-16 text-center">
          <span className="inline-block rounded-full bg-gray-200 px-3 py-1 text-xs font-medium text-gray-800 mb-5">
            Fast • Clean • Free MVP
          </span>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900 leading-tight">
            Build a job-ready resume in minutes.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
            Create, edit, and manage multiple resumes with a live split-screen
            preview, instant PDF printing, and secure cloud storage.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={!loading && isAuthenticated ? "/dashboard" : "/signup"}
              className="rounded-lg bg-black text-white px-6 py-3 text-sm font-medium hover:bg-gray-800"
            >
              {!loading && isAuthenticated
                ? "Open Your Dashboard"
                : "Create Your Free Resume"}
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-gray-300 bg-white text-gray-800 px-6 py-3 text-sm font-medium hover:bg-gray-100"
            >
              Sign In
            </Link>
          </div>
        </section>

        {/* Features Grid */}
        <section className="max-w-6xl mx-auto px-4 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.map((item) => (
              <div
                key={item.title}
                className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm"
              >
                <h2 className="text-base font-bold text-gray-900">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Resume Builder. Built with Next.js,
          Node.js &amp; MongoDB.
        </div>
      </footer>
    </div>
  );
}