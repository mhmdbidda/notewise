import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateJson } from "@/lib/ai";
import { flashcardSchema } from "@/lib/schemas";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data: existing } = await supabase.from("flashcard_sets").select("id,cards").eq("lecture_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (existing) return NextResponse.json({ id: existing.id, ...flashcardSchema.parse(existing.cards) });
    const { data: lecture } = await supabase.from("lectures").select("extracted_text,title").eq("id", id).single();
    if (!lecture) return NextResponse.json({ error: "Lecture not found" }, { status: 404 });
    const data = await generateJson(`Create about 15 concise study flashcards from "${lecture.title}". Return valid JSON only: {cards:[{front, back}]}. Ground every card in:\n\n${lecture.extracted_text.slice(0, 30000)}`);
    const parsed = flashcardSchema.parse(data);
    const { data: saved, error } = await supabase.from("flashcard_sets").insert({ lecture_id: id, user_id: user.id, cards: parsed }).select("id").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ id: saved.id, ...parsed });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not generate flashcards." }, { status: 500 });
  }
}
