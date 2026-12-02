import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: lecture, error: lookupError } = await supabase
      .from("lectures")
      .select("storage_path")
      .eq("id", id)
      .maybeSingle();
    if (lookupError) return NextResponse.json({ error: lookupError.message }, { status: 500 });
    if (!lecture) return NextResponse.json({ error: "Lecture not found" }, { status: 404 });

    const { error: storageError } = await supabase.storage.from("lectures").remove([lecture.storage_path]);
    if (storageError) {
      return NextResponse.json({ error: `Could not delete the lecture PDF: ${storageError.message}` }, { status: 502 });
    }

    const { data: deleted, error: deleteError } = await supabase
      .from("lectures")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();
    if (deleteError) {
      return NextResponse.json({ error: `The PDF was deleted, but the lecture record could not be removed: ${deleteError.message}` }, { status: 500 });
    }
    if (!deleted) {
      return NextResponse.json({ error: "The PDF was deleted, but the lecture record could not be found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not delete lecture." }, { status: 500 });
  }
}
