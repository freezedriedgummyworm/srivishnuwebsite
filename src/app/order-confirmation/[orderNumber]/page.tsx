"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, MessageCircle, ArrowRight } from "lucide-react";
import { formatINR } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppChatUrl } from "@/lib/whatsapp";

interface StoredConfirmation {
  orderNumber: string;
  whatsappUrl: string;
  total: number;
  customerName: string;
}

export default function OrderConfirmationPage() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = decodeURIComponent(params.orderNumber || "");
  const { settings } = useStore();
  const [details, setDetails] = useState<StoredConfirmation | null>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(`ayur_order_${orderNumber}`);
      if (saved) {
        setDetails(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, [orderNumber]);

  const fallbackWhatsappUrl = buildWhatsAppChatUrl(
    settings.whatsapp_number,
    `Hello! I just placed order ${orderNumber} and would like to confirm it.`
  );
  const whatsappUrl = details?.whatsappUrl || fallbackWhatsappUrl;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-cream-card border border-olive-border rounded p-6 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-7 h-7 text-sage-dark shrink-0 mt-0.5" />
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-sage-dark">
              Status: Pending - WhatsApp
            </span>
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-olive-text">
              Order Saved: {orderNumber}
            </h1>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-olive-text leading-relaxed">
          {details?.customerName ? `Thank you, ${details.customerName}. ` : ""}
          Your order has been recorded with ID{" "}
          <strong className="font-semibold">{orderNumber}</strong>
          {details?.total ? ` (Total: ${formatINR(details.total)})` : ""}. Please send the prefilled message in WhatsApp so our clinic team can confirm stock and payment details with you.
        </p>

        <div className="bg-cream border border-olive-border rounded p-3 text-xs text-olive-muted">
          If WhatsApp did not open automatically on your device, click the button below:
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-amber-accent hover:bg-amber-hover text-cream-card text-xs sm:text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open WhatsApp again</span>
          </a>

          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded border border-olive-border bg-cream hover:bg-cream-muted text-xs sm:text-sm font-medium"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
