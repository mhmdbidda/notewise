import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: lecture } = await supabase.from("lectures").select("storage_path").eq("id", id).single();
  if (!lecture) return NextResponse.json({ error: "Lecture not found" }, { status: 404 });
  await supabase.storage.from("lectures").remove([lecture.storage_path]);
  const { error } = await supabase.from("lectures").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true });
}
