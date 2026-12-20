import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/supabase/auth";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const [rules, pincodes, settings] = await Promise.all([
    auth.db.from("shipping_rules").select("*").order("created_at", { ascending: false }),
    auth.db.from("serviceable_pincodes").select("*").order("pincode"),
    auth.db
      .from("site_settings")
      .select("free_shipping_threshold, default_shipping_fee")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  return NextResponse.json({
    rules: rules.data || [],
    pincodes: pincodes.data || [],
    defaults: settings.data || { free_shipping_threshold: 799, default_shipping_fee: 60 },
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const body = await request.json();

  if (body.kind === "defaults") {
    const { error } = await auth.db
      .from("site_settings")
      .update({
        free_shipping_threshold: Math.max(0, Number(body.free_shipping_threshold ?? 799)),
        default_shipping_fee: Math.max(0, Number(body.default_shipping_fee ?? 60)),
      })
      .eq("id", 1);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ updated: true });
  }

  if (body.kind === "rule") {
    const { data, error } = await auth.db
      .from("shipping_rules")
      .insert({
        name: String(body.name || "").trim(),
        rule_type: body.rule_type,
        min_value: Number(body.min_value || 0),
        max_value: body.max_value ? Number(body.max_value) : null,
        pincode_prefix: body.pincode_prefix ? String(body.pincode_prefix).trim() : null,
        shipping_fee: Math.max(0, Number(body.shipping_fee || 0)),
        is_active: true,
      })
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ rule: data });
  }

  if (body.kind === "pincode") {
    const pincode = String(body.pincode || "").trim();
    if (!/^[1-9]\d{5}$/.test(pincode)) {
      return NextResponse.json({ error: "Valid 6-digit pincode required." }, { status: 400 });
    }

    const { data, error } = await auth.db
      .from("serviceable_pincodes")
      .upsert({
        pincode,
        city: body.city || null,
        state: body.state || null,
        estimated_days: Math.max(1, Number(body.estimated_days || 4)),
        shipping_override:
          body.shipping_override !== "" && body.shipping_override !== undefined && body.shipping_override !== null
            ? Number(body.shipping_override)
            : null,
        is_serviceable: body.is_serviceable !== false,
      })
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ pincode: data });
  }

  return NextResponse.json({ error: "Invalid shipping action." }, { status: 400 });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind");
  const id = searchParams.get("id");
  if (!kind || !id) return NextResponse.json({ error: "Missing kind/id." }, { status: 400 });

  if (kind === "rule") {
    const { error } = await auth.db.from("shipping_rules").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  } else if (kind === "pincode") {
    const { error } = await auth.db.from("serviceable_pincodes").delete().eq("pincode", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
