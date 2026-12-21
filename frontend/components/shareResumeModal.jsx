"use client";

import { useEffect, useState } from "react";
import { openGmailCompose } from "../lib/shareResume";

export default function ShareResumeModal({
  open,
  onClose,
  resume,
  onExportPdf,
}) {
  const [recipientEmail, setRecipientEmail] = useState("");
  const [error, setError] = useState("");
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (open) {
      setError("");
      setOpening(false);
    }
  }, [open]);

  if (!open || !resume) return null;

  const title = resume.title || "Resume";
  const template = resume.template || "classic";

  const handleOpenGmail = (e) => {
    e.preventDefault();
    const trimmed = recipientEmail.trim();

    if (!trimmed) {
      setError("Please enter a Gmail address.");
      return;
    }

    setError("");
    setOpening(true);

    try {
      // 1. User ke Gmail mein compose window kholna
      openGmailCompose({
        to: trimmed,
        resumeTitle: title,
        template,
      });

      // 2. Modal close karke PDF print/save dialog trigger karna
      onClose?.();

      setTimeout(() => {
        if (typeof onExportPdf === "function") {
          onExportPdf();
        } else {
          window.print();
        }
      }, 150);
    } catch (err) {
      setError(err?.message || "Could not open Gmail.");
      setOpening(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Share Resume via Gmail
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Gmail compose khulega aur PDF print/save dialog trigger hoga taake aap attach kar sakein.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleOpenGmail} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Recipient Gmail
            </label>
            <input
              type="email"
              required
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="hr@company.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={opening}
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {opening ? "Opening..." : "Open in Gmail"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}