"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/browser";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const result =
      mode === "signup"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });

    if (result.error) {
      toast.error(result.error.message);
      setLoading(false);
      return;
    }
    toast.success(mode === "signup" ? "Account created" : "Welcome back");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm text-sage">Email</span>
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 w-full rounded-lg border border-white/10 bg-white/[.03] px-3 outline-none transition focus:border-emerald" placeholder="you@university.edu"/>
      </label>
      <label className="block">
        <span className="mb-2 block text-sm text-sage">Password</span>
        <input required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full rounded-lg border border-white/10 bg-white/[.03] px-3 outline-none transition focus:border-emerald"/>
      </label>
      <button disabled={loading} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald text-sm font-semibold transition hover:bg-[#2d8657] disabled:opacity-60">
        {loading ? <LoaderCircle size={16} className="animate-spin"/> : <>{mode === "signup" ? "Create account" : "Log in"} <ArrowRight size={16}/></>}
      </button>
      <p className="text-center text-sm text-sage">
        {mode === "signup" ? "Already have an account?" : "New to NoteWise?"}{" "}
        <Link className="text-ivory underline underline-offset-4" href={mode === "signup" ? "/login" : "/signup"}>{mode === "signup" ? "Log in" : "Create account"}</Link>
      </p>
    </form>
  );
}
