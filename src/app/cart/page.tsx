"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2, Plus, Minus, ShoppingBag, Tag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";

export default function CartPage() {
  const {
    cart,
    cartSubtotal,
    settings,
    updateQuantity,
    removeFromCart,
  } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("ayur_applied_coupon");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.code) {
          setAppliedCoupon(parsed);
          setCouponInput(parsed.code);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    setValidatingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setCouponError(data.error || "Invalid coupon.");
        setAppliedCoupon(null);
        sessionStorage.removeItem("ayur_applied_coupon");
      } else {
        const next = { code: data.code, discountAmount: data.discountAmount };
        setAppliedCoupon(next);
        sessionStorage.setItem("ayur_applied_coupon", JSON.stringify(next));
      }
    } catch {
      setCouponError("Unable to apply coupon right now.");
    } finally {
      setValidatingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
    try {
      sessionStorage.removeItem("ayur_applied_coupon");
    } catch {
      // ignore
    }
  };

  const discount = appliedCoupon
    ? Math.min(appliedCoupon.discountAmount, cartSubtotal)
    : 0;
  const afterDiscount = Math.max(0, cartSubtotal - discount);
  const shipping =
    cart.length === 0
      ? 0
      : afterDiscount >= settings.free_shipping_threshold
      ? 0
      : settings.default_shipping_fee;
  const total = afterDiscount + shipping;

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="bg-cream-card border border-olive-border rounded p-8 text-center space-y-3">
          <ShoppingBag className="w-10 h-10 text-sage-dark mx-auto" />
          <h1 className="font-serif text-xl font-semibold text-olive-text">
            Your Cart is Empty
          </h1>
          <p className="text-xs sm:text-sm text-olive-muted">
            Browse our classical Ayurvedic formulations and add items to place an order on WhatsApp.
          </p>
          <Link
            href="/products"
            className="inline-block px-5 py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs sm:text-sm font-semibold transition-colors"
          >
            Browse Formulations
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold text-olive-text border-b border-olive-border pb-2 mb-4">
        Shopping Cart
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-3">
          {cart.map((item) => (
            <div
              key={item.variantId}
              className="bg-cream-card border border-olive-border rounded p-3 flex gap-3 items-start"
            >
              <Link
                href={`/products/${item.slug}`}
                className="w-20 h-20 bg-cream border border-olive-border rounded-sm shrink-0 p-1.5"
              >
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  width={80}
                  height={80}
                  className="w-full h-full object-contain"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${item.slug}`}
                  className="font-serif text-sm sm:text-base font-semibold text-olive-text hover:text-sage-dark leading-snug"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-olive-muted mt-0.5">
                  Pack Size: {item.variantLabel}
                </p>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center border border-olive-border rounded bg-cream">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="p-1.5 hover:bg-cream-muted"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="p-1.5 hover:bg-cream-muted"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-olive-text">
                      {formatINR(item.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.variantId)}
                      aria-label="Remove item"
                      className="text-xs text-olive-muted hover:text-red-700 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Box */}
        <aside className="lg:col-span-4 bg-cream-card border border-olive-border rounded p-4 space-y-4">
          <h2 className="font-serif text-base font-semibold text-olive-text border-b border-olive-border pb-2">
            Order Summary
          </h2>

          {/* Coupon Form */}
          <form onSubmit={handleApplyCoupon} className="space-y-1.5">
            <label
              htmlFor="coupon-code"
              className="text-xs font-medium flex items-center gap-1"
            >
              <Tag className="w-3.5 h-3.5 text-sage-dark" />
              <span>Have a coupon code?</span>
            </label>
            <div className="flex gap-1.5">
              <input
                id="coupon-code"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="e.g. WELCOME10"
                className="flex-1 px-2.5 py-1.5 bg-cream border border-olive-border rounded text-xs uppercase"
              />
              {appliedCoupon ? (
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="px-3 py-1.5 bg-cream-muted border border-olive-border rounded text-xs font-medium"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={validatingCoupon}
                  className="px-3 py-1.5 bg-sage-dark hover:bg-amber-accent text-cream-card rounded text-xs font-semibold"
                >
                  {validatingCoupon ? "..." : "Apply"}
                </button>
              )}
            </div>
            {couponError && (
              <p className="text-[11px] text-red-700">{couponError}</p>
            )}
            {appliedCoupon && (
              <p className="text-[11px] text-sage-dark font-medium">
                Coupon {appliedCoupon.code} applied (-{formatINR(discount)})
              </p>
            )}
          </form>

          <div className="space-y-2 text-xs sm:text-sm border-t border-olive-border pt-3">
            <div className="flex justify-between">
              <span className="text-olive-muted">Subtotal</span>
              <span className="font-medium">{formatINR(cartSubtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sage-dark">
                <span>Discount ({appliedCoupon?.code})</span>
                <span>-{formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-olive-muted">Estimated Shipping</span>
              <span className="font-medium">
                {shipping === 0 ? "Free" : formatINR(shipping)}
              </span>
            </div>
            {shipping > 0 && (
              <p className="text-[11px] text-olive-muted">
                Add {formatINR(settings.free_shipping_threshold - afterDiscount)} more for free shipping.
              </p>
            )}
            <div className="flex justify-between border-t border-olive-border pt-2 text-base font-bold text-olive-text">
              <span>Total (GST Inclusive)</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="block w-full text-center px-4 py-2.5 rounded bg-amber-accent hover:bg-amber-hover text-cream-card text-xs sm:text-sm font-semibold transition-colors"
          >
            Proceed to WhatsApp Checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}
