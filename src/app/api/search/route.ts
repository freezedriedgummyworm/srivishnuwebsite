import { NextRequest, NextResponse } from "next/server";
import { searchProducts } from "@/lib/data/catalog";
import { getDefaultVariant, getPrimaryImage } from "@/lib/format";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || undefined;

  if (!q.trim()) {
    return NextResponse.json({ suggestions: [] });
  }

  const result = await searchProducts({
    q,
    category: category && category !== "all" ? category : undefined,
    limit: 6,
    page: 1,
  });

  const suggestions = result.products.map((p) => {
    const v = getDefaultVariant(p);
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      form: p.form?.name || "",
      price: v?.price ?? 0,
      mrp: v?.mrp ?? 0,
      imageUrl: getPrimaryImage(p),
    };
  });

  return NextResponse.json({ suggestions });
}
