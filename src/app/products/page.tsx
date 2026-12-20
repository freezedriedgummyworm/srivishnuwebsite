import React, { Suspense } from "react";
import { getCatalogFiltersMeta, searchProducts } from "@/lib/data/catalog";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";
import { ProductSearchParams } from "@/types/store";

export const dynamic = "force-dynamic";

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function strParam(val: string | string[] | undefined): string | undefined {
  return typeof val === "string" ? val : undefined;
}

function numParam(val: string | string[] | undefined): number | undefined {
  if (typeof val !== "string" || !val.trim()) return undefined;
  const n = Number(val);
  return Number.isNaN(n) ? undefined : n;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const sp = await searchParams;
  const attrFilters: Record<string, string> = {};
  for (const [key, value] of Object.entries(sp)) {
    if (key.startsWith("attr_") && typeof value === "string" && value.trim()) {
      attrFilters[key.replace("attr_", "")] = value;
    }
  }

  const parsed: ProductSearchParams = {
    q: strParam(sp.q),
    category: strParam(sp.category),
    concern: strParam(sp.concern),
    dosha: strParam(sp.dosha),
    form: strParam(sp.form),
    brand: strParam(sp.brand),
    attr: attrFilters,
    minPrice: numParam(sp.minPrice),
    maxPrice: numParam(sp.maxPrice),
    minRating: numParam(sp.minRating),
    minDiscount: numParam(sp.minDiscount),
    inStockOnly: strParam(sp.inStockOnly) === "true",
    sort: strParam(sp.sort) || "bestseller",
    page: numParam(sp.page) || 1,
    limit: 12,
  };

  const [meta, result] = await Promise.all([
    getCatalogFiltersMeta(),
    searchProducts(parsed),
  ]);

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-8 text-sm text-olive-muted">
          Loading products...
        </div>
      }
    >
      <ProductCatalogClient
        products={result.products}
        total={result.total}
        page={result.page}
        totalPages={result.totalPages}
        meta={meta}
        initialParams={parsed}
      />
    </Suspense>
  );
}
