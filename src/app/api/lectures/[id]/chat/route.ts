import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateJson } from "@/lib/ai";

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
    const { data: lecture } = await supabase.from("lectures").select("title,extracted_text").eq("id", id).single();
    if (!lecture) return NextResponse.json({ error: "Lecture not found" }, { status: 404 });

    const { error: userMessageError } = await supabase.from("chat_messages").insert({
      lecture_id: id,
      user_id: user.id,
      role: "user",
      content: clean,
    });
    if (userMessageError) return NextResponse.json({ error: userMessageError.message }, { status: 400 });

    if (/^(hi|hello|hey|good morning|good afternoon|good evening)[.!? ]*$/i.test(clean)) {
      const answer = "Hi! I can help explain this lecture. Ask me about a concept, definition, or topic from your notes.";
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
    }

    const words = clean.toLowerCase().match(/[a-z0-9]{4,}/g) || [];
    const chunks: string[] = [];
    for (let start = 0; start < lecture.extracted_text.length; start += 1800) {
      chunks.push(lecture.extracted_text.slice(start, start + 1800));
    }
    const ranked = (chunks.length ? chunks : [lecture.extracted_text]).map((chunk: string, index: number) => ({
      chunk,
      index,
      score: words.reduce((score, word) => score + (chunk.toLowerCase().includes(word) ? 1 : 0), 0),
    })).sort((a, b) => b.score - a.score).slice(0, 4).sort((a, b) => a.index - b.index).map((item) => item.chunk).join("\n\n");

    const data = await generateJson(`Answer this question only from the supplied lecture context. If it is not present, say that the lecture does not contain enough information. Keep the answer concise. Return JSON: {"answer":"..."}. Lecture: "${lecture.title}". Question: ${clean}. Context:\n${ranked}`);
    const answer = typeof data.answer === "string" ? data.answer : "I could not find enough information in this lecture.";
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
