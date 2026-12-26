import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/supabase/auth";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.db
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ settings: data });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const whatsappDigits = String(body.whatsapp_number || "").replace(/\D/g, "");

  const { error } = await auth.db
    .from("site_settings")
    .upsert(
      {
        id: 1,
        brand_name: String(
          body.brand_name || "SRI VISHNU AYURVEDIC HEALTH CARE"
        ).trim(),
        logo_url: body.logo_url || "/logo.jpeg",
        round_logo_url: body.round_logo_url || "/logo-round.jpeg",
        use_image_logo: Boolean(body.use_image_logo),
        whatsapp_number: whatsappDigits || "919494049060",
        announcement_text: String(body.announcement_text || ""),
        announcement_enabled: Boolean(body.announcement_enabled),
        free_shipping_threshold: Math.max(0, Number(body.free_shipping_threshold ?? 799)),
        default_shipping_fee: Math.max(0, Number(body.default_shipping_fee ?? 60)),
        primary_color: String(body.primary_color || "#9CAF88"),
        accent_color: String(body.accent_color || "#5F7A4F"),
        header_color: String(body.header_color || "#3F5238"),
        warm_accent_color: String(body.warm_accent_color || "#C98A3D"),
        show_best_sellers: body.show_best_sellers !== false,
        show_new_arrivals: body.show_new_arrivals !== false,
        show_concern_section: body.show_concern_section !== false,
        show_dosha_section: body.show_dosha_section !== false,
        show_doctor_strip: body.show_doctor_strip !== false,
        doctor_name: String(body.doctor_name || ""),
        doctor_qualifications: String(body.doctor_qualifications || ""),
        doctor_bio: String(body.doctor_bio || ""),
        doctor_image_url: body.doctor_image_url || null,
        clinic_address: String(body.clinic_address || ""),
        clinic_email: String(body.clinic_email || ""),
        clinic_hours: String(body.clinic_hours || ""),
      },
      { onConflict: "id" }
    );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/", "layout");
  return NextResponse.json({ updated: true });
}
