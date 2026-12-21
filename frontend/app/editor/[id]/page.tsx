import { Suspense } from "react";
import ResumeEditorClient from "./ResumeEditorClient";

export default async function EditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading editor...
        </div>
      }
    >
      <ResumeEditorClient resumeId={id} />
    </Suspense>
  );
}