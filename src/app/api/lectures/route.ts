import { NextResponse } from "next/server";
import { getDocumentProxy, extractText } from "unpdf";
import { createClient } from "@/lib/supabase/server";
import { formatPageText } from "@/lib/lecture-text";

export async function POST(request: Request) {
  let uploadedPath: string | null = null;
  let supabaseClient: Awaited<ReturnType<typeof createClient>> | null = null;
  try {
    supabaseClient = await createClient();
    const supabase = supabaseClient;
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const form = await request.formData();
    const file = form.get("file");
    const title = String(form.get("title") || "").trim();
    if (!(file instanceof File)) return NextResponse.json({ error: "A PDF file is required." }, { status: 400 });
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json({ error: "Only PDF files are accepted." }, { status: 400 });
    }
    const maxMb = Number(process.env.PDF_MAX_SIZE_MB || 15);
    if (file.size > maxMb * 1024 * 1024) {
      return NextResponse.json({ error: `PDF must be smaller than ${maxMb} MB.` }, { status: 400 });
    }

    const lectureId = crypto.randomUUID();
    const storagePath = `${user.id}/${lectureId}.pdf`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const upload = await supabase.storage.from("lectures").upload(storagePath, bytes, { contentType: "application/pdf", upsert: false });
    if (upload.error) return NextResponse.json({ error: upload.error.message }, { status: 400 });
    uploadedPath = storagePath;

    const pdf = await getDocumentProxy(bytes);
    const extracted = await extractText(pdf);
    const pages = Array.isArray(extracted.text) ? extracted.text : [extracted.text];
    const extractedText = formatPageText(pages);

    if (!extractedText) {
      const { error: cleanupError } = await supabase.storage.from("lectures").remove([storagePath]);
      if (cleanupError) {
        return NextResponse.json({ error: `No usable text was found, and the uploaded PDF could not be removed: ${cleanupError.message}` }, { status: 500 });
      }
      uploadedPath = null;
      return NextResponse.json({ error: "No usable text was found. Scanned PDFs and OCR-only documents are not supported in this version." }, { status: 422 });
    }

    const lectureTitle = title || file.name.replace(/\.pdf$/i, "") || "Untitled lecture";
    const { data, error } = await supabase.from("lectures").insert({
      id: lectureId,
      user_id: user.id,
      title: lectureTitle,
      original_file_name: file.name,
      storage_path: storagePath,
      extracted_text: extractedText,
      page_count: extracted.totalPages,
      processing_status: "ready",
    }).select("id").single();

    if (error) {
      const { error: cleanupError } = await supabase.storage.from("lectures").remove([storagePath]);
      if (cleanupError) {
        return NextResponse.json({ error: `The lecture could not be saved, and the uploaded PDF could not be removed: ${cleanupError.message}` }, { status: 500 });
      }
      uploadedPath = null;
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    uploadedPath = null;
    return NextResponse.json({ id: data.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed.";
    if (uploadedPath && supabaseClient) {
      try {
        const { error: cleanupError } = await supabaseClient.storage.from("lectures").remove([uploadedPath]);
        if (cleanupError) {
          return NextResponse.json({ error: `${message} The uploaded PDF could not be removed: ${cleanupError.message}` }, { status: 500 });
        }
      } catch (cleanupError) {
        const cleanupMessage = cleanupError instanceof Error ? cleanupError.message : "unknown storage error";
        return NextResponse.json({ error: `${message} The uploaded PDF could not be removed: ${cleanupMessage}` }, { status: 500 });
      }
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
