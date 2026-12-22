"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../../context/authContext";
import { useResumeEditor } from "../../../hooks/useResumeEditor";
import ResumeEditorToolbar from "../../../components/editor/ResumeEditorToolBar";
import ResumeEditorForm from "../../../components/editor/ResumeEditorForm";
import ResumePreview from "../../../components/ResumePreview";
import ShareResumeModal from "../../../components/shareResumeModal";

export default function ResumeEditorPage({ resumeId, id }) {
  const activeId = resumeId || id;
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryTemplate = searchParams.get("template");
  const { isAuthenticated, loading: authLoading } = useAuth();

  const editor = useResumeEditor({
    activeId,
    isAuthenticated,
    queryTemplate,
  });

  const [shareModalOpen, setShareModalOpen] = useState(false);

  const handleShareGmail = async () => {
    if (editor.saving) return;

    if (editor.isDirty && typeof editor.handleSave === "function") {
      try {
        const saved = await editor.handleSave();
        // Sirf explicit false par rokein; void/undefined return ho to modal khul sake
        if (saved === false) return;
      } catch {
        return;
      }
    }

    setShareModalOpen(true);
  };

  // Unauthenticated users ko login par redirect karta hai
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading || editor.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-sm text-gray-500">
        Loading editor...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 print:bg-white">
      <ResumeEditorToolbar
        title={editor.resume.title}
        template={editor.template}
        onTemplateChange={editor.setTemplate}
        accentColor={editor.accentColor}
        onAccentColorChange={editor.setAccentColor}
        onPrint={() => window.print()}
        onShareGmail={handleShareGmail}
        onSave={editor.handleSave}
        saving={editor.saving}
        error={editor.error}
        successMsg={editor.successMsg}
      />

      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start print:block print:p-0">
        <div className="print:hidden">
          <ResumeEditorForm editor={editor} />
        </div>

        <div className="lg:sticky lg:top-20 min-w-0 resume-print-sheet">
          <ResumePreview
            resume={editor.previewResume}
            template={editor.template}
            accentColor={editor.accentColor}
          />
        </div>
      </div>

      <ShareResumeModal
        key={
          shareModalOpen
            ? `${editor.previewResume?._id || editor.previewResume?.id || "draft"}-${editor.template || ""}-${editor.accentColor || ""}`
            : "share-closed"
        }
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        resume={
          shareModalOpen
            ? {
                ...editor.previewResume,
                template: editor.template || editor.previewResume?.template,
                accentColor:
                  editor.accentColor || editor.previewResume?.accentColor,
              }
            : null
        }
        onExportPdf={() => {
          setShareModalOpen(false);
          setTimeout(() => window.print(), 120);
        }}
      />
    </div>
  );
}