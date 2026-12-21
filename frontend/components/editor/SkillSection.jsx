"use client";

export default function SkillsSection({
  skills = [],
  skillInput,
  onSkillInputChange,
  onAddSkill,
  onRemoveSkill,
}) {
  return (
    <section className="space-y-3 border-t pt-4">
      <h2 className="text-sm font-bold text-gray-900">Skills</h2>
      <form onSubmit={onAddSkill} className="flex gap-2">
        <input
          type="text"
          placeholder="Add a skill (e.g. Next.js)"
          value={skillInput}
          onChange={(e) => onSkillInputChange(e.target.value)}
          className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-gray-900 text-white px-3 py-1.5 text-sm font-medium"
        >
          Add
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-800 text-xs px-2.5 py-1 rounded-full"
          >
            {skill}
            <button
              type="button"
              onClick={() => onRemoveSkill(skill)}
              className="text-gray-500 hover:text-red-600"
              aria-label={`Remove ${skill}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </section>
  );
}