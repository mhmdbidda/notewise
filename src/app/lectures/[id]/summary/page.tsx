"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

type Summary = { overview: string; mainTopics: string[]; concepts: {term:string;definition:string}[]; importantDetails:string[]; revisionPoints:string[] };

export default function SummaryPage() {
  const { id } = useParams<{ id: string }>();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch(`/api/lectures/${id}/summary`, { method: "POST" }).then(async (r) => {
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setSummary(data);
    }).catch((error) => toast.error(error.message)).finally(() => setLoading(false));
  }, [id]);
  return (
    <div className="mx-auto max-w-4xl px-5 py-8 lg:px-8">
      <Link href={`/lectures/${id}`} className="flex items-center gap-2 text-sm text-sage hover:text-ivory"><ArrowLeft size={15}/>Lecture</Link>
      <h1 className="mt-8 text-3xl font-semibold">Lecture summary</h1>
      {loading ? <div className="mt-10 flex items-center gap-2 text-sage"><LoaderCircle className="animate-spin" size={18}/>Generating summary…</div> : summary && (
        <article className="mt-8 space-y-10">
          <section><h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Overview</h2><p className="mt-4 leading-7 text-sage">{summary.overview}</p></section>
          <section><h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Main topics</h2><div className="mt-4 grid gap-2 md:grid-cols-2">{summary.mainTopics.map((topic) => <div key={topic} className="rounded-lg border border-white/[.07] px-4 py-3 text-sm">{topic}</div>)}</div></section>
          <section><h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Key concepts</h2><div className="mt-4 divide-y divide-white/[.07] border-y border-white/[.07]">{summary.concepts.map((item) => <div key={item.term} className="grid py-4 md:grid-cols-[180px_1fr]"><strong className="text-sm">{item.term}</strong><p className="text-sm leading-6 text-sage">{item.definition}</p></div>)}</div></section>
          <section><h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Important details</h2><ul className="mt-4 space-y-3">{summary.importantDetails.map((detail) => <li key={detail} className="flex gap-3 text-sm leading-6 text-sage"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold"/>{detail}</li>)}</ul></section>
          <section><h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Revision points</h2><ul className="mt-4 space-y-3">{summary.revisionPoints.map((point) => <li key={point} className="flex gap-3 text-sm leading-6 text-sage"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold"/>{point}</li>)}</ul></section>
        </article>
      )}
    </div>
  );
}
