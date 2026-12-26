"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit3, Trash2, Upload } from "lucide-react";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: string | null;
  display_order: number;
  is_active: boolean;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [parentId, setParentId] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/categories");
    if (res.ok) {
      const data = await res.json();
      setCategories(data.categories || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setParentId("");
    setImageUrl("");
    setDisplayOrder(0);
  };

  const startEdit = (cat: CategoryRow) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setParentId(cat.parent_id || "");
    setImageUrl(cat.image_url || "");
    setDisplayOrder(cat.display_order);
    setMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    const nextSlug =
      slug.trim() ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const res = await fetch("/api/admin/categories", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingId,
        name,
        slug: nextSlug,
        parent_id: parentId || null,
        image_url: imageUrl || null,
        display_order: displayOrder,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed to save category.");
    } else {
      setMsg(editingId ? "Category updated." : "Category created.");
      resetForm();
      load();
    }
  };

  const handleOrderChange = async (cat: CategoryRow, nextOrder: number) => {
    await fetch("/api/admin/categories", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...cat, display_order: nextOrder }),
    });
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    await fetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (editingId === id) resetForm();
    load();
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "categories");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) setImageUrl(data.url);
  };

  return (
    <div className="space-y-5">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold border-b border-olive-border pb-2">
        Categories &amp; Sub-Categories
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-cream-card border border-olive-border rounded p-4 space-y-3 text-xs"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-base font-semibold">
            {editingId ? "Rename / Edit Category" : "Add Category / Sub-Category"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-olive-muted hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Category Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <input
            type="text"
            placeholder="Slug (optional)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          >
            <option value="">Top-Level Category</option>
            {categories
              .filter((c) => !c.parent_id && c.id !== editingId)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  Sub-category of: {c.name}
                </option>
              ))}
          </select>
          <input
            type="number"
            placeholder="Order"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value))}
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cream border border-olive-border rounded cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Image</span>
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
          <input
            type="text"
            placeholder="Image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="flex-1 min-w-[200px] px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <button
            type="submit"
            className="px-4 py-1.5 rounded bg-sage-dark hover:bg-amber-accent text-cream-card font-semibold"
          >
            {editingId ? "Save Category" : "Create Category"}
          </button>
        </div>
        {msg && <p className="text-sage-dark font-medium">{msg}</p>}
      </form>

      <div className="bg-cream-card border border-olive-border rounded overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-cream-muted border-b border-olive-border">
            <tr>
              <th className="p-2.5">Name</th>
              <th className="p-2.5">Parent</th>
              <th className="p-2.5">Order</th>
              <th className="p-2.5">Image</th>
              <th className="p-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-olive-border">
            {categories.map((cat) => {
              const parent = categories.find((c) => c.id === cat.parent_id);
              return (
                <tr key={cat.id}>
                  <td className="p-2.5 font-medium">
                    {cat.name}{" "}
                    <span className="text-[11px] text-olive-muted">({cat.slug})</span>
                  </td>
                  <td className="p-2.5">{parent ? parent.name : "Top Level"}</td>
                  <td className="p-2.5">
                    <input
                      type="number"
                      defaultValue={cat.display_order}
                      onBlur={(e) =>
                        handleOrderChange(cat, Number(e.target.value))
                      }
                      className="w-16 px-2 py-1 bg-cream border border-olive-border rounded"
                    />
                  </td>
                  <td className="p-2.5 max-w-[160px] truncate">
                    {cat.image_url || "-"}
                  </td>
                  <td className="p-2.5 text-right space-x-3">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="inline-flex items-center gap-1 text-sage-dark hover:underline"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Rename / Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id)}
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
      </div>
    </div>
  );
}
