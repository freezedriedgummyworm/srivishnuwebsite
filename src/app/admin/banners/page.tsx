"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { Banner, SiteSettings } from "@/types/store";

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Shop Now");
  const [ctaHref, setCtaHref] = useState("/products");
  const [imageUrl, setImageUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState(1);

  const [sections, setSections] = useState<Partial<SiteSettings>>({});
  const [sectionMsg, setSectionMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [bRes, sRes] = await Promise.all([
      fetch("/api/admin/banners"),
      fetch("/api/admin/settings"),
    ]);
    if (bRes.ok) {
      const bd = await bRes.json();
      setBanners(bd.banners || []);
    }
    if (sRes.ok) {
      const sd = await sRes.json();
      if (sd.settings) setSections(sd.settings);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "banners");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) setImageUrl(data.url);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        subtitle,
        cta_label: ctaLabel,
        cta_href: ctaHref,
        image_url: imageUrl || null,
        display_order: displayOrder,
      }),
    });
    setTitle("");
    setSubtitle("");
    setImageUrl("");
    load();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/banners?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    load();
  };

  const saveHomepageSections = async () => {
    setSectionMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sections),
    });
    setSectionMsg(res.ok ? "Homepage sections updated." : "Failed to save sections.");
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold border-b border-olive-border pb-2">
        Banners &amp; Homepage Sections
      </h1>

      {/* Homepage Section Toggles */}
      <section className="bg-cream-card border border-olive-border rounded p-4 space-y-3 text-xs">
        <h2 className="font-serif text-base font-semibold">Homepage Sections Visibility</h2>
        <div className="flex flex-wrap gap-4">
          {[
            { key: "show_concern_section", label: "Shop by Health Concern" },
            { key: "show_dosha_section", label: "Shop by Dosha" },
            { key: "show_best_sellers", label: "Best Sellers" },
            { key: "show_new_arrivals", label: "New Arrivals" },
            { key: "show_doctor_strip", label: "About Our Pharmacy Strip" },
          ].map((sec) => (
            <label key={sec.key} className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={Boolean(sections[sec.key as keyof SiteSettings] ?? true)}
                onChange={(e) =>
                  setSections((prev) => ({
                    ...prev,
                    [sec.key]: e.target.checked,
                  }))
                }
              />
              <span>{sec.label}</span>
            </label>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={saveHomepageSections}
            className="px-4 py-1.5 rounded bg-sage-dark text-cream-card font-semibold"
          >
            Save Section Toggles
          </button>
          {sectionMsg && <span className="text-sage-dark">{sectionMsg}</span>}
        </div>
      </section>

      {/* Add Banner */}
      <form
        onSubmit={handleCreate}
        className="bg-cream-card border border-olive-border rounded p-4 space-y-3 text-xs"
      >
        <h2 className="font-serif text-base font-semibold">Add Carousel Banner</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            placeholder="Banner Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <input
            type="text"
            placeholder="Subtitle"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <input
            type="text"
            placeholder="CTA Label"
            value={ctaLabel}
            onChange={(e) => setCtaLabel(e.target.value)}
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <input
            type="text"
            placeholder="CTA Link (/products)"
            value={ctaHref}
            onChange={(e) => setCtaHref(e.target.value)}
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cream border border-olive-border rounded cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Banner Image</span>
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
          <input
            type="text"
            placeholder="Or image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="flex-1 min-w-[180px] px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <input
            type="number"
            placeholder="Order"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value))}
            className="w-20 px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <button
            type="submit"
            className="px-4 py-1.5 rounded bg-sage-dark text-cream-card font-semibold"
          >
            Add Banner
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {banners.map((b) => (
          <div
            key={b.id}
            className="bg-cream-card border border-olive-border rounded p-3 flex items-center justify-between gap-3 text-xs"
          >
            <div>
              <p className="font-semibold">{b.title}</p>
              <p className="text-olive-muted">
                {b.subtitle} &middot; Link: {b.cta_href}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(b.id)}
              className="text-red-700"
              aria-label="Delete banner"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
