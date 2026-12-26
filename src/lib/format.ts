import { Product, ProductVariant } from "@/types/store";

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function getDiscountPercent(price: number, mrp: number): number {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function getDefaultVariant(product: Product): ProductVariant | undefined {
  if (!product.variants || product.variants.length === 0) return undefined;
  return (
    product.variants.find((v) => v.is_default) ||
    product.variants[0]
  );
}

export function getPrimaryImage(product: Product): string {
  return product.images?.[0]?.url || "/images/product-herb.svg";
}

export const HEALTH_DISCLAIMER =
  "Health Disclaimer: These statements have not been evaluated by regulatory authorities. Ayurvedic formulations listed here are intended to support general wellness and balance, and are not intended to diagnose, treat, cure, or prevent any disease. Please consult a qualified Ayurvedic physician before starting any new regimen.";

export function hexToRgbChannels(hex: string, fallback: string): string {
  const clean = (hex || "").replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function formatPhoneDisplay(rawNumber?: string): string {
  const digits = (rawNumber || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits}`;
  }
  return rawNumber || "+91 9494049060";
}

export function formatPhoneTelHref(rawNumber?: string): string {
  const digits = (rawNumber || "").replace(/\D/g, "");
  if (digits.length === 10) {
    return `tel:+91${digits}`;
  }
  if (digits.length >= 12) {
    return `tel:+${digits}`;
  }
  return "tel:+919494049060";
}
