import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { getSiteSettings } from "@/lib/data/catalog";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const pincode = (searchParams.get("pincode") || "").trim();

  if (!/^[1-9]\d{5}$/.test(pincode)) {
    return NextResponse.json(
      { serviceable: false, error: "Please enter a valid 6-digit Indian pincode." },
      { status: 400 }
    );
  }

  const settings = await getSiteSettings();

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("serviceable_pincodes")
        .select("*")
        .eq("pincode", pincode)
        .maybeSingle();

      if (data) {
        return NextResponse.json({
          serviceable: Boolean(data.is_serviceable),
          pincode,
          city: data.city,
          state: data.state,
          estimatedDays: Number(data.estimated_days || 4),
          shippingFee:
            data.shipping_override !== null
              ? Number(data.shipping_override)
              : settings.default_shipping_fee,
          freeShippingThreshold: settings.free_shipping_threshold,
        });
      }
    } catch {
      // Fallback to pan-India estimate
    }
  }

  const firstDigit = Number(pincode[0]);
  const estimatedDays = [1, 2, 4, 5, 6].includes(firstDigit) ? 4 : 5;

  return NextResponse.json({
    serviceable: true,
    pincode,
    estimatedDays,
    shippingFee: settings.default_shipping_fee,
    freeShippingThreshold: settings.free_shipping_threshold,
  });
}
