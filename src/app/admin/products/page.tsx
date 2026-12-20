"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Edit3, Upload, Download, FileUp } from "lucide-react";
import { formatINR } from "@/lib/format";

interface VariantRow {
  label: string;
  sku: string;
  price: number;
  mrp: number;
  stock: number;
  weight_grams: number;
  is_default: boolean;
}

interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  ingredients: string | null;
  dosage_usage: string | null;
  benefits: string | null;
  precautions: string | null;
  gst_percent: number;
  tags: string[];
  category_id: string | null;
  brand_id: string | null;
  form_id: string | null;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  is_active: boolean;
  variants: VariantRow[];
  images: { url: string }[];
  product_health_concerns: { concern_id: string }[];
  product_doshas: { dosha_id: string }[];
  product_filter_values: { value_id: string }[];
}

interface FilterMetaResponse {
  concerns: { id: string; name: string }[];
  doshas: { id: string; name: string }[];
  forms: { id: string; name: string }[];
  brands: { id: string; name: string }[];
  categories: { id: string; name: string }[];
  customAttributes: {
    id: string;
    name: string;
    values: { id: string; value: string }[];
  }[];
}

const emptyVariant = (): VariantRow => ({
  label: "100g",
  sku: "",
  price: 299,
  mrp: 350,
  stock: 20,
  weight_grams: 120,
  is_default: true,
});

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [meta, setMeta] = useState<FilterMetaResponse>({
    concerns: [],
    doshas: [],
    forms: [],
    brands: [],
    categories: [],
    customAttributes: [],
  });
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [description, setDescription] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [dosageUsage, setDosageUsage] = useState("");
  const [benefits, setBenefits] = useState("");
  const [precautions, setPrecautions] = useState("");
  const [gstPercent, setGstPercent] = useState(12);
  const [tagsText, setTagsText] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brandId, setBrandId] = useState("");
  const [formId, setFormId] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [variants, setVariants] = useState<VariantRow[]>([emptyVariant()]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [concernIds, setConcernIds] = useState<string[]>([]);
  const [doshaIds, setDoshaIds] = useState<string[]>([]);
  const [filterValueIds, setFilterValueIds] = useState<string[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [pRes, fRes] = await Promise.all([
      fetch("/api/admin/products"),
      fetch("/api/admin/filters"),
    ]);
    if (pRes.ok) {
      const pd = await pRes.json();
      setProducts(pd.products || []);
    }
    if (fRes.ok) {
      const fd = await fRes.json();
      setMeta({
        concerns: fd.concerns || [],
        doshas: fd.doshas || [],
        forms: fd.forms || [],
        brands: fd.brands || [],
        categories: fd.categories || [],
        customAttributes: fd.customAttributes || [],
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setShortDesc("");
    setDescription("");
    setIngredients("");
    setDosageUsage("");
    setBenefits("");
    setPrecautions("");
    setGstPercent(12);
    setTagsText("");
    setCategoryId("");
    setBrandId("");
    setFormId("");
    setIsFeatured(false);
    setIsBestSeller(false);
    setIsNewArrival(false);
    setIsActive(true);
    setVariants([emptyVariant()]);
    setImageUrls([]);
    setConcernIds([]);
    setDoshaIds([]);
    setFilterValueIds([]);
  };

  const openEdit = (p: AdminProductRow) => {
    setEditingId(p.id);
    setName(p.name);
    setSlug(p.slug);
    setShortDesc(p.short_description || "");
    setDescription(p.description || "");
    setIngredients(p.ingredients || "");
    setDosageUsage(p.dosage_usage || "");
    setBenefits(p.benefits || "");
    setPrecautions(p.precautions || "");
    setGstPercent(p.gst_percent ?? 12);
    setTagsText((p.tags || []).join(", "));
    setCategoryId(p.category_id || "");
    setBrandId(p.brand_id || "");
    setFormId(p.form_id || "");
    setIsFeatured(Boolean(p.is_featured));
    setIsBestSeller(Boolean(p.is_best_seller));
    setIsNewArrival(Boolean(p.is_new_arrival));
    setIsActive(p.is_active !== false);
    setVariants(
      p.variants?.length
        ? p.variants.map((v) => ({
            label: v.label,
            sku: v.sku || "",
            price: Number(v.price),
            mrp: Number(v.mrp),
            stock: Number(v.stock),
            weight_grams: Number(v.weight_grams ?? 100),
            is_default: Boolean(v.is_default),
          }))
        : [emptyVariant()]
    );
    setImageUrls((p.images || []).map((i) => i.url));
    setConcernIds((p.product_health_concerns || []).map((c) => c.concern_id));
    setDoshaIds((p.product_doshas || []).map((d) => d.dosha_id));
    setFilterValueIds((p.product_filter_values || []).map((f) => f.value_id));
    setShowForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "products");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setImageUrls((prev) => [...prev, data.url]);
      } else {
        setStatusMsg(data.error || "Image upload failed.");
      }
    }
    e.target.value = "";
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const payload = {
      id: editingId,
      name,
      slug,
      short_description: shortDesc,
      description,
      ingredients,
      dosage_usage: dosageUsage,
      benefits,
      precautions,
      gst_percent: gstPercent,
      tags: tagsText,
      category_id: categoryId || null,
      brand_id: brandId || null,
      form_id: formId || null,
      is_featured: isFeatured,
      is_best_seller: isBestSeller,
      is_new_arrival: isNewArrival,
      is_active: isActive,
      variants,
      imageUrls,
      concernIds,
      doshaIds,
      filterValueIds,
    };

    const res = await fetch("/api/admin/products", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "Save failed.");
      return;
    }

    setStatusMsg(editingId ? "Product updated." : "Product created.");
    setShowForm(false);
    resetForm();
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) loadData();
  };

  const handleCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = await fetch("/api/admin/products/csv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv: text }),
    });
    const data = await res.json();
    setStatusMsg(
      res.ok ? `Imported/updated ${data.imported} product(s).` : data.error || "CSV import failed."
    );
    e.target.value = "";
    loadData();
  };

  const toggleId = (list: string[], id: string, setter: (v: string[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-olive-border pb-2">
        <h1 className="font-serif text-xl sm:text-2xl font-semibold">
          Products &amp; Bulk CSV
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <a
            href="/api/admin/products/csv"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-cream-card border border-olive-border hover:bg-cream-muted font-medium"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </a>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-cream-card border border-olive-border hover:bg-cream-muted font-medium cursor-pointer">
            <FileUp className="w-3.5 h-3.5" />
            <span>Import CSV</span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvImport}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-sage-dark hover:bg-amber-accent text-cream-card font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showForm ? "Close Form" : "Add Product"}</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-2.5 rounded bg-cream-card border border-sage-dark text-xs font-medium">
          {statusMsg}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSave}
          className="bg-cream-card border border-olive-border rounded p-4 space-y-4 text-xs"
        >
          <h2 className="font-serif text-base font-semibold border-b border-olive-border pb-1.5">
            {editingId ? "Edit Product" : "Add New Ayurvedic Product"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Product Title *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">URL Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-from-title"
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              >
                <option value="">-- Select --</option>
                {meta.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Form</label>
              <select
                value={formId}
                onChange={(e) => setFormId(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              >
                <option value="">-- Select --</option>
                {meta.forms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Brand</label>
              <select
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              >
                <option value="">-- Select --</option>
                {meta.brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">GST %</label>
              <input
                type="number"
                min={0}
                max={28}
                value={gstPercent}
                onChange={(e) => setGstPercent(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Tags (comma-separated)</label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="rasayana, immunity, sleep"
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>Active</span>
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span>Featured</span>
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isBestSeller}
                onChange={(e) => setIsBestSeller(e.target.checked)}
              />
              <span>Best Seller</span>
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
              />
              <span>New Arrival</span>
            </label>
          </div>

          {/* Description Tabs Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Short Description</label>
              <input
                type="text"
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Full Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Ingredients</label>
              <textarea
                rows={3}
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">How to Use &amp; Dosage</label>
              <textarea
                rows={2}
                value={dosageUsage}
                onChange={(e) => setDosageUsage(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Benefits</label>
              <textarea
                rows={2}
                value={benefits}
                onChange={(e) => setBenefits(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Precautions</label>
              <textarea
                rows={2}
                value={precautions}
                onChange={(e) => setPrecautions(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
              />
            </div>
          </div>

          {/* Variants */}
          <div className="space-y-2 border-t border-olive-border pt-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Variants (Size/Pack, Price, MRP, Stock, SKU)</span>
              <button
                type="button"
                onClick={() =>
                  setVariants((prev) => [
                    ...prev,
                    { ...emptyVariant(), is_default: false, label: "200g" },
                  ])
                }
                className="px-2 py-1 rounded border border-olive-border bg-cream"
              >
                + Add Variant
              </button>
            </div>
            {variants.map((v, idx) => (
              <div key={idx} className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Pack (100g)"
                  value={v.label}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x))
                    )
                  }
                  className="px-2 py-1 bg-cream border border-olive-border rounded"
                />
                <input
                  type="text"
                  placeholder="SKU"
                  value={v.sku}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, sku: e.target.value } : x))
                    )
                  }
                  className="px-2 py-1 bg-cream border border-olive-border rounded"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={v.price}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, price: Number(e.target.value) } : x
                      )
                    )
                  }
                  className="px-2 py-1 bg-cream border border-olive-border rounded"
                />
                <input
                  type="number"
                  placeholder="MRP"
                  value={v.mrp}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, mrp: Number(e.target.value) } : x
                      )
                    )
                  }
                  className="px-2 py-1 bg-cream border border-olive-border rounded"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={v.stock}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, stock: Number(e.target.value) } : x
                      )
                    )
                  }
                  className="px-2 py-1 bg-cream border border-olive-border rounded"
                />
                <button
                  type="button"
                  onClick={() =>
                    setVariants((prev) =>
                      prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
                    )
                  }
                  className="text-red-700 hover:underline text-left"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Multiple Images */}
          <div className="space-y-2 border-t border-olive-border pt-3">
            <span className="font-semibold block">Product Images</span>
            <div className="flex flex-wrap gap-2 items-center">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-cream border border-olive-border cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload to Supabase Storage</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Or paste image URL"
                className="px-2.5 py-1.5 bg-cream border border-olive-border rounded flex-1 min-w-[200px]"
              />
              <button
                type="button"
                onClick={() => {
                  if (newImageUrl.trim()) {
                    setImageUrls((prev) => [...prev, newImageUrl.trim()]);
                    setNewImageUrl("");
                  }
                }}
                className="px-3 py-1.5 rounded bg-cream-muted border border-olive-border"
              >
                Add URL
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {imageUrls.map((url, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 px-2 py-1 bg-cream border border-olive-border rounded"
                >
                  <span className="max-w-[180px] truncate">{url}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setImageUrls((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-red-700"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Concerns, Doshas, Custom Filter Values */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-olive-border pt-3">
            <div>
              <p className="font-semibold mb-1.5">Health Concerns</p>
              <div className="flex flex-wrap gap-2">
                {meta.concerns.map((c) => (
                  <label key={c.id} className="inline-flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={concernIds.includes(c.id)}
                      onChange={() => toggleId(concernIds, c.id, setConcernIds)}
                    />
                    <span>{c.name}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="font-semibold mb-1.5">Doshas</p>
              <div className="flex flex-wrap gap-2">
                {meta.doshas.map((d) => (
                  <label key={d.id} className="inline-flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={doshaIds.includes(d.id)}
                      onChange={() => toggleId(doshaIds, d.id, setDoshaIds)}
                    />
                    <span>{d.name}</span>
                  </label>
                ))}
              </div>
            </div>
            {meta.customAttributes.map((attr) => (
              <div key={attr.id}>
                <p className="font-semibold mb-1.5">{attr.name}</p>
                <div className="flex flex-wrap gap-2">
                  {attr.values.map((val) => (
                    <label key={val.id} className="inline-flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={filterValueIds.includes(val.id)}
                        onChange={() =>
                          toggleId(filterValueIds, val.id, setFilterValueIds)
                        }
                      />
                      <span>{val.value}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="px-4 py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card font-semibold"
            >
              {editingId ? "Save Changes" : "Create Product"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="px-4 py-2 rounded border border-olive-border bg-cream"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Products Table */}
      <div className="bg-cream-card border border-olive-border rounded overflow-x-auto">
        {loading ? (
          <p className="p-4 text-xs text-olive-muted">Loading products...</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-cream-muted border-b border-olive-border">
              <tr>
                <th className="p-2.5">Product</th>
                <th className="p-2.5">Variants</th>
                <th className="p-2.5">Price</th>
                <th className="p-2.5">Stock</th>
                <th className="p-2.5">Status</th>
                <th className="p-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-olive-border">
              {products.map((p) => {
                const defVar = p.variants?.[0];
                const totalStock = (p.variants || []).reduce(
                  (s, v) => s + Number(v.stock || 0),
                  0
                );
                return (
                  <tr key={p.id} className="hover:bg-cream">
                    <td className="p-2.5 font-medium">
                      <div>{p.name}</div>
                      <div className="text-[11px] text-olive-muted">{p.slug}</div>
                    </td>
                    <td className="p-2.5">{p.variants?.length || 0}</td>
                    <td className="p-2.5">
                      {defVar ? formatINR(Number(defVar.price)) : "-"}
                    </td>
                    <td className="p-2.5">{totalStock}</td>
                    <td className="p-2.5">
                      {p.is_active ? "Active" : "Hidden"}
                    </td>
                    <td className="p-2.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="inline-flex items-center gap-1 text-sage-dark hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="inline-flex items-center gap-1 text-red-700 hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
