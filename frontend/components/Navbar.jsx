"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar({
  user,
  onLogout,
  resumesCount = 0,
  onOpenTemplates,
  onNavigate,
}) {
  const pathname = usePathname();
  const [imgError, setImgError] = useState(false);

  const displayName = user?.name || user?.email || "User";
  const userInitial = displayName.trim().charAt(0).toUpperCase() || "U";
  const avatarSrc =
    !imgError
      ? user?.avatar || user?.avatarUrl || user?.photoUrl || ""
      : "";

  useEffect(() => {
    setImgError(false);
  }, [user?.avatar, user?.avatarUrl, user?.photoUrl]);

  const isDashboardActive = pathname === "/dashboard";
  const isTemplatesActive = pathname?.startsWith("/ats-templates");
  const isProfileActive = pathname?.startsWith("/profile");

  const handleClose = () => {
    onNavigate?.();
  };

  return (
    <div className="flex h-full min-h-0 flex-col justify-between p-4 overflow-y-auto">
      <div>
        <div className="flex items-center gap-2.5 px-2 py-2">
          <div className="h-8 w-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-semibold text-xs">
            RB
          </div>
          <div className="min-w-0">
            <Link
              href="/"
              onClick={handleClose}
              className="block text-sm font-semibold text-slate-900 truncate"
            >
              Resume Studio
            </Link>
            <span className="block text-[11px] text-slate-400">
              ATS Workspace
            </span>
          </div>
        </div>

        <nav className="mt-6 space-y-1">
          <Link
            href="/dashboard"
            onClick={handleClose}
            className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-xs transition ${
              isDashboardActive
                ? "bg-slate-900 font-semibold text-white"
                : "font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <span>Resumes</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                isDashboardActive
                  ? "bg-white/15 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {resumesCount}
            </span>
          </Link>

          <Link
            href="/ats-templates"
            onClick={handleClose}
            className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-xs transition ${
              isTemplatesActive
                ? "bg-slate-900 font-semibold text-white"
                : "font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <span>ATS Templates</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                isTemplatesActive
                  ? "bg-white/15 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              New
            </span>
          </Link>

          <Link
            href="/profile"
            onClick={handleClose}
            className={`flex items-center rounded-xl px-3 py-2.5 text-xs transition ${
              isProfileActive
                ? "bg-slate-900 font-semibold text-white"
                : "font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            Profile &amp; Security
          </Link>
        </nav>
      </div>

      <div className="border-t border-slate-200/80 pt-3 mt-6">
        <div className="flex items-center gap-2.5 px-2 py-2">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-8 w-8 shrink-0 rounded-full object-cover border border-slate-200"
            />
          ) : (
            <span className="h-8 w-8 shrink-0 rounded-full bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center">
              {userInitial}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-900">
              {displayName}
            </p>
            {user?.email && (
              <p className="truncate text-[11px] text-slate-400">
                {user.email}
              </p>
            )}
          </div>
        </div>

        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            Logout
          </button>
        )}
      </div>
    </div>
  );
}