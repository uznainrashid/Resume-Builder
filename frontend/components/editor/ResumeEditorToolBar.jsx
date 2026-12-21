"use client";

import Link from "next/link";
import { RESUME_TEMPLATES } from "../../lib/resumeTemplate";
import { ACCENT_COLORS } from "../../lib/resumeEditor";

export default function ResumeEditorToolbar({
  title,
  template,
  onTemplateChange,
  accentColor,
  onAccentColorChange,
  onPrint,
  onSave,
  saving,
  error,
  onShareGmail,
  successMsg,
}) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10 print:hidden">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard"
            className="text-sm text-gray-600 hover:text-black shrink-0"
          >
            ← Dashboard
          </Link>
          <span className="text-gray-300">|</span>
          <span className="text-sm font-semibold text-gray-900 truncate max-w-xs">
            {title || "Untitled Resume"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {successMsg && (
            <span className="text-xs font-medium text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-md">
              {successMsg}
            </span>
          )}
          {error && (
            <span className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-md">
              {error}
            </span>
          )}

          <select
            aria-label="Resume template"
            value={template}
            onChange={(e) => onTemplateChange(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
          >
            {RESUME_TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))}
          </select>

          <div
            className="flex items-center gap-1.5 px-1"
            role="group"
            aria-label="Accent colors"
          >
            {ACCENT_COLORS.map((color) => {
              const isActive =
                String(accentColor || "").toLowerCase() ===
                color.value.toLowerCase();
              return (
                <button
                  key={color.value}
                  type="button"
                  title={color.name}
                  aria-label={color.name}
                  aria-pressed={isActive}
                  onClick={() => onAccentColorChange?.(color.value)}
                  style={{ backgroundColor: color.value }}
                  className={`h-5 w-5 rounded-full transition ${
                    isActive
                      ? "ring-2 ring-offset-2 ring-black scale-110"
                      : "border border-gray-300 opacity-85 hover:opacity-100"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={onPrint}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Print / PDF
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="rounded-lg bg-black text-white px-4 py-1.5 text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
          <button
    type="button"
    onClick={onShareGmail}
    disabled={saving}
    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
  >
    Gmail
  </button>
        </div>
      </div>
    </header>
  );
}