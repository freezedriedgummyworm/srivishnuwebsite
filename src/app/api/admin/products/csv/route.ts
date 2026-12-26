import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/supabase/auth";

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { data: products, error } = await auth.db
    .from("products")
    .select(
      "*, category:categories(slug), brand:brands(slug), form:product_forms(slug), variants:product_variants(*)"
    )
    .order("name");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const headers = [
    "name",
    "slug",
    "category_slug",
    "brand_slug",
    "form_slug",
    "gst_percent",
    "variant_label",
    "sku",
    "price",
    "mrp",
    "stock",
    "short_description",
    "ingredients",
    "dosage_usage",
    "is_best_seller",
    "is_new_arrival",
    "is_active",
  ];

  const rows = (products || []).map((p) => {
    const v =
      (p.variants as Record<string, unknown>[])?.find((x) => x.is_default) ||
      (p.variants as Record<string, unknown>[])?.[0];
    return [
      p.name,
      p.slug,
      (p.category as { slug?: string } | null)?.slug || "",
      (p.brand as { slug?: string } | null)?.slug || "",
      (p.form as { slug?: string } | null)?.slug || "",
      p.gst_percent ?? 12,
      v?.label || "100g",
      v?.sku || "",
      v?.price ?? 0,
      v?.mrp ?? 0,
      v?.stock ?? 0,
      p.short_description || "",
      p.ingredients || "",
      p.dosage_usage || "",
      p.is_best_seller ? "true" : "false",
      p.is_new_arrival ? "true" : "false",
      p.is_active !== false ? "true" : "false",
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  const csv = [headers.join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ayurvedic-products.csv"',
    },
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const csvText = String(body.csv || "").trim();
    if (!csvText) {
      return NextResponse.json({ error: "CSV text is empty." }, { status: 400 });
    }

    const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      return NextResponse.json(
        { error: "CSV must include header row and at least one product row." },
        { status: 400 }
      );
    }

    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());

    const [{ data: cats }, { data: brands }, { data: forms }] = await Promise.all([
      auth.db.from("categories").select("id, slug"),
      auth.db.from("brands").select("id, slug"),
      auth.db.from("product_forms").select("id, slug"),
    ]);

    const catMap = new Map((cats || []).map((c) => [c.slug, c.id]));
    const brandMap = new Map((brands || []).map((b) => [b.slug, b.id]));
    const formMap = new Map((forms || []).map((f) => [f.slug, f.id]));

    let imported = 0;

    for (let i = 1; i < lines.length; i++) {
      const cells = parseCsvLine(lines[i]);
      const row: Record<string, string> = {};
      headers.forEach((h, idx) => {
        row[h] = cells[idx] ?? "";
      });

      const name = row.name?.trim();
      if (!name) continue;
      const slug =
        row.slug?.trim() ||
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");

      const { data: upserted } = await auth.db
        .from("products")
        .upsert(
          {
            name,
            slug,
            category_id: catMap.get(row.category_slug) || null,
            brand_id: brandMap.get(row.brand_slug) || null,
            form_id: formMap.get(row.form_slug) || null,
            gst_percent: Number(row.gst_percent || 12),
            short_description: row.short_description || null,
            ingredients: row.ingredients || null,
            dosage_usage: row.dosage_usage || null,
            is_best_seller: row.is_best_seller === "true",
            is_new_arrival: row.is_new_arrival === "true",
            is_active: row.is_active !== "false",
          },
          { onConflict: "slug" }
        )
        .select("id")
        .single();

      if (upserted) {
        const price = Math.max(0, Number(row.price || 0));
        const mrp = Math.max(price, Number(row.mrp || price));
        const stock = Math.max(0, Math.floor(Number(row.stock || 0)));
        const label = row.variant_label || "Standard";
        const sku = row.sku || null;

        await auth.db
          .from("product_variants")
          .upsert(
            {
              product_id: upserted.id,
              label,
              sku,
              price,
              mrp,
              stock,
              is_default: true,
            },
            { onConflict: "sku" }
          );
        imported++;
      }
    }

    revalidatePath("/", "layout");
    revalidatePath("/products");
    return NextResponse.json({ imported });
  } catch {
    return NextResponse.json({ error: "Failed to import CSV." }, { status: 400 });
  }
}
