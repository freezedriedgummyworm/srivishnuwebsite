"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2, Plus } from "lucide-react";

interface SimpleItem {
  id: string;
  name: string;
  slug: string;
}

interface CustomAttr {
  id: string;
  name: string;
  slug: string;
  values: { id: string; value: string; slug: string }[];
  cats: { category_id: string }[];
}

export default function AdminFiltersPage() {
  const [concerns, setConcerns] = useState<SimpleItem[]>([]);
  const [doshas, setDoshas] = useState<SimpleItem[]>([]);
  const [forms, setForms] = useState<SimpleItem[]>([]);
  const [brands, setBrands] = useState<SimpleItem[]>([]);
  const [customAttrs, setCustomAttrs] = useState<CustomAttr[]>([]);
  const [categories, setCategories] = useState<SimpleItem[]>([]);

  const [quickInputs, setQuickInputs] = useState<Record<string, string>>({});
  const [newAttrName, setNewAttrName] = useState("");
  const [newAttrCategories, setNewAttrCategories] = useState<string[]>([]);
  const [newValueMap, setNewValueMap] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/filters");
    if (res.ok) {
      const data = await res.json();
      setConcerns(data.concerns || []);
      setDoshas(data.doshas || []);
      setForms(data.forms || []);
      setBrands(data.brands || []);
      setCustomAttrs(data.customAttributes || []);
      setCategories(data.categories || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addSimple = async (kind: "concern" | "dosha" | "form" | "brand") => {
    const name = (quickInputs[kind] || "").trim();
    if (!name) return;
    await fetch("/api/admin/filters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, name }),
    });
    setQuickInputs((prev) => ({ ...prev, [kind]: "" }));
    load();
  };

  const deleteFilter = async (kind: string, id: string) => {
    await fetch(
      `/api/admin/filters?kind=${encodeURIComponent(kind)}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    load();
  };

  const createCustomAttr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAttrName.trim()) return;
    await fetch("/api/admin/filters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "custom_attribute",
        name: newAttrName.trim(),
        categoryIds: newAttrCategories,
      }),
    });
    setNewAttrName("");
    setNewAttrCategories([]);
    load();
  };

  const addCustomValue = async (attrId: string) => {
    const value = (newValueMap[attrId] || "").trim();
    if (!value) return;
    await fetch("/api/admin/filters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "custom_value",
        attribute_id: attrId,
        value,
      }),
    });
    setNewValueMap((prev) => ({ ...prev, [attrId]: "" }));
    load();
  };

  const toggleAttrCategory = async (attr: CustomAttr, categoryId: string) => {
    const current = attr.cats.map((c) => c.category_id);
    const next = current.includes(categoryId)
      ? current.filter((x) => x !== categoryId)
      : [...current, categoryId];
    await fetch("/api/admin/filters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "update_attribute_categories",
        attribute_id: attr.id,
        categoryIds: next,
      }),
    });
    load();
  };

  const renderSection = (
    title: string,
    kind: "concern" | "dosha" | "form" | "brand",
    items: SimpleItem[]
  ) => (
    <section className="bg-cream-card border border-olive-border rounded p-4 space-y-3 text-xs">
      <h2 className="font-serif text-base font-semibold border-b border-olive-border pb-1.5">
        {title}
      </h2>
      <div className="flex gap-2">
        <input
          type="text"
          value={quickInputs[kind] || ""}
          onChange={(e) =>
            setQuickInputs((prev) => ({ ...prev, [kind]: e.target.value }))
          }
          placeholder={`Add ${title.toLowerCase()}...`}
          className="flex-1 px-2.5 py-1.5 bg-cream border border-olive-border rounded"
        />
        <button
          type="button"
          onClick={() => addSimple(kind)}
          className="px-3 py-1.5 rounded bg-sage-dark text-cream-card font-semibold"
        >
          Add
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item.id}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-cream border border-olive-border rounded"
          >
            <span>{item.name}</span>
            <button
              type="button"
              onClick={() => deleteFilter(kind, item.id)}
              aria-label={`Delete ${item.name}`}
              className="text-red-700 hover:underline"
            >
              &times;
            </button>
          </span>
        ))}
      </div>
    </section>
  );

  return (
    <div className="space-y-5">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold border-b border-olive-border pb-2">
        Dynamic Filters &amp; Attributes Manager
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderSection("Health Concerns", "concern", concerns)}
        {renderSection("Doshas", "dosha", doshas)}
        {renderSection("Product Forms", "form", forms)}
        {renderSection("Brands", "brand", brands)}
      </div>

      {/* Custom Filter Attributes */}
      <section className="bg-cream-card border border-olive-border rounded p-4 space-y-4 text-xs">
        <h2 className="font-serif text-base font-semibold border-b border-olive-border pb-1.5">
          Custom Filter Types &amp; Category Assignments
        </h2>

        <form onSubmit={createCustomAttr} className="space-y-3 bg-cream p-3 border border-olive-border rounded">
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              required
              value={newAttrName}
              onChange={(e) => setNewAttrName(e.target.value)}
              placeholder="New filter type (e.g. Season, Potency, Age Group)"
              className="flex-1 min-w-[220px] px-2.5 py-1.5 bg-cream-card border border-olive-border rounded"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-sage-dark text-cream-card font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Filter Type</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-olive-muted">
              Restrict to categories (leave unchecked for all):
            </span>
            {categories.map((cat) => (
              <label key={cat.id} className="inline-flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={newAttrCategories.includes(cat.id)}
                  onChange={() =>
                    setNewAttrCategories((prev) =>
                      prev.includes(cat.id)
                        ? prev.filter((x) => x !== cat.id)
                        : [...prev, cat.id]
                    )
                  }
                />
                <span>{cat.name}</span>
              </label>
            ))}
          </div>
        </form>

        <div className="space-y-3">
          {customAttrs.map((attr) => (
            <div
              key={attr.id}
              className="p-3 bg-cream border border-olive-border rounded space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-serif text-sm font-semibold">{attr.name}</span>
                <button
                  type="button"
                  onClick={() => deleteFilter("custom_attribute", attr.id)}
                  className="inline-flex items-center gap-1 text-red-700 hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Filter</span>
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newValueMap[attr.id] || ""}
                  onChange={(e) =>
                    setNewValueMap((prev) => ({
                      ...prev,
                      [attr.id]: e.target.value,
                    }))
                  }
                  placeholder={`Add value for ${attr.name}...`}
                  className="px-2.5 py-1 bg-cream-card border border-olive-border rounded"
                />
                <button
                  type="button"
                  onClick={() => addCustomValue(attr.id)}
                  className="px-3 py-1 rounded bg-sage-dark text-cream-card font-semibold"
                >
                  Add Value
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {attr.values.map((v) => (
                  <span
                    key={v.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-cream-card border border-olive-border rounded"
                  >
                    <span>{v.value}</span>
                    <button
                      type="button"
                      onClick={() => deleteFilter("custom_value", v.id)}
                      className="text-red-700"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-olive-border/60">
                <span className="text-olive-muted">Applies to categories:</span>
                {categories.map((cat) => (
                  <label key={cat.id} className="inline-flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={attr.cats.some((c) => c.category_id === cat.id)}
                      onChange={() => toggleAttrCategory(attr, cat.id)}
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
