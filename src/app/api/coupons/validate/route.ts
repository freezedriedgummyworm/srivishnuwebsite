import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { MOCK_COUPONS } from "@/lib/data/mock-catalog";
import { Coupon } from "@/types/store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const code = String(body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal || 0);

    if (!code) {
      return NextResponse.json({ valid: false, error: "Enter a coupon code." }, { status: 400 });
    }

    let coupon: Coupon | null = null;

    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const { data } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", code)
        .eq("is_active", true)
        .maybeSingle();
      if (data) {
        coupon = {
          ...data,
          discount_value: Number(data.discount_value),
          min_order_amount: Number(data.min_order_amount || 0),
          max_discount_amount: data.max_discount_amount ? Number(data.max_discount_amount) : null,
        };
      }
    }

    if (!coupon && !isSupabaseConfigured()) {
      coupon = MOCK_COUPONS.find((c) => c.code === code && c.is_active) || null;
    }

    if (!coupon) {
      return NextResponse.json(
        { valid: false, error: "Invalid or inactive coupon code." },
        { status: 404 }
      );
    }

    if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { valid: false, error: "This coupon has expired." },
        { status: 400 }
      );
    }

    if (subtotal < coupon.min_order_amount) {
      return NextResponse.json(
        {
          valid: false,
          error: `Minimum order of Rs. ${coupon.min_order_amount} required for ${coupon.code}.`,
        },
        { status: 400 }
      );
    }

    let discountAmount =
      coupon.discount_type === "percent"
        ? Math.round((subtotal * coupon.discount_value) / 100)
        : Math.round(coupon.discount_value);

    if (coupon.max_discount_amount !== null) {
      discountAmount = Math.min(discountAmount, coupon.max_discount_amount);
    }
    discountAmount = Math.min(discountAmount, subtotal);

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      discountAmount,
    });
  } catch {
    return NextResponse.json({ valid: false, error: "Unable to validate coupon." }, { status: 500 });
  }
}
