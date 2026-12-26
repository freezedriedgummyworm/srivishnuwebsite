import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/supabase/auth";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.db
    .from("products")
    .select(
      `
      *,
      category:categories(id, name, slug),
      brand:brands(id, name, slug),
      form:product_forms(id, name, slug),
      variants:product_variants(*),
      images:product_images(*),
      product_health_concerns(concern_id),
      product_doshas(dosha_id),
      product_filter_values(value_id)
    `
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ products: data || [] });
}

interface VariantPayload {
  id?: string;
  label: string;
  sku?: string;
  price: number;
  mrp: number;
  stock: number;
  weight_grams?: number;
  is_default?: boolean;
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const slug =
      String(body.slug || "").trim() ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    if (!name || !slug) {
      return NextResponse.json({ error: "Product name and slug are required." }, { status: 400 });
    }

    const tags = Array.isArray(body.tags)
      ? body.tags.map(String)
      : String(body.tags || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const { data: created, error: insertError } = await auth.db
      .from("products")
      .insert({
        name,
        slug,
        short_description: body.short_description || null,
        description: body.description || null,
        ingredients: body.ingredients || null,
        dosage_usage: body.dosage_usage || null,
        benefits: body.benefits || null,
        precautions: body.precautions || null,
        gst_percent: Number(body.gst_percent ?? 12),
        tags,
        category_id: body.category_id || null,
        brand_id: body.brand_id || null,
        form_id: body.form_id || null,
        is_featured: Boolean(body.is_featured),
        is_best_seller: Boolean(body.is_best_seller),
        is_new_arrival: Boolean(body.is_new_arrival),
        is_active: body.is_active !== false,
      })
      .select("id")
      .single();

    if (insertError || !created) {
      return NextResponse.json(
        { error: insertError?.message || "Failed to create product." },
        { status: 500 }
      );
    }

    const variants = (Array.isArray(body.variants) ? body.variants : []) as VariantPayload[];
    if (variants.length > 0) {
      await auth.db.from("product_variants").insert(
        variants.map((v, idx) => ({
          product_id: created.id,
          label: String(v.label || "Standard").trim(),
          sku: v.sku ? String(v.sku).trim() : null,
          price: Math.max(0, Number(v.price || 0)),
          mrp: Math.max(0, Number(v.mrp || v.price || 0)),
          stock: Math.max(0, Math.floor(Number(v.stock || 0))),
          weight_grams: Math.max(0, Math.floor(Number(v.weight_grams || 100))),
          is_default: idx === 0 ? true : Boolean(v.is_default),
          display_order: idx,
        }))
      );
    }

    const imageUrls = Array.isArray(body.imageUrls)
      ? body.imageUrls.map(String).filter(Boolean)
      : [];
    if (imageUrls.length > 0) {
      await auth.db.from("product_images").insert(
        imageUrls.map((url: string, idx: number) => ({
          product_id: created.id,
          url,
          alt_text: name,
          display_order: idx,
        }))
      );
    }

    if (Array.isArray(body.concernIds) && body.concernIds.length > 0) {
      await auth.db.from("product_health_concerns").insert(
        body.concernIds.map((cid: string) => ({
          product_id: created.id,
          concern_id: cid,
        }))
      );
    }

    if (Array.isArray(body.doshaIds) && body.doshaIds.length > 0) {
      await auth.db.from("product_doshas").insert(
        body.doshaIds.map((did: string) => ({
          product_id: created.id,
          dosha_id: did,
        }))
      );
    }

    if (Array.isArray(body.filterValueIds) && body.filterValueIds.length > 0) {
      await auth.db.from("product_filter_values").insert(
        body.filterValueIds.map((vid: string) => ({
          product_id: created.id,
          value_id: vid,
        }))
      );
    }

    revalidatePath("/", "layout");
    revalidatePath("/products");
    return NextResponse.json({ id: created.id });
  } catch {
    return NextResponse.json({ error: "Invalid product payload." }, { status: 400 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const id = String(body.id || "").trim();
    const name = String(body.name || "").trim();
    if (!id || !name) {
      return NextResponse.json({ error: "Product id and name are required." }, { status: 400 });
    }

    const tags = Array.isArray(body.tags)
      ? body.tags.map(String)
      : String(body.tags || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const { error: updateError } = await auth.db
      .from("products")
      .update({
        name,
        slug: String(body.slug || "").trim(),
        short_description: body.short_description || null,
        description: body.description || null,
        ingredients: body.ingredients || null,
        dosage_usage: body.dosage_usage || null,
        benefits: body.benefits || null,
        precautions: body.precautions || null,
        gst_percent: Number(body.gst_percent ?? 12),
        tags,
        category_id: body.category_id || null,
        brand_id: body.brand_id || null,
        form_id: body.form_id || null,
        is_featured: Boolean(body.is_featured),
        is_best_seller: Boolean(body.is_best_seller),
        is_new_arrival: Boolean(body.is_new_arrival),
        is_active: body.is_active !== false,
      })
      .eq("id", id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    if (Array.isArray(body.variants)) {
      await auth.db.from("product_variants").delete().eq("product_id", id);
      const variants = body.variants as VariantPayload[];
      if (variants.length > 0) {
        await auth.db.from("product_variants").insert(
          variants.map((v, idx) => ({
            product_id: id,
            label: String(v.label || "Standard").trim(),
            sku: v.sku ? String(v.sku).trim() : null,
            price: Math.max(0, Number(v.price || 0)),
            mrp: Math.max(0, Number(v.mrp || v.price || 0)),
            stock: Math.max(0, Math.floor(Number(v.stock || 0))),
            weight_grams: Math.max(0, Math.floor(Number(v.weight_grams || 100))),
            is_default: idx === 0 ? true : Boolean(v.is_default),
            display_order: idx,
          }))
        );
      }
    }

    if (Array.isArray(body.imageUrls)) {
      await auth.db.from("product_images").delete().eq("product_id", id);
      const imageUrls = body.imageUrls.map(String).filter(Boolean);
      if (imageUrls.length > 0) {
        await auth.db.from("product_images").insert(
          imageUrls.map((url: string, idx: number) => ({
            product_id: id,
            url,
            alt_text: name,
            display_order: idx,
          }))
        );
      }
    }

    if (Array.isArray(body.concernIds)) {
      await auth.db.from("product_health_concerns").delete().eq("product_id", id);
      if (body.concernIds.length > 0) {
        await auth.db.from("product_health_concerns").insert(
          body.concernIds.map((cid: string) => ({ product_id: id, concern_id: cid }))
        );
      }
    }

    if (Array.isArray(body.doshaIds)) {
      await auth.db.from("product_doshas").delete().eq("product_id", id);
      if (body.doshaIds.length > 0) {
        await auth.db.from("product_doshas").insert(
          body.doshaIds.map((did: string) => ({ product_id: id, dosha_id: did }))
        );
      }
    }

    if (Array.isArray(body.filterValueIds)) {
      await auth.db.from("product_filter_values").delete().eq("product_id", id);
      if (body.filterValueIds.length > 0) {
        await auth.db.from("product_filter_values").insert(
          body.filterValueIds.map((vid: string) => ({ product_id: id, value_id: vid }))
        );
      }
    }

    revalidatePath("/", "layout");
    revalidatePath("/products");
    return NextResponse.json({ updated: true });
  } catch {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Product id is required." }, { status: 400 });
  }

  const { error } = await auth.db.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/", "layout");
  revalidatePath("/products");
  return NextResponse.json({ deleted: true });
}
