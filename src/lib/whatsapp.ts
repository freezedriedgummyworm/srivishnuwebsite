import { siteConfig } from "@/config/site";

export interface WhatsAppOrderItem {
  name: string;
  packSize?: string;
  quantity: number;
  unitPrice: number;
}

export interface WhatsAppOrderPayload {
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  pincode: string;
  city?: string;
  state?: string;
  notes?: string;
  items: WhatsAppOrderItem[];
  subtotal: number;
  discountAmount?: number;
  couponCode?: string | null;
  shippingAmount: number;
  total: number;
  whatsappNumber?: string;
}

const MAX_WHATSAPP_MESSAGE_LENGTH = 1500;

/**
 * Normalizes a WhatsApp number to digits-only format expected by wa.me links.
 */
export function normalizeWhatsappNumber(rawNumber?: string): string {
  const fallback = siteConfig.defaultWhatsappNumber.replace(/\D/g, "");
  const cleaned = (rawNumber || "").replace(/\D/g, "");
  return cleaned.length >= 10 ? cleaned : fallback;
}

function formatItemLine(
  item: WhatsAppOrderItem,
  index: number,
  compact: boolean
): string {
  const lineTotal = Math.round(item.unitPrice * item.quantity);
  const pack = item.packSize ? ` (${item.packSize})` : "";
  if (compact) {
    const shortName =
      item.name.length > 26 ? `${item.name.slice(0, 24)}..` : item.name;
    return `${index + 1}. ${shortName}${pack} x${item.quantity}=Rs.${lineTotal}`;
  }
  return `${index + 1}. ${item.name}${pack} x ${item.quantity} = Rs. ${lineTotal}`;
}

/**
 * Builds the prefilled WhatsApp message matching the store format while staying under ~1,500 chars.
 */
export function buildWhatsAppOrderMessage(
  payload: WhatsAppOrderPayload
): string {
  const buildFull = (compact: boolean, maxItems?: number): string => {
    const itemsToShow =
      typeof maxItems === "number"
        ? payload.items.slice(0, maxItems)
        : payload.items;
    const omittedCount = payload.items.length - itemsToShow.length;

    const itemLines = itemsToShow.map((item, idx) =>
      formatItemLine(item, idx, compact)
    );
    if (omittedCount > 0) {
      itemLines.push(
        `...and ${omittedCount} more item(s) (see Order ID ${payload.orderId})`
      );
    }

    const addressFull = [payload.address, payload.city, payload.state]
      .filter(Boolean)
      .join(", ");

    const lines: string[] = [
      "Hello! I would like to place an order.",
      `Order ID: ${payload.orderId}`,
      "",
      "*Items*",
      ...itemLines,
      "",
      `Subtotal: Rs. ${Math.round(payload.subtotal)}`,
    ];

    if (payload.discountAmount && payload.discountAmount > 0) {
      const codeLabel = payload.couponCode ? ` (${payload.couponCode})` : "";
      lines.push(
        `Discount${codeLabel}: -Rs. ${Math.round(payload.discountAmount)}`
      );
    }

    lines.push(
      `Shipping: ${
        payload.shippingAmount === 0
          ? "Free (Rs. 0)"
          : `Rs. ${Math.round(payload.shippingAmount)}`
      }`
    );
    lines.push(`*Total: Rs. ${Math.round(payload.total)}*`);
    lines.push("");
    lines.push("*Delivery details*");
    lines.push(`Name: ${payload.customerName}`);
    pushIfPresent(lines, "Phone", payload.phone);
    pushIfPresent(lines, "Address", addressFull);
    pushIfPresent(lines, "Pincode", payload.pincode);
    if (payload.notes?.trim()) {
      lines.push(`Notes: ${payload.notes.trim()}`);
    }

    return lines.join("\n");
  };

  let message = buildFull(false);
  if (message.length <= MAX_WHATSAPP_MESSAGE_LENGTH) {
    return message;
  }

  message = buildFull(true);
  if (message.length <= MAX_WHATSAPP_MESSAGE_LENGTH) {
    return message;
  }

  for (let count = payload.items.length - 1; count >= 1; count--) {
    const candidate = buildFull(true, count);
    if (candidate.length <= MAX_WHATSAPP_MESSAGE_LENGTH) {
      return candidate;
    }
  }

  return buildFull(true, 1).slice(0, MAX_WHATSAPP_MESSAGE_LENGTH);
}

function pushIfPresent(lines: string[], label: string, value?: string) {
  if (value && value.trim()) {
    lines.push(`${label}: ${value.trim()}`);
  }
}

/**
 * Builds a properly URL-encoded wa.me link with %0A line breaks.
 */
export function buildWhatsAppOrderUrl(payload: WhatsAppOrderPayload): string {
  const targetNumber = normalizeWhatsappNumber(payload.whatsappNumber);
  const message = buildWhatsAppOrderMessage(payload);
  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a general "Chat with us" WhatsApp URL.
 */
export function buildWhatsAppChatUrl(
  whatsappNumber?: string,
  customMessage?: string
): string {
  const targetNumber = normalizeWhatsappNumber(whatsappNumber);
  const text =
    customMessage ||
    `Hello ${siteConfig.brandName} team, I have an enquiry about Ayurvedic products.`;
  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(text)}`;
}

/**
 * Builds a prefilled wa.me link from admin to send a status/tracking update to a customer.
 */
export function buildCustomerOrderUpdateUrl(params: {
  customerPhone: string;
  customerName: string;
  orderNumber: string;
  status: string;
  courierName?: string | null;
  trackingId?: string | null;
  brandName?: string;
}): string {
  const digits = params.customerPhone.replace(/\D/g, "");
  const targetNumber = digits.length === 10 ? `91${digits}` : digits;

  const lines = [
    `Hello ${params.customerName},`,
    `Update from ${params.brandName || siteConfig.brandName} regarding your order ${params.orderNumber}:`,
    `Status: ${params.status}`,
  ];

  if (params.courierName) {
    lines.push(`Courier: ${params.courierName}`);
  }
  if (params.trackingId) {
    lines.push(`Tracking ID: ${params.trackingId}`);
  }

  lines.push("");
  lines.push("Thank you for choosing authentic Ayurveda.");

  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}
