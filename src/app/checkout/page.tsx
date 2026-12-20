"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CartItem, CustomerAddress } from "@/types/store";
import { formatINR } from "@/lib/format";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isBuyNow = searchParams.get("mode") === "buynow";
  const { cart, settings, clearCart } = useStore();

  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<CustomerAddress[]>([]);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [notes, setNotes] = useState("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");

  const [couponCode, setCouponCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (isBuyNow) {
        const rawBuyNow = sessionStorage.getItem("ayur_buy_now_item");
        if (rawBuyNow) {
          setBuyNowItem(JSON.parse(rawBuyNow));
        }
      } else {
        const saved = sessionStorage.getItem("ayur_applied_coupon");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.code) {
            setCouponCode(parsed.code);
            setDiscountAmount(Number(parsed.discountAmount || 0));
          }
        }
      }
    } catch {
      // ignore
    }

    fetch("/api/addresses")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.addresses?.length) {
          setSavedAddresses(data.addresses);
          const def =
            data.addresses.find((a: CustomerAddress) => a.is_default) ||
            data.addresses[0];
          if (def) {
            setFullName(def.full_name);
            setPhone(def.phone);
            setAddress(def.address_line);
            setPincode(def.pincode);
            setCity(def.city);
            setStateName(def.state);
          }
        }
      })
      .catch(() => {});
  }, [isBuyNow]);

  const checkoutItems = isBuyNow && buyNowItem ? [buyNowItem] : cart;
  const subtotal = checkoutItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const afterDiscount = Math.max(0, subtotal - Math.min(discountAmount, subtotal));
  const shipping =
    checkoutItems.length === 0
      ? 0
      : afterDiscount >= settings.free_shipping_threshold
      ? 0
      : settings.default_shipping_fee;
  const total = afterDiscount + shipping;

  const applySavedAddress = (addr: CustomerAddress) => {
    setFullName(addr.full_name);
    setPhone(addr.phone);
    setAddress(addr.address_line);
    setPincode(addr.pincode);
    setCity(addr.city);
    setStateName(addr.state);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPhone = phone.replace(/\D/g, "");
    const cleanPincode = pincode.trim();

    if (!fullName.trim() || !address.trim() || !city.trim() || !stateName.trim()) {
      setError("Please fill in all required delivery fields.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number (starting with 6-9).");
      return;
    }

    if (!/^[1-9]\d{5}$/.test(cleanPincode)) {
      setError("Please enter a valid 6-digit Indian pincode.");
      return;
    }

    if (checkoutItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fullName.trim(),
          phone: cleanPhone,
          email: email.trim() || null,
          address: address.trim(),
          pincode: cleanPincode,
          city: city.trim(),
          state: stateName.trim(),
          notes: notes.trim(),
          website: websiteHoneypot,
          couponCode: couponCode || null,
          items: checkoutItems.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place order. Please check your details.");
        setSubmitting(false);
        return;
      }

      try {
        sessionStorage.setItem(
          `ayur_order_${data.orderNumber}`,
          JSON.stringify({
            orderNumber: data.orderNumber,
            whatsappUrl: data.whatsappUrl,
            total: data.total,
            customerName: fullName.trim(),
          })
        );
        if (isBuyNow) {
          sessionStorage.removeItem("ayur_buy_now_item");
        } else {
          sessionStorage.removeItem("ayur_applied_coupon");
        }
      } catch {
        // ignore
      }

      if (!isBuyNow) {
        clearCart();
      }
      window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      router.push(`/order-confirmation/${encodeURIComponent(data.orderNumber)}`);
    } catch {
      setError("Network error while placing order. Please try again.");
      setSubmitting(false);
    }
  };

  if (checkoutItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-cream-card border border-olive-border rounded p-6 text-center space-y-3">
          <h1 className="font-serif text-xl font-semibold">Checkout</h1>
          <p className="text-xs sm:text-sm text-olive-muted">
            Your cart is currently empty. Add products before proceeding to checkout.
          </p>
          <Link
            href="/products"
            className="inline-block px-4 py-2 rounded bg-sage-dark text-cream-card text-xs font-semibold"
          >
            Shop Formulations
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold text-olive-text border-b border-olive-border pb-2 mb-4">
        Delivery Details &amp; WhatsApp Order
      </h1>

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
      >
        {/* Left: Address Form */}
        <div className="lg:col-span-7 bg-cream-card border border-olive-border rounded p-4 space-y-4">
          {savedAddresses.length > 0 && (
            <div className="border-b border-olive-border pb-3 space-y-2">
              <p className="text-xs font-semibold text-olive-text">
                Use a Saved Address:
              </p>
              <div className="flex flex-wrap gap-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="text-left px-3 py-1.5 bg-cream hover:bg-cream-muted border border-olive-border rounded text-xs"
                  >
                    <span className="font-semibold">{addr.full_name}</span> &middot;{" "}
                    <span>{addr.city}, {addr.pincode}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div>
              <label htmlFor="co-name" className="block text-xs font-semibold mb-1">
                Full Name *
              </label>
              <input
                id="co-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ananya Sharma"
                className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
              />
            </div>

            <div>
              <label htmlFor="co-phone" className="block text-xs font-semibold mb-1">
                10-Digit Mobile Number *
              </label>
              <input
                id="co-phone"
                type="tel"
                required
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="9876543210"
                className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="co-email" className="block text-xs font-semibold mb-1">
                Email Address (optional)
              </label>
              <input
                id="co-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="co-address" className="block text-xs font-semibold mb-1">
                Full Delivery Address (House/Flat No., Street, Landmark) *
              </label>
              <textarea
                id="co-address"
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Flat 402, Green Park Apartments, MG Road..."
                className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
              />
            </div>

            <div>
              <label htmlFor="co-pincode" className="block text-xs font-semibold mb-1">
                Pincode (6 digits) *
              </label>
              <input
                id="co-pincode"
                type="text"
                required
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="400001"
                className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
              />
            </div>

            <div>
              <label htmlFor="co-city" className="block text-xs font-semibold mb-1">
                City / Town *
              </label>
              <input
                id="co-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mumbai"
                className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="co-state" className="block text-xs font-semibold mb-1">
                State *
              </label>
              <input
                id="co-state"
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Maharashtra"
                className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="co-notes" className="block text-xs font-semibold mb-1">
                Order / Prescription Notes (optional)
              </label>
              <textarea
                id="co-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any delivery preference or doctor prescription note..."
                className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
              />
            </div>

            {/* Honeypot anti-spam field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="co-website">Website</label>
              <input
                id="co-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteHoneypot}
                onChange={(e) => setWebsiteHoneypot(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded bg-red-50 border border-red-300 text-xs text-red-800">
              {error}
            </div>
          )}
        </div>

        {/* Right: Order Review & Place Order on WhatsApp */}
        <aside className="lg:col-span-5 bg-cream-card border border-olive-border rounded p-4 space-y-4">
          <h2 className="font-serif text-base font-semibold border-b border-olive-border pb-2">
            Order Items ({checkoutItems.length})
          </h2>

          <ul className="divide-y divide-olive-border text-xs">
            {checkoutItems.map((item) => (
              <li key={item.variantId} className="py-2 flex justify-between gap-2">
                <div>
                  <p className="font-medium text-olive-text">{item.name}</p>
                  <p className="text-olive-muted">
                    {item.variantLabel} &times; {item.quantity}
                  </p>
                </div>
                <span className="font-semibold shrink-0">
                  {formatINR(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-1.5 text-xs sm:text-sm border-t border-olive-border pt-3">
            <div className="flex justify-between">
              <span className="text-olive-muted">Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-sage-dark">
                <span>Discount ({couponCode})</span>
                <span>-{formatINR(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-olive-muted">Shipping</span>
              <span>{shipping === 0 ? "Free" : formatINR(shipping)}</span>
            </div>
            <div className="flex justify-between border-t border-olive-border pt-2 text-base font-bold text-olive-text">
              <span>Total (GST Inclusive)</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-sm font-semibold disabled:opacity-60 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {submitting ? "Saving Order..." : "Place Order on WhatsApp"}
              </span>
            </button>

            <div className="flex items-start gap-2 text-[11px] text-olive-muted bg-cream border border-olive-border rounded p-2.5">
              <ShieldCheck className="w-4 h-4 text-sage-dark shrink-0 mt-0.5" />
              <p>
                You will be redirected to WhatsApp to confirm your order and payment details.
              </p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-8 text-sm text-olive-muted">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
