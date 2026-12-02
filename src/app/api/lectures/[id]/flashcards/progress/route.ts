import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { setId, known, review } = await request.json() as { setId: string; known: number[]; review: number[] };
  const { error } = await supabase.from("flashcard_progress").upsert({
    user_id: user.id,
    flashcard_set_id: setId,
    progress: { known, review },
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,flashcard_set_id" });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true });
}
