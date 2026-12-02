"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LoaderCircle, RotateCcw } from "lucide-react";
import { toast } from "sonner";

type Card={front:string;back:string}; type SetData={id:string;cards:Card[]};
export default function FlashcardsPage(){
 const {id}=useParams<{id:string}>(); const [data,setData]=useState<SetData|null>(null);const [loading,setLoading]=useState(true);const [index,setIndex]=useState(0);const [flipped,setFlipped]=useState(false);const [known,setKnown]=useState<number[]>([]);const [review,setReview]=useState<number[]>([]);
 useEffect(()=>{fetch(`/api/lectures/${id}/flashcards`,{method:"POST"}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);setData(d);}).catch(e=>toast.error(e.message)).finally(()=>setLoading(false));},[id]);
 async function mark(status:"known"|"review"){if(!data)return;const nextKnown=status==="known"?[...new Set([...known,index])]:known.filter(i=>i!==index);const nextReview=status==="review"?[...new Set([...review,index])]:review.filter(i=>i!==index);setKnown(nextKnown);setReview(nextReview);await fetch(`/api/lectures/${id}/flashcards/progress`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({setId:data.id,known:nextKnown,review:nextReview})});if(index<data.cards.length-1){setIndex(index+1);setFlipped(false);}}
 if(loading)return <div className="p-8 text-sage flex items-center gap-2"><LoaderCircle className="animate-spin" size={18}/>Generating flashcards…</div>;if(!data)return <div className="p-8 text-sage">Flashcards unavailable.</div>;
 const card=data.cards[index];return <div className="mx-auto max-w-3xl px-5 py-8 lg:px-8">
 <Link href={`/lectures/${id}`} className="flex items-center gap-2 text-sm text-sage"><ArrowLeft size={15}/>Lecture</Link><div className="mt-8 flex items-center justify-between"><h1 className="text-3xl font-semibold">Flashcards</h1><span className="text-sm text-sage">{index+1} / {data.cards.length}</span></div>
 <div className="mt-5 h-1 rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-emerald" style={{width:`${((index+1)/data.cards.length)*100}%`}}/></div>
 <button onClick={()=>setFlipped(!flipped)} className="mt-8 grid min-h-72 w-full place-items-center rounded-2xl border border-white/[.09] bg-[#111512] p-8 text-center transition hover:border-emerald/40"><div><RotateCcw size={16} className="mx-auto mb-5 text-sage"/><p className="text-xs uppercase tracking-[0.16em] text-gold">{flipped?"Answer":"Question"}</p><p className="mt-5 text-xl leading-8">{flipped?card.back:card.front}</p></div></button>
 <div className="mt-5 flex justify-between"><button disabled={index===0} onClick={()=>{setIndex(index-1);setFlipped(false)}} className="h-10 rounded-lg border border-white/10 px-4 text-sm text-sage disabled:opacity-30">Previous</button><button disabled={index===data.cards.length-1} onClick={()=>{setIndex(index+1);setFlipped(false)}} className="h-10 rounded-lg border border-white/10 px-4 text-sm text-sage disabled:opacity-30">Next</button></div>
 <div className="mt-5 grid grid-cols-2 gap-3"><button onClick={()=>mark("review")} className="h-11 rounded-lg border border-gold/30 text-sm text-gold">Needs review</button><button onClick={()=>mark("known")} className="h-11 rounded-lg bg-emerald text-sm font-semibold">Mark known</button></div>
 </div>;
}
