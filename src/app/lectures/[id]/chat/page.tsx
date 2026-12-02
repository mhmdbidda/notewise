"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LoaderCircle, Send } from "lucide-react";

type Message={role:"user"|"assistant";content:string};
export default function ChatPage(){
 const {id}=useParams<{id:string}>();const [messages,setMessages]=useState<Message[]>([]);const [question,setQuestion]=useState("");const [loading,setLoading]=useState(false);const end=useRef<HTMLDivElement>(null);
 useEffect(()=>{fetch(`/api/lectures/${id}/chat/history`).then(async r=>{if(r.ok)setMessages(await r.json())}).catch(()=>{})},[id]);useEffect(()=>end.current?.scrollIntoView({behavior:"smooth"}),[messages,loading]);
 async function send(event:React.FormEvent){event.preventDefault();const clean=question.trim();if(!clean||loading)return;setQuestion("");setMessages(v=>[...v,{role:"user",content:clean}]);setLoading(true);try{const r=await fetch(`/api/lectures/${id}/chat`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:clean})});const d=await r.json();if(!r.ok)throw new Error(d.error);setMessages(v=>[...v,{role:"assistant",content:d.answer}]);}catch(e){setMessages(v=>[...v,{role:"assistant",content:e instanceof Error?e.message:"Could not answer this question."}]);}finally{setLoading(false)}}
 return <div className="mx-auto flex h-[calc(100vh-64px)] max-w-4xl flex-col px-5 py-6 lg:px-8">
 <Link href={`/lectures/${id}`} className="flex items-center gap-2 text-sm text-sage"><ArrowLeft size={15}/>Lecture</Link><h1 className="mt-5 text-2xl font-semibold">Lecture assistant</h1>
 <div className="mt-5 flex-1 space-y-4 overflow-y-auto border-t border-white/[.07] py-5">{messages.length===0&&<div className="mx-auto mt-16 max-w-md text-center"><p className="font-medium">Ask about this lecture</p><p className="mt-2 text-sm text-sage">Answers are grounded in the extracted lecture text.</p></div>} {messages.map((m,i)=><div key={i} className={`flex ${m.role==="user"?"justify-end":"justify-start"}`}><div className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-6 ${m.role==="user"?"bg-emerald":"border border-white/[.07] bg-white/[.025] text-sage"}`}>{m.content}</div></div>)}{loading&&<div className="flex items-center gap-2 text-sm text-sage"><LoaderCircle size={16} className="animate-spin"/>Thinking…</div>}<div ref={end}/></div>
 <form onSubmit={send} className="flex gap-2 border-t border-white/[.07] pt-4"><input value={question} onChange={e=>setQuestion(e.target.value)} maxLength={2000} placeholder="Ask a question…" className="h-11 min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[.03] px-3 outline-none focus:border-emerald"/><button disabled={!question.trim()||loading} className="grid size-11 place-items-center rounded-lg bg-emerald disabled:opacity-40"><Send size={17}/></button></form>
 </div>;
}
