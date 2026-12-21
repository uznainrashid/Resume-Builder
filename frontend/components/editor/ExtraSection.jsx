"use client";

import TagListSection from "./TagListSection";

export default function ExtrasSection({
  languages = [],
  certifications = [],
  hobbies = [],
  onAddTag,
  onRemoveTag,
}) {
  return (
    <section className="space-y-4 border-t pt-4">
      <TagListSection
        title="Languages"
        placeholder="e.g. English (Fluent), Urdu (Native)"
        items={languages}
        onAdd={(val) => onAddTag("languages", val)}
        onRemove={(val) => onRemoveTag("languages", val)}
        emptyHint="Add spoken or written languages."
      />

      <TagListSection
        title="Certifications"
        placeholder="e.g. AWS Cloud Practitioner"
        items={certifications}
        onAdd={(val) => onAddTag("certifications", val)}
        onRemove={(val) => onRemoveTag("certifications", val)}
        emptyHint="Add courses, credentials, or awards."
      />

      <TagListSection
        title="Hobbies"
        placeholder="e.g. Open Source, Cycling"
        items={hobbies}
        onAdd={(val) => onAddTag("hobbies", val)}
        onRemove={(val) => onRemoveTag("hobbies", val)}
        emptyHint="Optional interests for visual templates."
      />
    </section>
  );
}