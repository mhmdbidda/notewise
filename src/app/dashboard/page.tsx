import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { UploadDialog } from "@/components/upload-dialog";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { BookOpen, CheckCircle2, Layers3, Trophy } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: lectures }, { data: attempts }, { data: progress }] = await Promise.all([
    supabase.from("lectures").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("quiz_attempts").select("score,total_questions,completed_at").eq("user_id", user.id),
    supabase.from("flashcard_progress").select("progress").eq("user_id", user.id),
  ]);
  const lectureCount = lectures?.length || 0;
  const completedQuizzes = attempts?.length || 0;
  const average = completedQuizzes ? Math.round(attempts!.reduce((sum, item) => sum + (item.score / item.total_questions) * 100, 0) / completedQuizzes) : 0;
  const cardsStudied = progress?.reduce((sum, item) => {
    const value = item.progress as { known?: number[] } | null;
    return sum + (value?.known?.length || 0);
  }, 0) || 0;
  const name = user?.email?.split("@")[0] || "Student";

  return (
    <AppShell email={user?.email || ""}>
      <div className="mx-auto max-w-6xl px-5 py-8 lg:px-8">
        <div className="flex items-end justify-between">
          <div><p className="text-sm text-sage">Workspace</p><h1 className="mt-1 text-3xl font-semibold">Good evening, {name}</h1></div>
          <UploadDialog/>
        </div>
        <section className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[.07] bg-white/[.07] lg:grid-cols-4">
          {([
            [BookOpen, lectureCount, "Lectures"],
            [CheckCircle2, completedQuizzes, "Completed quizzes"],
            [Trophy, `${average}%`, "Average score"],
            [Layers3, cardsStudied, "Cards known"],
          ] as const).map(([Icon, value, label]) => (
            <div key={String(label)} className="bg-[#0d100e] p-5">
              <Icon size={17} className="text-gold"/>
              <p className="mt-5 text-2xl font-semibold">{String(value)}</p>
              <p className="mt-1 text-xs text-sage">{String(label)}</p>
            </div>
          ))}
        </section>
        <section id="lectures" className="mt-10">
          <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Recent lectures</h2></div>
          {lectureCount === 0 ? (
            <div className="mt-4 grid min-h-52 place-items-center rounded-xl border border-dashed border-white/10 bg-white/[.015] text-center">
              <div><BookOpen className="mx-auto text-sage" size={22}/><p className="mt-4 font-medium">No lectures yet</p><p className="mt-1 text-sm text-sage">Upload your first PDF to begin.</p></div>
            </div>
          ) : (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {lectures!.map((lecture) => (
                <Link key={lecture.id} href={`/lectures/${lecture.id}`} className="group rounded-xl border border-white/[.07] bg-[#0d100e] p-5 transition hover:border-emerald/40">
                  <div className="flex items-start justify-between"><span className="grid size-9 place-items-center rounded-lg bg-forest/60"><BookOpen size={17}/></span><span className="text-xs text-sage">{lecture.processing_status}</span></div>
                  <p className="mt-5 font-medium">{lecture.title}</p>
                  <p className="mt-1 text-xs text-sage">{lecture.page_count} pages · {new Date(lecture.created_at).toLocaleDateString()}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
