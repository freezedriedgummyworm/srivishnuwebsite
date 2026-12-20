"use client";

import React, { useCallback, useEffect, useState } from "react";
import { StaticPage } from "@/types/store";

export default function AdminStaticPagesPage() {
  const [pages, setPages] = useState<StaticPage[]>([]);
  const [selectedSlug, setSelectedSlug] = useState("about");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/pages");
    if (res.ok) {
      const data = await res.json();
      const rows = (data.pages || []) as StaticPage[];
      setPages(rows);
      const first = rows.find((p) => p.slug === selectedSlug) || rows[0];
      if (first) {
        setSelectedSlug(first.slug);
        setTitle(first.title);
        setContent(first.content);
      }
    }
  }, [selectedSlug]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSelect = (slug: string) => {
    setSelectedSlug(slug);
    const p = pages.find((x) => x.slug === slug);
    if (p) {
      setTitle(p.title);
      setContent(p.content);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/pages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: selectedSlug, title, content }),
    });
    setMsg(res.ok ? "Page updated." : "Failed to update page.");
    if (res.ok) load();
  };

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold border-b border-olive-border pb-2">
        Static Page Editor
      </h1>

      <div className="flex flex-wrap gap-2 text-xs">
        {pages.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => handleSelect(p.slug)}
            className={`px-3 py-1.5 rounded border ${
              p.slug === selectedSlug
                ? "bg-sage-dark text-cream-card border-sage-dark font-semibold"
                : "bg-cream-card border-olive-border"
            }`}
          >
            /{p.slug}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="bg-cream-card border border-olive-border rounded p-4 space-y-3 text-xs"
      >
        <div>
          <label className="block font-semibold mb-1">Page Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Content</label>
          <textarea
            rows={12}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
          />
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-4 py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card font-semibold"
          >
            Save Page
          </button>
          {msg && <span className="text-sage-dark font-medium">{msg}</span>}
        </div>
      </form>
    </div>
  );
}
