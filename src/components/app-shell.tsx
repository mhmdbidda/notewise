"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, LayoutDashboard, LogOut, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";

export function AppShell({ children, email }: { children: React.ReactNode; email: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[220px_1fr]">
      <aside className="flex items-center justify-between border-b border-white/[.07] px-5 py-4 lg:flex-col lg:items-stretch lg:border-r lg:border-b-0 lg:px-4 lg:py-5">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold"><span className="grid size-8 place-items-center rounded-lg bg-emerald"><BookOpen size={17}/></span><span className="lg:hidden xl:inline">NoteWise</span></Link>
        <nav className="hidden space-y-1 lg:mt-8 lg:block">
          <Link href="/dashboard" className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${pathname === "/dashboard" ? "bg-white/[.07] text-ivory" : "text-sage hover:bg-white/[.04]"}`}><LayoutDashboard size={16}/>Dashboard</Link>
          <Link href="/dashboard#lectures" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sage hover:bg-white/[.04]"><Upload size={16}/>Lectures</Link>
        </nav>
        <button onClick={logout} className="flex items-center gap-2 text-sm text-sage hover:text-ivory lg:mt-auto"><LogOut size={16}/><span className="hidden xl:inline">Log out</span></button>
      </aside>
      <main className="min-w-0">
        <header className="hidden h-16 items-center justify-end border-b border-white/[.07] px-8 lg:flex">
          <span className="text-xs text-sage">{email}</span>
        </header>
        {children}
      </main>
    </div>
  );
}
