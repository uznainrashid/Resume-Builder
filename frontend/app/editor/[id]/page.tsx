import { Suspense } from "react";
import ResumeEditorClient from "./ResumeEditorClient";

export default async function EditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<div className="p-6 text-sm">Loading editor...</div>}>
      <ResumeEditorClient resumeId={id} />
    </Suspense>
  );
}