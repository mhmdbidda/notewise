import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateJson } from "@/lib/ai";
import { chatAnswerSchema } from "@/lib/schemas";
import { extractText, getDocumentProxy } from "unpdf";
import { formatPageText, hasPageMarkers, retrieveRelevantText } from "@/lib/lecture-text";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { question } = await request.json() as { question?: string };
    const clean = question?.trim();
    if (!clean) return NextResponse.json({ error: "Enter a question." }, { status: 400 });
    if (clean.length > 2000) return NextResponse.json({ error: "Keep your question under 2,000 characters." }, { status: 400 });
    const { data: lecture, error: lectureError } = await supabase
      .from("lectures")
      .select("title,extracted_text,storage_path")
      .eq("id", id)
      .maybeSingle();
    if (lectureError) throw new Error(`Could not load lecture: ${lectureError.message}`);
    if (!lecture) return NextResponse.json({ error: "Lecture not found" }, { status: 404 });

    let lectureText = lecture.extracted_text;
    if (!hasPageMarkers(lectureText)) {
      const { data: pdfFile, error: downloadError } = await supabase.storage
        .from("lectures")
        .download(lecture.storage_path);
      if (downloadError) throw new Error(`Could not read the lecture PDF for page references: ${downloadError.message}`);
      if (!pdfFile) throw new Error("Could not read the original lecture PDF for page references.");
      const pdf = await getDocumentProxy(new Uint8Array(await pdfFile.arrayBuffer()));
      const extracted = await extractText(pdf);
      const pages = Array.isArray(extracted.text) ? extracted.text : [extracted.text];
      const pageAwareText = formatPageText(pages);
      if (pageAwareText) {
        lectureText = pageAwareText;
        const { error: updateError } = await supabase
          .from("lectures")
          .update({ extracted_text: pageAwareText, page_count: extracted.totalPages })
          .eq("id", id);
        if (updateError) throw new Error(`Could not save page references: ${updateError.message}`);
      }
    }

    const { error: userMessageError } = await supabase.from("chat_messages").insert({
      lecture_id: id,
      user_id: user.id,
      role: "user",
      content: clean,
    });
    if (userMessageError) return NextResponse.json({ error: userMessageError.message }, { status: 400 });

    let answer: string;
    if (/^(hi|hello|hey|good morning|good afternoon|good evening)[.!? ]*$/i.test(clean)) {
      answer = "Hi! I can help explain this lecture. Ask me about a concept, definition, or topic from your notes.";
    } else {
      const relevantText = retrieveRelevantText(lectureText, clean);
      if (!relevantText) {
        answer = "The lecture does not contain enough information.";
      } else {
        const data = chatAnswerSchema.parse(await generateJson(
          `Answer only from the supplied lecture context. If the answer is not supported, say that the lecture does not contain enough information. When the context includes [Page N], cite supported facts using (p. N). Never invent page numbers. Keep the answer concise. Return JSON: {"answer":"..."}. Lecture: "${lecture.title}". Question: ${clean}. Context:\n${relevantText}`,
        ));
        answer = data.answer;
      }
    }

    const { error: assistantMessageError } = await supabase.from("chat_messages").insert({
      lecture_id: id,
      user_id: user.id,
      role: "assistant",
      content: answer,
    });
    if (assistantMessageError) {
      return NextResponse.json({ error: assistantMessageError.message }, { status: 400 });
    }
    return NextResponse.json({ answer });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not answer your question." }, { status: 500 });
  }
}
