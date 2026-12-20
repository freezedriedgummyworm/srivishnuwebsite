import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const productId = String(body.productId || "").trim();
    const rating = Number(body.rating || 0);
    const title = body.title ? String(body.title).trim() : null;
    const comment = String(body.comment || "").trim();
    const authorName = String(body.authorName || "").trim();

    if (!productId || rating < 1 || rating > 5 || !comment) {
      return NextResponse.json(
        { error: "Rating (1-5) and review comment are required." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Reviews require Supabase database configuration." },
        { status: 503 }
      );
    }

    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      return NextResponse.json(
        { error: "Please sign in to submit a review." },
        { status: 401 }
      );
    }

    const displayName =
      authorName ||
      userData.user.user_metadata?.full_name ||
      userData.user.email?.split("@")[0] ||
      "Customer";

    const { data, error } = await supabase
      .from("reviews")
      .insert({
        product_id: productId,
        user_id: userData.user.id,
        author_name: displayName,
        rating,
        title,
        comment,
        is_approved: true,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to save review." }, { status: 500 });
    }

    return NextResponse.json({ review: data });
  } catch {
    return NextResponse.json({ error: "Invalid review submission." }, { status: 500 });
  }
}
