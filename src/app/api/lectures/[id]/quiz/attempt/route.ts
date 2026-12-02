import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const { quizId, score, totalQuestions, answers } = body as { quizId: string; score: number; totalQuestions: number; answers: number[] };
  const { error } = await supabase.from("quiz_attempts").insert({ quiz_id: quizId, user_id: user.id, score, total_questions: totalQuestions, answers });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true });
}
