import { NextResponse } from "next/server";
import { getDocumentProxy, extractText } from "unpdf";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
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

    const pdf = await getDocumentProxy(bytes);
    const extracted = await extractText(pdf, { mergePages: true });
    const extractedText = Array.isArray(extracted.text)
      ? extracted.text.join("\n").trim()
      : extracted.text.trim();

    if (!extractedText) {
      await supabase.storage.from("lectures").remove([storagePath]);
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
      await supabase.storage.from("lectures").remove([storagePath]);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ id: data.id });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Upload failed." }, { status: 500 });
  }
}
