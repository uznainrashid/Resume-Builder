import ResumeEditorClient from "./ResumeEditorClient";

export default async function ResumeEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ResumeEditorClient id={id} />;
}