import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/supabase/auth";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.db
    .from("consultation_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ consultations: data || [] });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const id = String(body.id || "").trim();
  const status = String(body.status || "").trim();
  if (!id || !["Pending", "Scheduled", "Completed", "Cancelled"].includes(status)) {
    return NextResponse.json({ error: "Invalid consultation update." }, { status: 400 });
  }

  const { error } = await auth.db
    .from("consultation_requests")
    .update({ status })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ updated: true });
}
