"use client";

import { EMPTY_EXPERIENCE, toDateInputValue } from "../../lib/resumeEditor";

export default function ExperienceSection({
  items = [],
  fieldErrors,
  onAdd,
  onUpdate,
  onRemove,
}) {
  return (
    <section className="space-y-3 border-t pt-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-gray-900">Experience</h2>
        <button
          type="button"
          onClick={() => onAdd("experience", EMPTY_EXPERIENCE)}
          className="text-xs font-medium text-black underline"
        >
          + Add Experience
        </button>
      </div>

      {items.map((exp, idx) => (
        <div
          key={idx}
          className="p-3 border border-gray-200 rounded-lg space-y-2 bg-gray-50"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <input
                type="text"
                placeholder="Position / Role *"
                value={exp.position || ""}
                onChange={(e) => onUpdate("experience", idx, "position", e.target.value)}
                className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
                  fieldErrors[`experience.${idx}.position`]
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {fieldErrors[`experience.${idx}.position`] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors[`experience.${idx}.position`]}
                </p>
              )}
            </div>

            <div>
              <input
                type="text"
                placeholder="Company *"
                value={exp.company || ""}
                onChange={(e) => onUpdate("experience", idx, "company", e.target.value)}
                className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
                  fieldErrors[`experience.${idx}.company`]
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {fieldErrors[`experience.${idx}.company`] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors[`experience.${idx}.company`]}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] text-gray-500 mb-0.5">
                Start Date
              </label>
              <input
                type="date"
                value={toDateInputValue(exp.startDate)}
                onChange={(e) => onUpdate("experience", idx, "startDate", e.target.value)}
                className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
                  fieldErrors[`experience.${idx}.startDate`]
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {fieldErrors[`experience.${idx}.startDate`] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors[`experience.${idx}.startDate`]}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] text-gray-500 mb-0.5">
                End Date
              </label>
              <input
                type="date"
                disabled={Boolean(exp.current)}
                value={exp.current ? "" : toDateInputValue(exp.endDate)}
                onChange={(e) => onUpdate("experience", idx, "endDate", e.target.value)}
                className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm disabled:bg-gray-100 ${
                  fieldErrors[`experience.${idx}.endDate`]
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {fieldErrors[`experience.${idx}.endDate`] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors[`experience.${idx}.endDate`]}
                </p>
              )}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-gray-700">
            <input
              type="checkbox"
              checked={Boolean(exp.current)}
              onChange={(e) => {
                const checked = e.target.checked;
                onUpdate("experience", idx, "current", checked);
                if (checked) {
                  onUpdate("experience", idx, "endDate", "Present");
                }
              }}
            />
            Currently working here
          </label>

          <textarea
            rows={2}
            placeholder="Key responsibilities & achievements..."
            value={exp.description || ""}
            onChange={(e) => onUpdate("experience", idx, "description", e.target.value)}
            className="w-full rounded border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
          />

          <div className="text-right">
            <button
              type="button"
              onClick={() => onRemove("experience", idx)}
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