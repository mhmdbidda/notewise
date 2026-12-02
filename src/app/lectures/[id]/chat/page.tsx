"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LoaderCircle, Send } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/lectures/${id}/chat/history`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load chat history.");
        setMessages(data);
      })
      .catch((error: unknown) => {
        if (!(error instanceof Error && error.name === "AbortError")) {
          setHistoryError(error instanceof Error ? error.message : "Could not load chat history.");
        }
      });

    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const clean = question.trim();
    if (!clean || loading) return;

    setQuestion("");
    setMessages((current) => [...current, { role: "user", content: clean }]);
    setLoading(true);
    try {
      const response = await fetch(`/api/lectures/${id}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: clean }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not answer this question.");
      setMessages((current) => [...current, { role: "assistant", content: data.answer }]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: error instanceof Error ? error.message : "Could not answer this question.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-65px)] min-h-0 max-w-4xl flex-col overflow-hidden px-5 py-6 lg:h-[calc(100dvh-64px)] lg:px-8">
      <Link href={`/lectures/${id}`} className="flex items-center gap-2 text-sm text-sage">
        <ArrowLeft size={15} /> Lecture
      </Link>
      <h1 className="mt-5 text-2xl font-semibold">Lecture assistant</h1>
      <div className="chat-scroll mt-5 min-h-0 flex-1 space-y-4 overflow-y-auto border-t border-white/[.07] py-5">
        {historyError ? (
          <p role="alert" className="text-sm text-red-300">{historyError}</p>
        ) : messages.length === 0 ? (
          <div className="mx-auto mt-16 max-w-md text-center">
            <p className="font-medium">Ask about this lecture</p>
            <p className="mt-2 text-sm text-sage">Answers are grounded in the extracted lecture text.</p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "bg-emerald" : "border border-white/[.07] bg-white/[.025] text-sage"}`}>
                {message.content}
              </div>
            </div>
          ))
        )}
        {loading && <div className="flex items-center gap-2 text-sm text-sage"><LoaderCircle size={16} className="animate-spin" />Thinking…</div>}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-white/[.07] pt-4">
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={2000}
          placeholder="Ask a question…"
          className="h-11 min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[.03] px-3 outline-none focus:border-emerald"
        />
        <button disabled={!question.trim() || loading} className="grid size-11 place-items-center rounded-lg bg-emerald disabled:opacity-40">
          <Send size={17} />
        </button>
      </form>
    </div>
  );
}
