import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/admin";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ addresses: [] });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return NextResponse.json({ addresses: [] }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", userData.user.id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Failed to load addresses." }, { status: 500 });
  }

  return NextResponse.json({ addresses: data || [] });
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Saved addresses require Supabase configuration." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const fullName = String(body.full_name || "").trim();
    const phone = String(body.phone || "").replace(/\D/g, "");
    const addressLine = String(body.address_line || "").trim();
    const pincode = String(body.pincode || "").trim();
    const city = String(body.city || "").trim();
    const state = String(body.state || "").trim();
    const isDefault = Boolean(body.is_default);

    if (!fullName || !addressLine || !city || !state) {
      return NextResponse.json({ error: "All address fields are required." }, { status: 400 });
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json({ error: "Enter a valid 10-digit Indian phone." }, { status: 400 });
    }
    if (!/^[1-9]\d{5}$/.test(pincode)) {
      return NextResponse.json({ error: "Enter a valid 6-digit pincode." }, { status: 400 });
    }

    if (isDefault) {
      await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", userData.user.id);
    }

    const { data, error } = await supabase
      .from("addresses")
      .insert({
        user_id: userData.user.id,
        full_name: fullName,
        phone,
        address_line: addressLine,
        pincode,
        city,
        state,
        is_default: isDefault,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: "Could not save address." }, { status: 500 });
    }

    return NextResponse.json({ address: data });
  } catch {
    return NextResponse.json({ error: "Invalid address payload." }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing address id." }, { status: 400 });
  }

  const { error } = await supabase
    .from("addresses")
    .delete()
    .eq("id", id)
    .eq("user_id", userData.user.id);

  if (error) {
    return NextResponse.json({ error: "Failed to delete address." }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
