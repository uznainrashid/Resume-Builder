"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiRequest } from "../../../lib/api";
import { DEFAULT_ACCENT, hydrateResumeDoc, resolveTemplate } from "../../../lib/resumeEditor";
import ResumePreview from "../../../components/ResumePreview";

export default function SharedResumePage() {
  const params = useParams();
  const resumeId = params?.id;

  const [resume, setResume] = useState(null);
  const [template, setTemplate] = useState("classic");
  const [accentColor, setAccentColor] = useState(DEFAULT_ACCENT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  

  useEffect(() => {
    if (!resumeId) return;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest(`/resumes/${resumeId}`);
        const doc = data?.resume ?? data;
        const resolvedTemplate = resolveTemplate(doc?.template);
        const resolvedAccent = doc?.accentColor || DEFAULT_ACCENT;

        setTemplate(resolvedTemplate);
        setAccentColor(resolvedAccent);
        setResume({
          ...hydrateResumeDoc(doc),
          _id: doc?._id || resumeId,
          template: resolvedTemplate,
          accentColor: resolvedAccent,
        });
      } catch (err) {
        setError(err?.message || "Resume not found or private.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [resumeId]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-sm text-slate-600">
        Loading resume...
      </div>
    );
  }

  if (error || !resume) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
        <div className="max-w-md rounded-2xl bg-white p-6 text-center shadow border border-slate-200">
          <h1 className="text-base font-semibold text-slate-900">Unable to load resume</h1>
          <p className="mt-1 text-xs text-slate-500">
            {error || "This link may require login or the resume does not exist."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 print:bg-white print:p-0">
      <div className="mx-auto max-w-4xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm border border-slate-200 print:hidden">
          <div>
            <h1 className="text-sm font-semibold text-slate-900">
              {resume.title || "Resume"}
            </h1>
            <p className="text-xs text-slate-500">
              Template: {template} • Accent: {accentColor}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {copied ? "Copied" : "Copy Link"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Download PDF
            </button>
          </div>
        </div>

        <div className="resume-print-sheet rounded-2xl bg-white p-4 sm:p-8 shadow-sm border border-slate-200 print:shadow-none print:border-0 print:p-0">
          <ResumePreview
            resume={{ ...resume, template, accentColor }}
            template={template}
          />
        </div>
      </div>
    </div>
  );
}