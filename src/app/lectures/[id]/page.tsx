import Link from "next/link";
import { ArrowLeft, BookOpen, BrainCircuit, Layers3, MessageSquareText } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DeleteLecture } from "@/components/delete-lecture";

export default async function LecturePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: lecture } = await supabase.from("lectures").select("*").eq("id", id).single();
  if (!lecture) return <div className="p-8 text-sage">Lecture not found.</div>;
  const tools = [
    { href: "summary", icon: BookOpen, title: "Summary", copy: "Revision notes and key concepts" },
    { href: "quiz", icon: BrainCircuit, title: "Practice quiz", copy: "Questions with saved attempts" },
    { href: "flashcards", icon: Layers3, title: "Flashcards", copy: "Review and track known cards" },
    { href: "chat", icon: MessageSquareText, title: "Lecture chat", copy: "Ask grounded questions" },
  ];
  return (
    <div className="mx-auto max-w-6xl px-5 py-8 lg:px-8">
      <Link href="/dashboard" className="flex items-center gap-2 text-sm text-sage hover:text-ivory"><ArrowLeft size={15}/>Dashboard</Link>
      <div className="mt-8 flex items-start justify-between gap-4">
        <div><p className="text-xs uppercase tracking-[0.18em] text-gold">Lecture</p><h1 className="mt-2 text-3xl font-semibold">{lecture.title}</h1><p className="mt-2 text-sm text-sage">{lecture.original_file_name} · {lecture.page_count} pages</p></div>
        <DeleteLecture id={id}/>
      </div>
      <div className="mt-10 grid gap-3 md:grid-cols-2">
        {tools.map(({ href, icon: Icon, title, copy }) => (
          <Link key={href} href={`/lectures/${id}/${href}`} className="group rounded-xl border border-white/[.07] bg-[#0d100e] p-5 transition hover:border-emerald/40">
            <Icon size={19} className="text-gold"/><h2 className="mt-5 font-medium">{title}</h2><p className="mt-1 text-sm text-sage">{copy}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
