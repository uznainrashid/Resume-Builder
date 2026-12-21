"use client";

import { EMPTY_EDUCATION, toDateInputValue } from "../../lib/resumeEditor";

export default function EducationSection({
  items = [],
  fieldErrors,
  onAdd,
  onUpdate,
  onRemove,
}) {
  return (
    <section className="space-y-3 border-t pt-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-gray-900">Education</h2>
        <button
          type="button"
          onClick={() => onAdd("education", EMPTY_EDUCATION)}
          className="text-xs font-medium text-black underline"
        >
          + Add Education
        </button>
      </div>

      {items.map((edu, idx) => (
        <div
          key={idx}
          className="p-3 border border-gray-200 rounded-lg space-y-2 bg-gray-50"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <input
                type="text"
                placeholder="Degree (e.g. BS Computer Science) *"
                value={edu.degree || ""}
                onChange={(e) => onUpdate("education", idx, "degree", e.target.value)}
                className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
                  fieldErrors[`education.${idx}.degree`]
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {fieldErrors[`education.${idx}.degree`] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors[`education.${idx}.degree`]}
                </p>
              )}
            </div>

            <div>
              <input
                type="text"
                placeholder="Institution *"
                value={edu.institution || ""}
                onChange={(e) => onUpdate("education", idx, "institution", e.target.value)}
                className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
                  fieldErrors[`education.${idx}.institution`]
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {fieldErrors[`education.${idx}.institution`] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors[`education.${idx}.institution`]}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] text-gray-500 mb-0.5">
                Start Date
              </label>
              <input
                type="date"
                value={toDateInputValue(edu.startDate)}
                onChange={(e) => onUpdate("education", idx, "startDate", e.target.value)}
                className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
                  fieldErrors[`education.${idx}.startDate`]
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {fieldErrors[`education.${idx}.startDate`] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors[`education.${idx}.startDate`]}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] text-gray-500 mb-0.5">
                End Date
              </label>
              <input
                type="date"
                value={toDateInputValue(edu.endDate)}
                onChange={(e) => onUpdate("education", idx, "endDate", e.target.value)}
                className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
                  fieldErrors[`education.${idx}.endDate`]
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {fieldErrors[`education.${idx}.endDate`] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors[`education.${idx}.endDate`]}
                </p>
              )}
            </div>

            <input
              type="text"
              placeholder="Grade / CGPA"
              value={edu.grade || ""}
              onChange={(e) => onUpdate("education", idx, "grade", e.target.value)}
              className="rounded border border-gray-300 bg-white px-2.5 py-1.5 text-sm sm:col-span-2"
            />
          </div>

          <div className="text-right">
            <button
              type="button"
              onClick={() => onRemove("education", idx)}
              className="text-xs text-red-600 hover:underline"
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}