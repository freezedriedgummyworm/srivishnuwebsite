import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/supabase/auth";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.db
    .from("banners")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ banners: data || [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const title = String(body.title || "").trim();
  if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });

  const { data, error } = await auth.db
    .from("banners")
    .insert({
      title,
      subtitle: body.subtitle || null,
      cta_label: body.cta_label || "Shop Now",
      cta_href: body.cta_href || "/products",
      image_url: body.image_url || null,
      display_order: Number(body.display_order ?? 0),
      is_active: body.is_active !== false,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/", "layout");
  return NextResponse.json({ banner: data });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const id = String(body.id || "").trim();
  if (!id) return NextResponse.json({ error: "Banner id required." }, { status: 400 });

  const { error } = await auth.db
    .from("banners")
    .update({
      title: body.title,
      subtitle: body.subtitle,
      cta_label: body.cta_label,
      cta_href: body.cta_href,
      image_url: body.image_url,
      display_order: Number(body.display_order ?? 0),
      is_active: Boolean(body.is_active),
    })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/", "layout");
  return NextResponse.json({ updated: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });

  const { error } = await auth.db.from("banners").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/", "layout");
  return NextResponse.json({ deleted: true });
}
