import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/supabase/auth";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.db
    .from("categories")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ categories: data || [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const name = String(body.name || "").trim();
  const slug =
    String(body.slug || "").trim() ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  if (!name || !slug) {
    return NextResponse.json({ error: "Name and slug are required." }, { status: 400 });
  }

  const { data, error } = await auth.db
    .from("categories")
    .insert({
      name,
      slug,
      description: body.description || null,
      image_url: body.image_url || null,
      parent_id: body.parent_id || null,
      display_order: Number(body.display_order ?? 0),
      is_active: body.is_active !== false,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/", "layout");
  revalidatePath("/products");
  return NextResponse.json({ category: data });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const id = String(body.id || "").trim();
  if (!id) return NextResponse.json({ error: "Category id required." }, { status: 400 });

  const { error } = await auth.db
    .from("categories")
    .update({
      name: String(body.name || "").trim(),
      slug: String(body.slug || "").trim(),
      description: body.description || null,
      image_url: body.image_url || null,
      parent_id: body.parent_id || null,
      display_order: Number(body.display_order ?? 0),
      is_active: body.is_active !== false,
    })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/", "layout");
  revalidatePath("/products");
  return NextResponse.json({ updated: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });

  const { error } = await auth.db.from("categories").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/", "layout");
  revalidatePath("/products");
  return NextResponse.json({ deleted: true });
}
