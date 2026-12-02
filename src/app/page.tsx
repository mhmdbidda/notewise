import Link from "next/link";
import { ArrowRight, BookOpen, BrainCircuit, MessageSquareText, Upload } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          <span className="grid size-8 place-items-center rounded-lg bg-emerald text-white"><BookOpen size={17}/></span>
          NoteWise
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/login" className="px-3 py-2 text-sm text-sage hover:text-ivory">Log in</Link>
          <Link href="/signup" className="rounded-lg border border-white/10 bg-white/[.04] px-4 py-2 text-sm hover:bg-white/[.08]">Get started</Link>
        </div>
      </nav>
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-20 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.24em] text-gold">AI study workspace</p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
            Turn lectures into <span className="text-sage">knowledge.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-sage">
            Upload a lecture PDF and transform it into focused summaries, quizzes, flashcards, and answers grounded in the material.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/signup" className="flex items-center gap-2 rounded-lg bg-emerald px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2d8657]">
              Start studying <ArrowRight size={16}/>
            </Link>
            <Link href="/login" className="rounded-lg border border-white/10 px-5 py-3 text-sm text-sage hover:text-ivory">View workspace</Link>
          </div>
        </div>
        <div className="rounded-2xl border border-white/[.08] bg-[#111512] p-3 shadow-2xl shadow-black/30">
          <div className="rounded-xl border border-white/[.07] bg-[#0d100e] p-5">
            <div className="mb-8 flex items-center justify-between">
              <div><p className="text-sm text-sage">Lecture</p><p className="mt-1 font-medium">Cell Biology — Week 4</p></div>
              <div className="rounded-md border border-emerald/40 bg-emerald/10 px-2 py-1 text-xs text-[#91c7a5]">Processed</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[["Overview","4 main topics"],["Quiz","10 questions"],["Flashcards","15 cards"],["Ask AI","Lecture chat"]].map(([title,sub]) => (
                <div key={title} className="rounded-lg border border-white/[.06] bg-white/[.025] p-4">
                  <p className="text-sm font-medium">{title}</p><p className="mt-1 text-xs text-sage">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="border-t border-white/[.07]">
        <div className="mx-auto grid max-w-7xl gap-px px-6 py-16 md:grid-cols-4">
          {[
            [Upload,"Upload","Add lecture PDFs in seconds."],
            [BookOpen,"Summarize","Distill lectures into clear revision notes."],
            [BrainCircuit,"Practice","Create quizzes and flashcards."],
            [MessageSquareText,"Understand","Chat with your lecture context."]
          ].map(([Icon,title,copy]) => (
            <div key={String(title)} className="py-6 md:border-r md:border-white/[.07] md:px-7 first:md:pl-0 last:md:border-r-0">
              <Icon size={20} className="text-gold"/>
              <h2 className="mt-5 font-medium">{String(title)}</h2>
              <p className="mt-2 text-sm leading-6 text-sage">{String(copy)}</p>
            </div>
          ))}
        </div>
      </section>
      <footer className="border-t border-white/[.07] px-6 py-8 text-sm text-sage">
        <div className="mx-auto flex max-w-7xl justify-between"><span>NoteWise</span><span>Study with context.</span></div>
      </footer>
    </main>
  );
}
