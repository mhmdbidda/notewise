import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateJson } from "@/lib/ai";
import { summarySchema } from "@/lib/schemas";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data: existing } = await supabase.from("summaries").select("content").eq("lecture_id", id).maybeSingle();
    if (existing) return NextResponse.json(existing.content);
    const { data: lecture } = await supabase.from("lectures").select("extracted_text,title").eq("id", id).single();
    if (!lecture) return NextResponse.json({ error: "Lecture not found" }, { status: 404 });
    const data = await generateJson(`Create a rigorous lecture summary for "${lecture.title}". Return valid JSON only with keys: overview (string), mainTopics (string[]), concepts (array of {term, definition}), importantDetails (string[]), revisionPoints (string[]). Base every claim on this lecture text:\n\n${lecture.extracted_text.slice(0, 30000)}`);
    const parsed = summarySchema.parse(data);
    const { error } = await supabase.from("summaries").insert({ lecture_id: id, user_id: user.id, content: parsed });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json(parsed);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not generate summary." }, { status: 500 });
  }
}
