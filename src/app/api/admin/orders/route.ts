import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/supabase/auth";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "";
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  let query = auth.db
    .from("orders")
    .select("*, items:order_items(*)")
    .order("created_at", { ascending: false });

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const filtered = (data || []).filter((o) => {
    if (!q) return true;
    return [o.order_number, o.customer_name, o.customer_phone, o.city, o.pincode]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  return NextResponse.json({ orders: filtered });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const id = String(body.id || "").trim();
  if (!id) return NextResponse.json({ error: "Order id required." }, { status: 400 });

  const allowedStatuses = [
    "Pending - WhatsApp",
    "Confirmed",
    "Payment Received",
    "Packed",
    "Shipped",
    "Delivered",
    "Cancelled",
    "Returned",
  ];

  const updates: Record<string, unknown> = {};
  if (body.status && allowedStatuses.includes(String(body.status))) {
    updates.status = String(body.status);
  }
  if (body.courier_name !== undefined) {
    updates.courier_name = body.courier_name ? String(body.courier_name).trim() : null;
  }
  if (body.tracking_id !== undefined) {
    updates.tracking_id = body.tracking_id ? String(body.tracking_id).trim() : null;
  }
  if (body.internal_notes !== undefined) {
    updates.internal_notes = body.internal_notes ? String(body.internal_notes).trim() : null;
  }
  if (body.payment_method !== undefined) {
    updates.payment_method = body.payment_method || null;
  }

  const { data, error } = await auth.db
    .from("orders")
    .update(updates)
    .eq("id", id)
    .select("*, items:order_items(*)")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ order: data });
}
