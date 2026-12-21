"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  RESUME_TEMPLATES,
  createDraftResume,
  getResumeTemplateById,
} from "../lib/resumeTemplate";
import { parseContactLine } from "../lib/draftToResumePayload";

function EditableText({
  value,
  onChange,
  placeholder = "Click to edit...",
  className = "",
  as: Tag = "div",
  multiline = false,
}) {
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => onChange(e.currentTarget.textContent || "")}
      onKeyDown={(e) => {
        if (!multiline && e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      data-placeholder={placeholder}
      className={`outline-none rounded-md px-1 -mx-1 hover:bg-slate-100/80 focus:bg-slate-100 focus:ring-1 focus:ring-slate-400 transition empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 empty:before:italic cursor-text ${className}`}
    >
      {value}
    </Tag>
  );
}

function TemplateThumb({ id }) {
  if (id === "photo-split") {
    return (
      <div className="h-20 rounded-lg border border-slate-200 bg-white p-2 flex flex-col justify-between overflow-hidden">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="h-2 w-14 rounded bg-slate-900" />
            <div className="h-1 w-16 rounded bg-slate-400" />
          </div>
          <div className="h-6 w-6 shrink-0 rounded-full bg-slate-800" />
        </div>
        <div className="grid grid-cols-12 gap-1.5">
          <div className="col-span-7 space-y-1">
            <div className="h-1 w-full rounded bg-slate-300" />
            <div className="h-1 w-4/5 rounded bg-slate-200" />
          </div>
          <div className="col-span-5 space-y-1 border-l border-slate-200 pl-1.5">
            <div className="h-1 w-full rounded bg-slate-300" />
            <div className="h-1 w-2/3 rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (id === "banner-executive") {
    return (
      <div className="h-20 rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col">
        <div className="bg-slate-900 px-2 py-1.5 space-y-1">
          <div className="h-1.5 w-14 rounded bg-white" />
          <div className="h-1 w-20 rounded bg-slate-300" />
        </div>
        <div className="p-2 space-y-1">
          <div className="h-1 w-10 rounded bg-slate-900" />
          <div className="h-1 w-full rounded bg-slate-200" />
          <div className="h-1 w-4/5 rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (id === "sidebar-timeline") {
    return (
      <div className="h-20 rounded-lg border border-slate-200 bg-white overflow-hidden grid grid-cols-12">
        <div className="col-span-4 bg-slate-900 p-1.5 flex flex-col items-center gap-1">
          <div className="h-5 w-5 rounded-full bg-slate-700 border border-slate-400" />
          <div className="h-1 w-full rounded bg-slate-500" />
          <div className="h-1 w-3/4 rounded bg-slate-600" />
        </div>
        <div className="col-span-8 p-2 space-y-1.5">
          <div className="h-1.5 w-14 rounded bg-slate-900" />
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-900" />
            <div className="h-1 flex-1 rounded bg-slate-200" />
          </div>
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-900" />
            <div className="h-1 flex-1 rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (id === "classic") {
    return (
      <div className="h-20 rounded-lg border border-slate-200 bg-white p-2 flex flex-col justify-between">
        <div className="border-b border-slate-900 pb-1 space-y-1">
          <div className="h-1.5 w-16 rounded bg-slate-900" />
          <div className="h-1 w-20 rounded bg-slate-400" />
        </div>
        <div className="space-y-1">
          <div className="h-1 w-full rounded bg-slate-200" />
          <div className="h-1 w-5/6 rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-20 rounded-lg border border-slate-200 bg-white p-2 flex flex-col justify-between">
      <div className="space-y-1">
        <div className="h-1.5 w-14 rounded bg-slate-900" />
        <div className="h-px w-full bg-slate-200" />
      </div>
      <div className="space-y-1">
        <div className="h-1 w-4/5 rounded bg-slate-300" />
        <div className="h-1 w-full rounded bg-slate-200" />
      </div>
    </div>
  );
}

function EditableResumeCanvas({ templateId, draft, updateField, setDraft }) {
  const contactLine = [draft.email, draft.phone, draft.location]
    .filter(Boolean)
    .join(" • ");

  const handleContactChange = (line) => {
    const parsed = parseContactLine(line, draft);
    setDraft((prev) => ({
      ...prev,
      email: parsed.email,
      phone: parsed.phone,
      location: parsed.location,
    }));
  };

  // 1. Photo Split Layout
  if (templateId === "photo-split") {
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-8 space-y-5 text-slate-900">
        <div className="flex items-start justify-between gap-4 border-b border-slate-900 pb-4">
          <div className="min-w-0 flex-1 space-y-1">
            <EditableText
              as="h2"
              value={draft.fullName}
              onChange={(v) => updateField("fullName", v)}
              placeholder="Your Full Name"
              className="text-2xl font-bold tracking-tight"
            />
            <EditableText
              as="p"
              value={draft.roleTitle}
              onChange={(v) => updateField("roleTitle", v)}
              placeholder="Product Manager | Full-Stack Developer"
              className="text-xs sm:text-sm font-semibold text-slate-600"
            />
            <EditableText
              as="p"
              value={contactLine}
              onChange={handleContactChange}
              placeholder="email@gmail.com • +92 300 0000000 • Lahore"
              className="text-[11px] text-slate-500 pt-1"
            />
          </div>
          <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-full bg-slate-900 text-white flex items-center justify-center text-lg font-bold">
            {(draft.fullName || "U").charAt(0).toUpperCase()}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
          <div className="sm:col-span-7 space-y-4">
            <section>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
                Summary
              </h3>
              <EditableText
                as="p"
                multiline
                value={draft.summary}
                onChange={(v) => updateField("summary", v)}
                placeholder="Write a concise professional summary..."
                className="text-xs leading-relaxed text-slate-700"
              />
            </section>

            <section>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
                Experience
              </h3>
              <EditableText
                as="p"
                multiline
                value={draft.experience}
                onChange={(v) => updateField("experience", v)}
                placeholder="Role — Company (2024–Present)"
                className="text-xs leading-relaxed text-slate-700 whitespace-pre-line"
              />
            </section>

            <section>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
                Education
              </h3>
              <EditableText
                as="p"
                multiline
                value={draft.education}
                onChange={(v) => updateField("education", v)}
                placeholder="Degree — University (Year)"
                className="text-xs leading-relaxed text-slate-700"
              />
            </section>
          </div>

          <div className="sm:col-span-5 sm:border-l border-slate-200 sm:pl-4 space-y-4">
            <section>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
                Skills
              </h3>
              <EditableText
                as="p"
                multiline
                value={draft.skills}
                onChange={(v) => updateField("skills", v)}
                placeholder="React, Next.js, Node.js, TypeScript"
                className="text-xs leading-relaxed text-slate-700"
              />
            </section>

            <section>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
                Projects
              </h3>
              <EditableText
                as="p"
                multiline
                value={draft.projects}
                onChange={(v) => updateField("projects", v)}
                placeholder="Project Name — Brief impact"
                className="text-xs leading-relaxed text-slate-700"
              />
            </section>

            <section>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
                Languages
              </h3>
              <EditableText
                as="p"
                multiline
                value={draft.languages}
                onChange={(v) => updateField("languages", v)}
                placeholder="English (Fluent), Urdu (Native)"
                className="text-xs leading-relaxed text-slate-700"
              />
            </section>
          </div>
        </div>
      </div>
    );
  }

  // 2. Executive Banner Layout
  if (templateId === "banner-executive") {
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden text-slate-900">
        <div className="bg-slate-900 text-white px-5 sm:px-8 py-5 space-y-1">
          <EditableText
            as="h2"
            value={draft.fullName}
            onChange={(v) => updateField("fullName", v)}
            placeholder="Your Full Name"
            className="text-2xl font-bold tracking-tight hover:bg-white/10 focus:bg-white/10 focus:ring-white/40"
          />
          <EditableText
            as="p"
            value={draft.roleTitle}
            onChange={(v) => updateField("roleTitle", v)}
            placeholder="VP of Engineering | Cloud & Systems"
            className="text-xs sm:text-sm text-slate-200 hover:bg-white/10 focus:bg-white/10 focus:ring-white/40"
          />
          <EditableText
            as="p"
            value={contactLine}
            onChange={handleContactChange}
            placeholder="email@gmail.com • +92 300 0000000 • Lahore"
            className="text-[11px] text-slate-300 pt-1 hover:bg-white/10 focus:bg-white/10 focus:ring-white/40"
          />
        </div>

        <div className="p-5 sm:p-8 space-y-4">
          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-900 pb-1 mb-2">
              Summary
            </h3>
            <EditableText
              as="p"
              multiline
              value={draft.summary}
              onChange={(v) => updateField("summary", v)}
              className="text-xs leading-relaxed text-slate-700"
            />
          </section>

          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-900 pb-1 mb-2">
              Skills
            </h3>
            <EditableText
              as="p"
              multiline
              value={draft.skills}
              onChange={(v) => updateField("skills", v)}
              className="text-xs leading-relaxed text-slate-700"
            />
          </section>

          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-900 pb-1 mb-2">
              Professional Experience
            </h3>
            <EditableText
              as="p"
              multiline
              value={draft.experience}
              onChange={(v) => updateField("experience", v)}
              className="text-xs leading-relaxed text-slate-700 whitespace-pre-line"
            />
          </section>

          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-900 pb-1 mb-2">
              Education
            </h3>
            <EditableText
              as="p"
              multiline
              value={draft.education}
              onChange={(v) => updateField("education", v)}
              className="text-xs leading-relaxed text-slate-700"
            />
          </section>

          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-900 pb-1 mb-2">
              Certifications
            </h3>
            <EditableText
              as="p"
              multiline
              value={draft.certifications}
              onChange={(v) => updateField("certifications", v)}
              placeholder="Click to add certifications..."
              className="text-xs leading-relaxed text-slate-700"
            />
          </section>
        </div>
      </div>
    );
  }

  // 3. Sidebar Timeline Layout
  if (templateId === "sidebar-timeline") {
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12 text-slate-900">
        <div className="sm:col-span-4 bg-slate-900 text-white p-5 space-y-5">
          <div className="h-20 w-20 mx-auto rounded-full bg-slate-800 border-2 border-slate-500 flex items-center justify-center text-xl font-bold">
            {(draft.fullName || "U").charAt(0).toUpperCase()}
          </div>

          <section>
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-300 border-b border-slate-700 pb-1 mb-2">
              About Me
            </h3>
            <EditableText
              as="p"
              multiline
              value={draft.summary}
              onChange={(v) => updateField("summary", v)}
              className="text-[11px] leading-relaxed text-slate-200 hover:bg-white/10 focus:bg-white/10"
            />
          </section>

          <section>
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-300 border-b border-slate-700 pb-1 mb-2">
              Links &amp; Contact
            </h3>
            <EditableText
              as="p"
              multiline
              value={contactLine}
              onChange={handleContactChange}
              placeholder="email@gmail.com • +92 300 0000000 • Lahore"
              className="text-[11px] leading-relaxed text-slate-200 hover:bg-white/10 focus:bg-white/10"
            />
          </section>

          <section>
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-300 border-b border-slate-700 pb-1 mb-2">
              Hobbies
            </h3>
            <EditableText
              as="p"
              multiline
              value={draft.hobbies}
              onChange={(v) => updateField("hobbies", v)}
              placeholder="Reading, Open Source, Chess"
              className="text-[11px] leading-relaxed text-slate-200 hover:bg-white/10 focus:bg-white/10"
            />
          </section>
        </div>

        <div className="sm:col-span-8 p-5 sm:p-7 space-y-5">
          <div className="border-b border-slate-200 pb-3">
            <EditableText
              as="h2"
              value={draft.fullName}
              onChange={(v) => updateField("fullName", v)}
              placeholder="Your Full Name"
              className="text-2xl font-bold uppercase tracking-tight"
            />
            <EditableText
              as="p"
              value={draft.roleTitle}
              onChange={(v) => updateField("roleTitle", v)}
              placeholder="Target Role"
              className="text-xs font-semibold uppercase tracking-wide text-slate-500 mt-0.5"
            />
          </div>

          <section className="space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
              Work Experience
            </h3>
            <div className="border-l-2 border-slate-900 pl-3.5 py-0.5 relative">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-900 absolute -left-[6px] top-1.5" />
              <EditableText
                as="p"
                multiline
                value={draft.experience}
                onChange={(v) => updateField("experience", v)}
                className="text-xs leading-relaxed text-slate-700 whitespace-pre-line"
              />
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
              Education
            </h3>
            <div className="border-l-2 border-slate-900 pl-3.5 py-0.5 relative">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-900 absolute -left-[6px] top-1.5" />
              <EditableText
                as="p"
                multiline
                value={draft.education}
                onChange={(v) => updateField("education", v)}
                className="text-xs leading-relaxed text-slate-700"
              />
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
              Skills
            </h3>
            <EditableText
              as="p"
              multiline
              value={draft.skills}
              onChange={(v) => updateField("skills", v)}
              className="text-xs leading-relaxed text-slate-700"
            />
          </section>
        </div>
      </div>
    );
  }

  // 4. Classic ATS & 5. Minimal ATS
  const isClassic = templateId === "classic";
  return (
    <div
      className={`bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-8 space-y-5 text-slate-900 ${
        isClassic ? "font-serif" : "font-sans"
      }`}
    >
      <div
        className={`pb-3 ${
          isClassic
            ? "border-b-2 border-slate-900 text-center"
            : "border-b border-slate-200"
        }`}
      >
        <EditableText
          as="h2"
          value={draft.fullName}
          onChange={(v) => updateField("fullName", v)}
          placeholder="Your Full Name"
          className="text-2xl font-bold tracking-tight"
        />
        <EditableText
          as="p"
          value={draft.roleTitle}
          onChange={(v) => updateField("roleTitle", v)}
          placeholder="Target Role"
          className="text-xs sm:text-sm text-slate-600 mt-0.5"
        />
        <EditableText
          as="p"
          value={contactLine}
          onChange={handleContactChange}
          placeholder="email@gmail.com • +92 300 0000000 • Lahore"
          className="text-[11px] text-slate-500 mt-1"
        />
      </div>

      <section>
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
          Summary
        </h3>
        <EditableText
          as="p"
          multiline
          value={draft.summary}
          onChange={(v) => updateField("summary", v)}
          className="text-xs leading-relaxed text-slate-700"
        />
      </section>

      <section>
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
          Experience
        </h3>
        <EditableText
          as="p"
          multiline
          value={draft.experience}
          onChange={(v) => updateField("experience", v)}
          className="text-xs leading-relaxed text-slate-700 whitespace-pre-line"
        />
      </section>

      <section>
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
          Education
        </h3>
        <EditableText
          as="p"
          multiline
          value={draft.education}
          onChange={(v) => updateField("education", v)}
          className="text-xs leading-relaxed text-slate-700"
        />
      </section>

      <section>
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
          Skills
        </h3>
        <EditableText
          as="p"
          multiline
          value={draft.skills}
          onChange={(v) => updateField("skills", v)}
          className="text-xs leading-relaxed text-slate-700"
        />
      </section>
    </div>
  );
}

export default function NewResumeModal({
  open,
  onClose,
  userName = "",
  onCreateResume,
}) {
  const router = useRouter();

  const [selectedTemplate, setSelectedTemplate] = useState("photo-split");
  const [draft, setDraft] = useState(() =>
    createDraftResume("photo-split", userName)
  );
  const [mobileMode, setMobileMode] = useState("pick");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setMobileMode("pick");
    setDraft(createDraftResume(selectedTemplate, userName));
  }, [open, userName]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const activeTemplate = useMemo(
    () => getResumeTemplateById(selectedTemplate),
    [selectedTemplate]
  );

  if (!open) return null;

  const handleSelectTemplate = (templateId) => {
    const tpl = getResumeTemplateById(templateId);
    setSelectedTemplate(templateId);
    setDraft((prev) => ({
      ...prev,
      template: templateId,
      title: `${prev.fullName || userName || "Untitled"} — ${tpl.name}`,
    }));
  };

  const updateField = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const persistDraft = async () => {
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...draft,
        template: selectedTemplate,
        accentColor: "#0f172a",
      };
      if (typeof window !== "undefined") {
        sessionStorage.setItem("pendingResumeDraft", JSON.stringify(payload));
      }
      if (onCreateResume) {
        const created = await onCreateResume(payload);
        return { ok: true, created };
      }
      return { ok: true, created: null };
    } catch (err) {
      setError(err?.message || "Could not save resume draft.");
      return { ok: false, created: null };
    } finally {
      setSaving(false);
    }
  };

  const handleSaveHere = async () => {
    const { ok } = await persistDraft();
    if (ok) {
      onClose?.();
    }
  };

  const handleOpenFullEditor = async () => {
    const { ok, created } = await persistDraft();
    if (!ok) return;
    const doc = created?.resume ?? created;
    const id = doc?._id || doc?.id;
    const target = id
      ? `/editor/${id}`
      : `/editor/new?template=${encodeURIComponent(selectedTemplate)}`;
    onClose?.();
    router.push(target);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-0 md:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Choose a resume template"
    >
      <div className="w-full md:max-w-6xl h-[94dvh] md:h-[90dvh] bg-white rounded-t-3xl md:rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-slate-200 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
              Choose a Template &amp; Click to Edit
            </h2>
            <p className="text-xs text-slate-500">
              {RESUME_TEMPLATES.length} layouts • Direct inline editing inside preview
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex md:hidden rounded-xl bg-slate-100 p-0.5 border border-slate-200">
              <button
                type="button"
                onClick={() => setMobileMode("pick")}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition ${
                  mobileMode === "pick"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600"
                }`}
              >
                Templates
              </button>
              <button
                type="button"
                onClick={() => setMobileMode("edit")}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition ${
                  mobileMode === "edit"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600"
                }`}
              >
                Edit Preview
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="h-9 w-9 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 flex items-center justify-center text-sm font-semibold transition"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Left: 5 Template Cards */}
          <div
            className={`md:col-span-4 overflow-y-auto p-3.5 sm:p-4 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50/70 ${
              mobileMode === "edit" ? "hidden md:block" : "block"
            }`}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-2.5">
              {RESUME_TEMPLATES.map((tpl) => {
                const isSelected = tpl.id === selectedTemplate;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      handleSelectTemplate(tpl.id);
                      setMobileMode("edit");
                    }}
                    className={`text-left rounded-xl border p-2.5 transition bg-white flex flex-col gap-2 ${
                      isSelected
                        ? "border-slate-900 ring-2 ring-slate-900/15"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <TemplateThumb id={tpl.id} />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-slate-900">
                        {tpl.name}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          isSelected
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {isSelected ? "Selected" : tpl.tag}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Full Interactive Editable Resume Preview */}
          <div
            className={`md:col-span-8 overflow-y-auto p-3.5 sm:p-6 bg-slate-100/70 ${
              mobileMode === "pick" ? "hidden md:block" : "block"
            }`}
          >
            {error && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs sm:text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {activeTemplate.name} • Click any text below to edit
              </span>
              <span className="text-[11px] text-slate-400">Black theme</span>
            </div>

            <div className="max-w-2xl mx-auto">
              <EditableResumeCanvas
                templateId={selectedTemplate}
                draft={draft}
                updateField={updateField}
                setDraft={setDraft}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 px-4 sm:px-6 py-3.5 border-t border-slate-200 bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 px-4 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Cancel
          </button>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveHere}
              className="min-h-10 px-4 rounded-xl border border-slate-900 text-slate-900 text-xs sm:text-sm font-semibold hover:bg-slate-50 disabled:opacity-60 transition"
            >
              {saving ? "Saving..." : "Save Draft Here"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleOpenFullEditor}
              className="min-h-10 px-5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 transition"
            >
              {saving ? "Saving..." : "Open Full Editor →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}