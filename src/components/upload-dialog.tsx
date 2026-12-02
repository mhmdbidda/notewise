"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Upload } from "lucide-react";
import { toast } from "sonner";

export function UploadDialog() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const router = useRouter();

  async function upload() {
    if (!file) return;
    setLoading(true);
    const form = new FormData();
    form.set("title", title || file.name.replace(/\.pdf$/i, ""));
    form.set("file", file);
    const response = await fetch("/api/lectures", { method: "POST", body: form });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      toast.error(data.error || "Upload failed");
      return;
    }
    toast.success("Lecture uploaded");
    setOpen(false);
    router.push(`/lectures/${data.id}`);
    router.refresh();
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="flex h-10 items-center gap-2 rounded-lg bg-emerald px-4 text-sm font-semibold hover:bg-[#2d8657]"><Upload size={16}/>Upload lecture</button>
      {open && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/70 px-4" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#111512] p-6 shadow-2xl">
            <h2 className="text-lg font-semibold">Upload a lecture</h2>
            <div className="mt-5 space-y-4">
              <label className="block"><span className="mb-2 block text-sm text-sage">Title</span><input value={title} onChange={(e) => setTitle(e.target.value)} className="h-11 w-full rounded-lg border border-white/10 bg-white/[.03] px-3 outline-none focus:border-emerald" placeholder="e.g. Cellular Biology — Week 4"/></label>
              <button type="button" onClick={() => inputRef.current?.click()} className="grid h-28 w-full place-items-center rounded-lg border border-dashed border-white/15 bg-white/[.02] text-sm text-sage hover:border-emerald/60">
                {file ? <span className="max-w-[80%] truncate text-ivory">{file.name}</span> : "Choose a PDF (up to 15 MB)"}
              </button>
              <input ref={inputRef} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => setFile(e.target.files?.[0] || null)}/>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="h-10 rounded-lg px-4 text-sm text-sage">Cancel</button>
              <button disabled={!file || loading} onClick={upload} className="flex h-10 items-center gap-2 rounded-lg bg-emerald px-4 text-sm font-semibold disabled:opacity-50">
                {loading ? <LoaderCircle size={16} className="animate-spin"/> : "Upload"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
