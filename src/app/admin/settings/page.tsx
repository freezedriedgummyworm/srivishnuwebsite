"use client";

import React, { useEffect, useState } from "react";
import { Upload } from "lucide-react";
import { SiteSettings } from "@/types/store";

export default function AdminSettingsPage() {
  const [form, setForm] = useState<Partial<SiteSettings>>({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.settings) setForm(data.settings);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "logo_url" | "round_logo_url" | "doctor_image_url"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "branding");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setForm((prev) => ({ ...prev, [field]: data.url }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setMsg(res.ok ? "Site settings saved. Refresh storefront to view updates." : "Save failed.");
  };

  if (loading) return <p className="text-xs text-olive-muted">Loading settings...</p>;

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold border-b border-olive-border pb-2">
        Site Settings &amp; Branding
      </h1>

      <form
        onSubmit={handleSave}
        className="bg-cream-card border border-olive-border rounded p-4 space-y-5 text-xs"
      >
        {/* Brand & Logo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold mb-1">Brand Name</label>
            <input
              type="text"
              value={form.brand_name || ""}
              onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
              className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">
              WhatsApp &amp; Phone Number (with country code, e.g. 919494049060)
            </label>
            <input
              type="text"
              value={form.whatsapp_number || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  whatsapp_number: e.target.value.replace(/\D/g, ""),
                })
              }
              className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
            />
          </div>

          <div className="sm:col-span-2 space-y-2.5 border-t border-olive-border pt-3">
            <label className="inline-flex items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={Boolean(form.use_image_logo)}
                onChange={(e) =>
                  setForm({ ...form, use_image_logo: e.target.checked })
                }
              />
              <span>Use Image Logos instead of Text Logo</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="block font-semibold">Normal Logo (Header / Desktop)</span>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cream border border-olive-border rounded cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Normal</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUpload(e, "logo_url")}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="/logo.png or uploaded URL"
                    value={form.logo_url || ""}
                    onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                    className="flex-1 min-w-0 px-2.5 py-1.5 bg-cream border border-olive-border rounded"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <span className="block font-semibold">Round Logo (Mobile / Favicon / Badge)</span>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cream border border-olive-border rounded cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Round</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUpload(e, "round_logo_url")}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="/logo-round.png or uploaded URL"
                    value={form.round_logo_url || ""}
                    onChange={(e) => setForm({ ...form, round_logo_url: e.target.value })}
                    className="flex-1 min-w-0 px-2.5 py-1.5 bg-cream border border-olive-border rounded"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Announcement */}
        <div className="border-t border-olive-border pt-3 space-y-2">
          <label className="inline-flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={Boolean(form.announcement_enabled)}
              onChange={(e) =>
                setForm({ ...form, announcement_enabled: e.target.checked })
              }
            />
            <span>Show Top Announcement Strip</span>
          </label>
          <input
            type="text"
            value={form.announcement_text || ""}
            onChange={(e) =>
              setForm({ ...form, announcement_text: e.target.value })
            }
            className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
          />
        </div>

        {/* Theme Colors */}
        <div className="border-t border-olive-border pt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block font-semibold mb-1">Primary Sage</label>
            <input
              type="color"
              value={form.primary_color || "#9CAF88"}
              onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
              className="w-full h-9 bg-cream border border-olive-border rounded"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Dark Accent</label>
            <input
              type="color"
              value={form.accent_color || "#5F7A4F"}
              onChange={(e) => setForm({ ...form, accent_color: e.target.value })}
              className="w-full h-9 bg-cream border border-olive-border rounded"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Header / Footer</label>
            <input
              type="color"
              value={form.header_color || "#3F5238"}
              onChange={(e) => setForm({ ...form, header_color: e.target.value })}
              className="w-full h-9 bg-cream border border-olive-border rounded"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Warm Price / CTA</label>
            <input
              type="color"
              value={form.warm_accent_color || "#C98A3D"}
              onChange={(e) =>
                setForm({ ...form, warm_accent_color: e.target.value })
              }
              className="w-full h-9 bg-cream border border-olive-border rounded"
            />
          </div>
        </div>

        {/* Team & Store Contact Info */}
        <div className="border-t border-olive-border pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold mb-1">Team / Support Title</label>
            <input
              type="text"
              value={form.doctor_name || ""}
              onChange={(e) => setForm({ ...form, doctor_name: e.target.value })}
              className="w-full px-3 py-1.5 bg-cream border border-olive-border rounded"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Team Subtitle</label>
            <input
              type="text"
              value={form.doctor_qualifications || ""}
              onChange={(e) =>
                setForm({ ...form, doctor_qualifications: e.target.value })
              }
              className="w-full px-3 py-1.5 bg-cream border border-olive-border rounded"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">About Our Team Bio</label>
            <textarea
              rows={2}
              value={form.doctor_bio || ""}
              onChange={(e) => setForm({ ...form, doctor_bio: e.target.value })}
              className="w-full px-3 py-1.5 bg-cream border border-olive-border rounded"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Store Address</label>
            <input
              type="text"
              value={form.clinic_address || ""}
              onChange={(e) =>
                setForm({ ...form, clinic_address: e.target.value })
              }
              className="w-full px-3 py-1.5 bg-cream border border-olive-border rounded"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Support Email</label>
            <input
              type="email"
              value={form.clinic_email || ""}
              onChange={(e) => setForm({ ...form, clinic_email: e.target.value })}
              className="w-full px-3 py-1.5 bg-cream border border-olive-border rounded"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Support Hours</label>
            <input
              type="text"
              value={form.clinic_hours || ""}
              onChange={(e) => setForm({ ...form, clinic_hours: e.target.value })}
              className="w-full px-3 py-1.5 bg-cream border border-olive-border rounded"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card font-semibold"
          >
            Save Site Settings
          </button>
          {msg && <span className="text-sage-dark font-medium">{msg}</span>}
        </div>
      </form>
    </div>
  );
}
