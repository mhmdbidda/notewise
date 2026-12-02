import Link from "next/link";
import { BookOpen } from "lucide-react";
import { AuthForm } from "@/components/auth-form";

export default function SignupPage() {
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <div className="w-full max-w-sm">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold"><span className="grid size-8 place-items-center rounded-lg bg-emerald"><BookOpen size={17}/></span>NoteWise</Link>
        <h1 className="mt-12 text-3xl font-semibold">Create your workspace</h1>
        <p className="mt-2 text-sm text-sage">Turn your next lecture into knowledge.</p>
        <AuthForm mode="signup"/>
      </div>
    </main>
  );
}
