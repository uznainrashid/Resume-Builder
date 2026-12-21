"use client";

import { EMPTY_PROJECT } from "../../lib/resumeEditor";

export default function ProjectsSection({
  items = [],
  fieldErrors,
  onAdd,
  onUpdate,
  onRemove,
}) {
  return (
    <section className="space-y-3 border-t pt-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-gray-900">Projects</h2>
        <button
          type="button"
          onClick={() => onAdd("projects", EMPTY_PROJECT)}
          className="text-xs font-medium text-black underline"
        >
          + Add Project
        </button>
      </div>

      {items.map((proj, idx) => (
        <div
          key={idx}
          className="p-3 border border-gray-200 rounded-lg space-y-2 bg-gray-50"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <input
                type="text"
                placeholder="Project Name *"
                value={proj.name || ""}
                onChange={(e) => onUpdate("projects", idx, "name", e.target.value)}
                className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
                  fieldErrors[`projects.${idx}.name`]
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {fieldErrors[`projects.${idx}.name`] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors[`projects.${idx}.name`]}
                </p>
              )}
            </div>

            <input
              type="text"
              placeholder="Tech Stack (e.g. Next.js, MongoDB)"
              value={proj.techStack || ""}
              onChange={(e) => onUpdate("projects", idx, "techStack", e.target.value)}
              className="rounded border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
            />
          </div>

          <textarea
            rows={2}
            placeholder="Project description..."
            value={proj.description || ""}
            onChange={(e) => onUpdate("projects", idx, "description", e.target.value)}
            className="w-full rounded border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
          />

          <div className="text-right">
            <button
              type="button"
              onClick={() => onRemove("projects", idx)}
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