"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";

type Question = { question:string; choices:string[]; correctAnswer:number; explanation:string };
type Quiz = { id:string; questions:Question[] };

export default function QuizPage() {
  const { id } = useParams<{ id:string }>();
  const [quiz,setQuiz]=useState<Quiz|null>(null); const [loading,setLoading]=useState(true);
  const [index,setIndex]=useState(0); const [answers,setAnswers]=useState<number[]>([]); const [submitted,setSubmitted]=useState(false);
  useEffect(()=>{fetch(`/api/lectures/${id}/quiz`,{method:"POST"}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);setQuiz(d);setAnswers(Array(d.questions.length).fill(-1));}).catch(e=>toast.error(e.message)).finally(()=>setLoading(false));},[id]);
  function choose(choice:number){if(submitted)return;setAnswers(v=>v.map((a,i)=>i===index?choice:a));}
  async function submit(){if(!quiz||answers.includes(-1)){toast.error("Answer every question before submitting.");return;}const score=answers.reduce((n,a,i)=>n+(a===quiz.questions[i].correctAnswer?1:0),0);setSubmitted(true);const r=await fetch(`/api/lectures/${id}/quiz/attempt`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({quizId:quiz.id,score,totalQuestions:quiz.questions.length,answers})});if(!r.ok){const d=await r.json();toast.error(d.error||"Could not save attempt");}else toast.success("Quiz result saved");}
  if(loading)return <div className="p-8 text-sage flex items-center gap-2"><LoaderCircle className="animate-spin" size={18}/>Generating quiz…</div>;
  if(!quiz)return <div className="p-8 text-sage">Quiz unavailable.</div>;
  const q=quiz.questions[index]; const selected=answers[index]; const score=submitted?answers.reduce((n,a,i)=>n+(a===quiz.questions[i].correctAnswer?1:0),0):0;
  return <div className="mx-auto max-w-3xl px-5 py-8 lg:px-8">
    <Link href={`/lectures/${id}`} className="flex items-center gap-2 text-sm text-sage"><ArrowLeft size={15}/>Lecture</Link>
    <div className="mt-8 flex items-end justify-between"><div><p className="text-sm text-sage">Question {index+1} of {quiz.questions.length}</p><h1 className="mt-2 text-xl font-semibold">{submitted?`Score: ${score}/${quiz.questions.length}`:"Multiple-choice quiz"}</h1></div><div className="text-xs text-sage">{Math.round(((index+1)/quiz.questions.length)*100)}%</div></div>
    <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full bg-emerald" style={{width:`${((index+1)/quiz.questions.length)*100}%`}}/></div>
    <h2 className="mt-8 text-2xl leading-8">{q.question}</h2>
    <div className="mt-6 space-y-3">{q.choices.map((choice,i)=>{
      const correct=submitted&&i===q.correctAnswer; const wrong=submitted&&i===selected&&i!==q.correctAnswer;
      return <button key={choice} onClick={()=>choose(i)} disabled={submitted} className={`flex w-full items-center justify-between rounded-lg border px-4 py-4 text-left text-sm ${correct?"border-emerald/60 bg-emerald/10":wrong?"border-red-400/40 bg-red-400/[.06]":selected===i?"border-emerald/50 bg-white/[.05]":"border-white/[.08] hover:border-white/20"}`}><span>{choice}</span>{correct?<Check size={17} className="text-[#91c7a5]"/>:wrong?<X size={17} className="text-red-300"/>:null}</button>;
    })}</div>
    {submitted&&<div className="mt-5 rounded-lg border border-white/[.07] bg-white/[.025] p-4 text-sm leading-6 text-sage"><strong className="text-ivory">Explanation:</strong> {q.explanation}</div>}
    <div className="mt-8 flex justify-between"><button disabled={index===0} onClick={()=>setIndex(index-1)} className="h-10 rounded-lg border border-white/10 px-4 text-sm text-sage disabled:opacity-30">Previous</button>{index<quiz.questions.length-1?<button onClick={()=>setIndex(index+1)} className="h-10 rounded-lg bg-emerald px-4 text-sm font-semibold">Next</button>:<button onClick={submit} disabled={submitted} className="h-10 rounded-lg bg-gold px-4 text-sm font-semibold text-[#080b09] disabled:opacity-50">{submitted?"Submitted":"Submit quiz"}</button>}</div>
  </div>;
}
