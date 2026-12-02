"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export function DeleteLecture({ id, compact = false }: { id: string; compact?: boolean }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  async function remove() {
    if (!window.confirm("Delete this lecture and all of its study data?")) return;
    setLoading(true);
    const response = await fetch(`/api/lectures/${id}`, { method: "DELETE" });
    setLoading(false);
    if (!response.ok) {
      const data = await response.json();
      toast.error(data.error || "Could not delete lecture");
      return;
    }
    toast.success("Lecture deleted");
    router.push("/dashboard");
    router.refresh();
  }
  return (
    <button onClick={remove} disabled={loading} className={compact ? "text-sage hover:text-red-300" : "flex h-10 items-center gap-2 rounded-lg border border-white/10 px-3 text-sm text-sage hover:border-red-400/30 hover:text-red-300"}>
      <Trash2 size={16}/>{compact ? null : "Delete"}
    </button>
  );
}
