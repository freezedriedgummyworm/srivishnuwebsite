"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { CatalogFiltersMeta, Product, ProductSearchParams } from "@/types/store";
import { ProductCard } from "@/components/ProductCard";
import { formatINR } from "@/lib/format";

interface ProductCatalogClientProps {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
  meta: CatalogFiltersMeta;
  initialParams: ProductSearchParams;
}

export function ProductCatalogClient({
  products,
  total,
  page,
  totalPages,
  meta,
  initialParams,
}: ProductCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [maxPriceSlider, setMaxPriceSlider] = useState<number>(
    initialParams.maxPrice ?? meta.priceRange.max
  );

  const updateFilter = (key: string, value?: string | number | boolean) => {
    const next = new URLSearchParams(searchParams.toString());
    if (value === undefined || value === "" || value === false) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== "page") {
      next.delete("page");
    }
    const qs = next.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const clearAllFilters = () => {
    router.push("/products");
  };

  const activeChips: { label: string; key: string }[] = [];
  if (initialParams.q) activeChips.push({ label: `Search: "${initialParams.q}"`, key: "q" });
  if (initialParams.category) {
    const c = meta.categories.find((x) => x.slug === initialParams.category);
    activeChips.push({ label: `Category: ${c?.name || initialParams.category}`, key: "category" });
  }
  if (initialParams.concern) {
    const c = meta.concerns.find((x) => x.slug === initialParams.concern);
    activeChips.push({ label: `Concern: ${c?.name || initialParams.concern}`, key: "concern" });
  }
  if (initialParams.dosha) {
    const d = meta.doshas.find((x) => x.slug === initialParams.dosha);
    activeChips.push({ label: `Dosha: ${d?.name || initialParams.dosha}`, key: "dosha" });
  }
  if (initialParams.form) {
    const f = meta.forms.find((x) => x.slug === initialParams.form);
    activeChips.push({ label: `Form: ${f?.name || initialParams.form}`, key: "form" });
  }
  if (initialParams.brand) {
    const b = meta.brands.find((x) => x.slug === initialParams.brand);
    activeChips.push({ label: `Brand: ${b?.name || initialParams.brand}`, key: "brand" });
  }
  if (initialParams.maxPrice !== undefined) {
    activeChips.push({
      label: `Max Price: ${formatINR(initialParams.maxPrice)}`,
      key: "maxPrice",
    });
  }
  if (initialParams.minRating !== undefined) {
    activeChips.push({ label: `${initialParams.minRating}★ & above`, key: "minRating" });
  }
  if (initialParams.minDiscount !== undefined) {
    activeChips.push({ label: `${initialParams.minDiscount}%+ off`, key: "minDiscount" });
  }
  if (initialParams.inStockOnly) {
    activeChips.push({ label: "In Stock Only", key: "inStockOnly" });
  }
  if (initialParams.attr) {
    for (const [attrSlug, valSlug] of Object.entries(initialParams.attr)) {
      const attrDef = meta.customAttributes.find((a) => a.slug === attrSlug);
      const valDef = attrDef?.values.find((v) => v.slug === valSlug);
      if (attrDef && valDef) {
        activeChips.push({
          label: `${attrDef.name}: ${valDef.value}`,
          key: `attr_${attrSlug}`,
        });
      }
    }
  }

  const selectedCategoryObj = meta.categories.find(
    (c) => c.slug === initialParams.category
  );
  const visibleCustomAttrs = meta.customAttributes.filter(
    (attr) =>
      attr.values.length > 0 &&
      (attr.category_ids.length === 0 ||
        (selectedCategoryObj && attr.category_ids.includes(selectedCategoryObj.id)))
  );

  const sidebarContent = (
    <div className="space-y-4 text-xs">
      {/* Category */}
      <div className="border-b border-olive-border pb-3">
        <h3 className="font-serif text-sm font-semibold text-olive-text mb-2">
          Category
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => updateFilter("category", undefined)}
            className={`block w-full text-left py-0.5 ${
              !initialParams.category ? "font-bold text-sage-dark" : "text-olive-text hover:text-sage-dark"
            }`}
          >
            All Categories
          </button>
          {meta.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                updateFilter(
                  "category",
                  initialParams.category === cat.slug ? undefined : cat.slug
                )
              }
              className={`block w-full text-left py-0.5 ${
                initialParams.category === cat.slug
                  ? "font-bold text-sage-dark"
                  : "text-olive-text hover:text-sage-dark"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range Slider */}
      <div className="border-b border-olive-border pb-3">
        <div className="flex items-center justify-between mb-1.5">
          <h3 className="font-serif text-sm font-semibold text-olive-text">
            Price Range
          </h3>
          <span className="font-semibold text-sage-dark">
            Up to {formatINR(maxPriceSlider)}
          </span>
        </div>
        <input
          type="range"
          min={meta.priceRange.min}
          max={meta.priceRange.max}
          step={10}
          value={maxPriceSlider}
          onChange={(e) => setMaxPriceSlider(Number(e.target.value))}
          onMouseUp={() => updateFilter("maxPrice", maxPriceSlider)}
          onTouchEnd={() => updateFilter("maxPrice", maxPriceSlider)}
          aria-label="Maximum price"
          className="w-full accent-sage-dark"
        />
        <div className="flex items-center justify-between text-[11px] text-olive-muted mt-1">
          <span>{formatINR(meta.priceRange.min)}</span>
          <button
            type="button"
            onClick={() => updateFilter("maxPrice", maxPriceSlider)}
            className="px-2 py-0.5 bg-cream border border-olive-border rounded text-olive-text hover:bg-cream-muted"
          >
            Apply
          </button>
          <span>{formatINR(meta.priceRange.max)}</span>
        </div>
      </div>

      {/* Health Concern */}
      <div className="border-b border-olive-border pb-3">
        <h3 className="font-serif text-sm font-semibold text-olive-text mb-2">
          Health Concern
        </h3>
        <div className="space-y-1">
          {meta.concerns.map((c) => (
            <label key={c.id} className="flex items-center gap-2 cursor-pointer py-0.5">
              <input
                type="radio"
                name="concern"
                checked={initialParams.concern === c.slug}
                onChange={() => {}}
                onClick={() =>
                  updateFilter(
                    "concern",
                    initialParams.concern === c.slug ? undefined : c.slug
                  )
                }
                className="accent-sage-dark"
              />
              <span>{c.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Dosha */}
      <div className="border-b border-olive-border pb-3">
        <h3 className="font-serif text-sm font-semibold text-olive-text mb-2">
          Dosha
        </h3>
        <div className="space-y-1">
          {meta.doshas.map((d) => (
            <label key={d.id} className="flex items-center gap-2 cursor-pointer py-0.5">
              <input
                type="radio"
                name="dosha"
                checked={initialParams.dosha === d.slug}
                onChange={() => {}}
                onClick={() =>
                  updateFilter(
                    "dosha",
                    initialParams.dosha === d.slug ? undefined : d.slug
                  )
                }
                className="accent-sage-dark"
              />
              <span>{d.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Product Form */}
      <div className="border-b border-olive-border pb-3">
        <h3 className="font-serif text-sm font-semibold text-olive-text mb-2">
          Formulation Type
        </h3>
        <div className="space-y-1">
          {meta.forms.map((f) => (
            <label key={f.id} className="flex items-center gap-2 cursor-pointer py-0.5">
              <input
                type="radio"
                name="form"
                checked={initialParams.form === f.slug}
                onChange={() => {}}
                onClick={() =>
                  updateFilter(
                    "form",
                    initialParams.form === f.slug ? undefined : f.slug
                  )
                }
                className="accent-sage-dark"
              />
              <span>{f.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div className="border-b border-olive-border pb-3">
        <h3 className="font-serif text-sm font-semibold text-olive-text mb-2">
          Brand
        </h3>
        <div className="space-y-1">
          {meta.brands.map((b) => (
            <label key={b.id} className="flex items-center gap-2 cursor-pointer py-0.5">
              <input
                type="radio"
                name="brand"
                checked={initialParams.brand === b.slug}
                onChange={() => {}}
                onClick={() =>
                  updateFilter(
                    "brand",
                    initialParams.brand === b.slug ? undefined : b.slug
                  )
                }
                className="accent-sage-dark"
              />
              <span>{b.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Customer Rating */}
      <div className="border-b border-olive-border pb-3">
        <h3 className="font-serif text-sm font-semibold text-olive-text mb-2">
          Customer Rating
        </h3>
        <div className="space-y-1">
          {[4, 3].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() =>
                updateFilter(
                  "minRating",
                  initialParams.minRating === r ? undefined : r
                )
              }
              className={`block w-full text-left py-0.5 ${
                initialParams.minRating === r
                  ? "font-bold text-sage-dark"
                  : "hover:text-sage-dark"
              }`}
            >
              {r} Stars &amp; Up
            </button>
          ))}
        </div>
      </div>

      {/* Discount */}
      <div className="border-b border-olive-border pb-3">
        <h3 className="font-serif text-sm font-semibold text-olive-text mb-2">
          Discount
        </h3>
        <div className="space-y-1">
          {[10, 15, 20].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() =>
                updateFilter(
                  "minDiscount",
                  initialParams.minDiscount === d ? undefined : d
                )
              }
              className={`block w-full text-left py-0.5 ${
                initialParams.minDiscount === d
                  ? "font-bold text-sage-dark"
                  : "hover:text-sage-dark"
              }`}
            >
              {d}% Off or more
            </button>
          ))}
        </div>
      </div>

      {/* Custom Admin-Defined Attributes */}
      {visibleCustomAttrs.map((attr) => (
        <div key={attr.id} className="border-b border-olive-border pb-3">
          <h3 className="font-serif text-sm font-semibold text-olive-text mb-2">
            {attr.name}
          </h3>
          <div className="space-y-1">
            {attr.values.map((val) => {
              const activeVal = initialParams.attr?.[attr.slug];
              return (
                <label key={val.id} className="flex items-center gap-2 cursor-pointer py-0.5">
                  <input
                    type="radio"
                    name={`attr_${attr.slug}`}
                    checked={activeVal === val.slug}
                    onChange={() => {}}
                    onClick={() =>
                      updateFilter(
                        `attr_${attr.slug}`,
                        activeVal === val.slug ? undefined : val.slug
                      )
                    }
                    className="accent-sage-dark"
                  />
                  <span>{val.value}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}

      {/* Availability */}
      <div>
        <h3 className="font-serif text-sm font-semibold text-olive-text mb-2">
          Availability
        </h3>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(initialParams.inStockOnly)}
            onChange={(e) => updateFilter("inStockOnly", e.target.checked)}
            className="accent-sage-dark"
          />
          <span>Exclude Out of Stock</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4">
      {/* Top Toolbar */}
      <div className="bg-cream-card border border-olive-border rounded p-3 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-olive-border bg-cream text-xs font-semibold"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>
          <p className="text-xs sm:text-sm text-olive-text">
            Showing <span className="font-semibold">{products.length}</span> of{" "}
            <span className="font-semibold">{total}</span> formulations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-xs text-olive-muted hidden sm:inline">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={initialParams.sort || "bestseller"}
            onChange={(e) => updateFilter("sort", e.target.value)}
            className="text-xs px-2.5 py-1.5 bg-cream border border-olive-border rounded text-olive-text"
          >
            <option value="bestseller">Best Sellers</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Avg. Customer Review</option>
            <option value="discount">Highest Discount</option>
            <option value="newest">Newest Arrivals</option>
          </select>

          <div className="flex items-center border border-olive-border rounded overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`p-1.5 ${
                viewMode === "grid"
                  ? "bg-sage-dark text-cream-card"
                  : "bg-cream text-olive-text"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`p-1.5 ${
                viewMode === "list"
                  ? "bg-sage-dark text-cream-card"
                  : "bg-cream text-olive-text"
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => updateFilter(chip.key, undefined)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-cream-card border border-olive-border text-xs text-olive-text hover:bg-cream-muted"
            >
              <span>{chip.label}</span>
              <X className="w-3 h-3 text-olive-muted" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-sage-dark hover:text-amber-accent underline underline-offset-2 ml-1"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Grid: Sidebar + Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-cream-card border border-olive-border rounded p-4">
          {sidebarContent}
        </aside>

        <div className="lg:col-span-9">
          {products.length === 0 ? (
            <div className="bg-cream-card border border-olive-border rounded p-8 text-center space-y-3">
              <p className="font-serif text-base font-semibold">
                No Ayurvedic products match these filters.
              </p>
              <p className="text-xs text-olive-muted">
                Try clearing a filter or adjusting your price range.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-4 py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} layout="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} layout="list" />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateFilter("page", page - 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-olive-border bg-cream-card text-xs disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <span className="text-xs text-olive-muted px-2">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => updateFilter("page", page + 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-olive-border bg-cream-card text-xs disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-olive-text/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-cream-card h-full overflow-y-auto p-4 border-r border-olive-border z-10">
            <div className="flex items-center justify-between border-b border-olive-border pb-2 mb-3">
              <span className="font-serif text-base font-semibold">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}
    </div>
  );
}
