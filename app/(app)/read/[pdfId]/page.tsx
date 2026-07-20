import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentReader } from "@/lib/current-reader";
import { ReaderView } from "@/components/reader/ReaderView";

export default async function ReadPage({ params }: { params: { pdfId: string } }) {
  const supabase = createServiceClient();
  const reader = await getCurrentReader();

  const { data: pdf } = await supabase
    .from("pdfs")
    .select("*")
    .eq("id", params.pdfId)
    .eq("published", true)
    .maybeSingle();

  if (!pdf) notFound();

  // Short-lived signed URL — never expose a permanent public link to the file.
  const { data: signed } = await supabase.storage
    .from("pdfs")
    .createSignedUrl(pdf.storage_path, 60 * 30);

  const { data: progress } = await supabase
    .from("reading_progress")
    .select("current_page")
    .eq("reader_id", reader!.id)
    .eq("pdf_id", pdf.id)
    .maybeSingle();

  return (
    <ReaderView
      pdf={pdf}
      fileUrl={signed?.signedUrl ?? ""}
      initialPage={progress?.current_page ?? 1}
    />
  );
}
