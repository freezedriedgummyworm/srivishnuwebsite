import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/supabase/auth";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.db
    .from("static_pages")
    .select("*")
    .order("slug");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ pages: data || [] });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const slug = String(body.slug || "").trim();
  const title = String(body.title || "").trim();
  const content = String(body.content || "");
  if (!slug || !title) {
    return NextResponse.json({ error: "Slug and title are required." }, { status: 400 });
  }

  const { error } = await auth.db
    .from("static_pages")
    .upsert({ slug, title, content }, { onConflict: "slug" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/", "layout");
  revalidatePath(`/${slug}`);
  return NextResponse.json({ updated: true });
}
