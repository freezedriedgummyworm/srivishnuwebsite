import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const patientName = String(body.patientName || "").trim();
    const phone = String(body.phone || "").replace(/\D/g, "");
    const email = body.email ? String(body.email).trim() : null;
    const healthConcern = String(body.healthConcern || "").trim();
    const preferredTime = String(body.preferredTime || "").trim();
    const notes = body.notes ? String(body.notes).trim() : null;

    if (!patientName || !healthConcern || !preferredTime) {
      return NextResponse.json(
        { error: "Name, health concern, and preferred time are required." },
        { status: 400 }
      );
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase.from("consultation_requests").insert({
        user_id: userData.user?.id ?? null,
        patient_name: patientName,
        phone,
        email,
        health_concern: healthConcern,
        preferred_time: preferredTime,
        notes,
        status: "Pending",
      });

      if (error) {
        return NextResponse.json(
          { error: "Could not submit consultation request." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 500 });
  }
}
