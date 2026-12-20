import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/supabase/auth";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const [concerns, doshas, forms, brands, attrs, categories] = await Promise.all([
    auth.db.from("health_concerns").select("*").order("display_order"),
    auth.db.from("doshas").select("*").order("display_order"),
    auth.db.from("product_forms").select("*").order("display_order"),
    auth.db.from("brands").select("*").order("name"),
    auth.db
      .from("filter_attributes")
      .select(
        "*, values:filter_attribute_values(*), cats:filter_attribute_categories(category_id)"
      )
      .order("display_order"),
    auth.db.from("categories").select("id, name, slug").order("display_order"),
  ]);

  return NextResponse.json({
    concerns: concerns.data || [],
    doshas: doshas.data || [],
    forms: forms.data || [],
    brands: brands.data || [],
    customAttributes: attrs.data || [],
    categories: categories.data || [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const kind = String(body.kind || "");

  const toSlug = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  if (kind === "concern" || kind === "dosha" || kind === "form" || kind === "brand") {
    const name = String(body.name || "").trim();
    if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
    const slug = toSlug(body.slug || name);
    const table =
      kind === "concern"
        ? "health_concerns"
        : kind === "dosha"
        ? "doshas"
        : kind === "form"
        ? "product_forms"
        : "brands";

    const { data, error } = await auth.db
      .from(table)
      .insert({ name, slug })
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ item: data });
  }

  if (kind === "custom_attribute") {
    const name = String(body.name || "").trim();
    if (!name) return NextResponse.json({ error: "Filter type name is required." }, { status: 400 });
    const slug = toSlug(body.slug || name);
    const { data: attr, error } = await auth.db
      .from("filter_attributes")
      .insert({ name, slug, display_order: Number(body.display_order ?? 0) })
      .select("*")
      .single();

    if (error || !attr) {
      return NextResponse.json({ error: error?.message || "Failed" }, { status: 500 });
    }

    if (Array.isArray(body.categoryIds) && body.categoryIds.length > 0) {
      await auth.db.from("filter_attribute_categories").insert(
        body.categoryIds.map((cid: string) => ({
          attribute_id: attr.id,
          category_id: cid,
        }))
      );
    }

    return NextResponse.json({ item: attr });
  }

  if (kind === "custom_value") {
    const attributeId = String(body.attribute_id || "").trim();
    const value = String(body.value || "").trim();
    if (!attributeId || !value) {
      return NextResponse.json({ error: "Attribute and value are required." }, { status: 400 });
    }
    const { data, error } = await auth.db
      .from("filter_attribute_values")
      .insert({ attribute_id: attributeId, value, slug: toSlug(value) })
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ item: data });
  }

  if (kind === "update_attribute_categories") {
    const attributeId = String(body.attribute_id || "").trim();
    const categoryIds = Array.isArray(body.categoryIds) ? body.categoryIds : [];
    await auth.db
      .from("filter_attribute_categories")
      .delete()
      .eq("attribute_id", attributeId);
    if (categoryIds.length > 0) {
      await auth.db.from("filter_attribute_categories").insert(
        categoryIds.map((cid: string) => ({
          attribute_id: attributeId,
          category_id: cid,
        }))
      );
    }
    return NextResponse.json({ updated: true });
  }

  return NextResponse.json({ error: "Invalid filter kind." }, { status: 400 });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind");
  const id = searchParams.get("id");
  if (!kind || !id) return NextResponse.json({ error: "Missing kind/id." }, { status: 400 });

  const tableMap: Record<string, string> = {
    concern: "health_concerns",
    dosha: "doshas",
    form: "product_forms",
    brand: "brands",
    custom_attribute: "filter_attributes",
    custom_value: "filter_attribute_values",
  };
  const table = tableMap[kind];
  if (!table) return NextResponse.json({ error: "Invalid kind." }, { status: 400 });

  const { error } = await auth.db.from(table).delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ deleted: true });
}
