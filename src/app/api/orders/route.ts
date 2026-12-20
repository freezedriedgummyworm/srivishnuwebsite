import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { getAllProducts, getSiteSettings } from "@/lib/data/catalog";
import { MOCK_COUPONS } from "@/lib/data/mock-catalog";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";
import { checkRateLimit } from "@/lib/rate-limit";

interface OrderItemInput {
  productId: string;
  variantId: string;
  quantity: number;
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const rate = checkRateLimit(`order:${ip}`, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many order requests. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Honeypot anti-spam check
    if (body.website && String(body.website).trim() !== "") {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    const customerName = String(body.customerName || "").trim();
    const phone = String(body.phone || "").replace(/\D/g, "");
    const email = body.email ? String(body.email).trim() : null;
    const address = String(body.address || "").trim();
    const pincode = String(body.pincode || "").trim();
    const city = String(body.city || "").trim();
    const state = String(body.state || "").trim();
    const notes = body.notes ? String(body.notes).trim() : "";
    const couponCode = body.couponCode ? String(body.couponCode).trim().toUpperCase() : null;
    const rawItems = Array.isArray(body.items) ? (body.items as OrderItemInput[]) : [];

    if (!customerName || !address || !city || !state) {
      return NextResponse.json(
        { error: "Please fill in all required delivery address fields." },
        { status: 400 }
      );
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    if (!/^[1-9]\d{5}$/.test(pincode)) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit Indian pincode." },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const [products, settings] = await Promise.all([getAllProducts(), getSiteSettings()]);

    const resolvedItems: {
      productId: string;
      variantId: string;
      name: string;
      packSize: string;
      sku: string | null;
      gstPercent: number;
      weightGrams: number;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
    }[] = [];

    for (const reqItem of rawItems) {
      const qty = Math.max(1, Math.min(99, Math.floor(Number(reqItem.quantity || 1))));
      const product = products.find((p) => p.id === reqItem.productId);
      const variant = product?.variants.find((v) => v.id === reqItem.variantId);
      if (!product || !variant) {
        return NextResponse.json(
          { error: "One or more items in your cart are no longer available." },
          { status: 400 }
        );
      }
      const lineTotal = Math.round(variant.price * qty);
      resolvedItems.push({
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        packSize: variant.label,
        sku: variant.sku || null,
        gstPercent: product.gst_percent ?? 12,
        weightGrams: variant.weight_grams ?? 100,
        quantity: qty,
        unitPrice: variant.price,
        lineTotal,
      });
    }

    const subtotal = resolvedItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const totalWeightGrams = resolvedItems.reduce(
      (sum, item) => sum + item.weightGrams * item.quantity,
      0
    );

    // Server-side coupon calculation
    let discountAmount = 0;
    let appliedCoupon: string | null = null;

    if (couponCode) {
      if (isSupabaseConfigured()) {
        const supabase = await createClient();
        const { data: c } = await supabase
          .from("coupons")
          .select("*")
          .eq("code", couponCode)
          .eq("is_active", true)
          .maybeSingle();

        if (c && subtotal >= Number(c.min_order_amount || 0)) {
          const isExpired = c.expires_at && new Date(c.expires_at).getTime() < Date.now();
          if (!isExpired) {
            discountAmount =
              c.discount_type === "percent"
                ? Math.round((subtotal * Number(c.discount_value)) / 100)
                : Math.round(Number(c.discount_value));
            if (c.max_discount_amount) {
              discountAmount = Math.min(discountAmount, Number(c.max_discount_amount));
            }
            discountAmount = Math.min(discountAmount, subtotal);
            appliedCoupon = c.code;
          }
        }
      } else {
        const c = MOCK_COUPONS.find((mc) => mc.code === couponCode && mc.is_active);
        if (c && subtotal >= c.min_order_amount) {
          discountAmount =
            c.discount_type === "percent"
              ? Math.round((subtotal * c.discount_value) / 100)
              : Math.round(c.discount_value);
          if (c.max_discount_amount) {
            discountAmount = Math.min(discountAmount, c.max_discount_amount);
          }
          discountAmount = Math.min(discountAmount, subtotal);
          appliedCoupon = c.code;
        }
      }
    }

    const afterDiscount = Math.max(0, subtotal - discountAmount);

    // Server-side shipping calculation (checks pincode overrides, shipping_rules, and free threshold)
    let shippingAmount =
      afterDiscount >= settings.free_shipping_threshold ? 0 : settings.default_shipping_fee;

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        const [{ data: pinData }, { data: rules }] = await Promise.all([
          supabase
            .from("serviceable_pincodes")
            .select("shipping_override, is_serviceable")
            .eq("pincode", pincode)
            .maybeSingle(),
          supabase.from("shipping_rules").select("*").eq("is_active", true),
        ]);

        if (pinData && pinData.is_serviceable === false) {
          return NextResponse.json(
            { error: `Sorry, delivery is currently unavailable for pincode ${pincode}.` },
            { status: 400 }
          );
        }

        if (pinData && pinData.shipping_override !== null && afterDiscount < settings.free_shipping_threshold) {
          shippingAmount = Number(pinData.shipping_override);
        } else if (rules && rules.length > 0 && afterDiscount < settings.free_shipping_threshold) {
          const prefixRule = rules.find(
            (r) =>
              r.rule_type === "pincode_prefix" &&
              r.pincode_prefix &&
              pincode.startsWith(String(r.pincode_prefix))
          );
          const weightRule = rules.find(
            (r) =>
              r.rule_type === "weight" &&
              totalWeightGrams >= Number(r.min_value) &&
              (r.max_value === null || totalWeightGrams <= Number(r.max_value))
          );
          const amountRule = rules.find(
            (r) =>
              r.rule_type === "amount" &&
              afterDiscount >= Number(r.min_value) &&
              (r.max_value === null || afterDiscount <= Number(r.max_value))
          );
          const matchedRule = prefixRule || weightRule || amountRule;
          if (matchedRule) {
            shippingAmount = Number(matchedRule.shipping_fee);
          }
        }
      } catch {
        // Keep default shipping calculation
      }
    }

    const total = afterDiscount + shippingAmount;

    let orderNumber = `ORD-${new Date().getFullYear()}-${String(
      Math.floor(1000 + Math.random() * 9000)
    )}`;
    let savedToDatabase = false;

    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id ?? null;

      const db = createAdminClient() || supabase;

      const { data: insertedOrder, error: orderError } = await db
        .from("orders")
        .insert({
          user_id: userId,
          status: "Pending - WhatsApp",
          customer_name: customerName,
          customer_phone: phone,
          customer_email: email,
          address,
          pincode,
          city,
          state,
          notes: notes || null,
          coupon_code: appliedCoupon,
          subtotal,
          discount_amount: discountAmount,
          shipping_amount: shippingAmount,
          total,
          stock_deducted: false,
        })
        .select("id, order_number")
        .single();

      if (orderError || !insertedOrder) {
        return NextResponse.json(
          { error: "Failed to save order. Please try again." },
          { status: 500 }
        );
      }

      orderNumber = insertedOrder.order_number;

      const { error: itemsError } = await db.from("order_items").insert(
        resolvedItems.map((item) => ({
          order_id: insertedOrder.id,
          product_id: item.productId,
          variant_id: item.variantId,
          product_name: item.name,
          variant_label: item.packSize,
          sku: item.sku,
          gst_percent: item.gstPercent,
          quantity: item.quantity,
          unit_price: item.unitPrice,
          line_total: item.lineTotal,
        }))
      );

      if (itemsError) {
        return NextResponse.json(
          { error: "Failed to save order items. Please try again." },
          { status: 500 }
        );
      }

      savedToDatabase = true;
    }

    const whatsappUrl = buildWhatsAppOrderUrl({
      orderId: orderNumber,
      customerName,
      phone,
      address,
      pincode,
      city,
      state,
      notes,
      items: resolvedItems.map((i) => ({
        name: i.name,
        packSize: i.packSize,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      subtotal,
      discountAmount,
      couponCode: appliedCoupon,
      shippingAmount,
      total,
      whatsappNumber: settings.whatsapp_number,
    });

    return NextResponse.json({
      orderNumber,
      subtotal,
      discountAmount,
      shippingAmount,
      total,
      couponCode: appliedCoupon,
      whatsappUrl,
      savedToDatabase,
    });
  } catch {
    return NextResponse.json({ error: "Invalid order request." }, { status: 500 });
  }
}
