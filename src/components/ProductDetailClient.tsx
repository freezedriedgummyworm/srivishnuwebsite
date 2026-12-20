"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingCart,
  MessageCircle,
  Check,
  MapPin,
  ShieldAlert,
  ZoomIn,
} from "lucide-react";
import { Product, Review } from "@/types/store";
import {
  formatINR,
  getDefaultVariant,
  getDiscountPercent,
  getPrimaryImage,
  HEALTH_DISCLAIMER,
} from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { StarRating } from "@/components/StarRating";
import { ProductCard } from "@/components/ProductCard";

interface ProductDetailClientProps {
  product: Product;
  initialReviews: Review[];
  relatedProducts: Product[];
}

type DetailTab = "description" | "ingredients" | "dosage" | "benefits" | "precautions";

export function ProductDetailClient({
  product,
  initialReviews,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted } = useStore();

  const defaultVariant = getDefaultVariant(product);
  const [selectedVariantId, setSelectedVariantId] = useState(
    defaultVariant?.id || ""
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("description");
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Pincode checker
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<{
    message: string;
    ok: boolean;
  } | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);

  // Review state
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revStatus, setRevStatus] = useState<string | null>(null);
  const [submittingRev, setSubmittingRev] = useState(false);

  const images = useMemo(() => {
    if (product.images && product.images.length > 0) return product.images;
    return [
      {
        id: "fallback-img",
        product_id: product.id,
        url: getPrimaryImage(product),
        alt_text: product.name,
        display_order: 1,
      },
    ];
  }, [product]);

  const activeImage = images[activeImgIndex] || images[0];
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) || defaultVariant;
  const price = activeVariant?.price ?? 0;
  const mrp = activeVariant?.mrp ?? price;
  const discount = getDiscountPercent(price, mrp);
  const stock = activeVariant?.stock ?? 0;
  const inStock = stock > 0;
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = () => {
    if (!activeVariant || !inStock) return;
    addToCart({
      productId: product.id,
      variantId: activeVariant.id,
      slug: product.slug,
      name: product.name,
      variantLabel: activeVariant.label,
      price: activeVariant.price,
      mrp: activeVariant.mrp,
      imageUrl: activeImage.url,
      quantity,
      maxStock: activeVariant.stock,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleOrderOnWhatsApp = () => {
    if (!activeVariant || !inStock) return;
    try {
      sessionStorage.setItem(
        "ayur_buy_now_item",
        JSON.stringify({
          productId: product.id,
          variantId: activeVariant.id,
          slug: product.slug,
          name: product.name,
          variantLabel: activeVariant.label,
          price: activeVariant.price,
          mrp: activeVariant.mrp,
          imageUrl: activeImage.url,
          quantity,
          maxStock: activeVariant.stock,
        })
      );
    } catch {
      addToCart({
        productId: product.id,
        variantId: activeVariant.id,
        slug: product.slug,
        name: product.name,
        variantLabel: activeVariant.label,
        price: activeVariant.price,
        mrp: activeVariant.mrp,
        imageUrl: activeImage.url,
        quantity,
        maxStock: activeVariant.stock,
      });
    }
    router.push("/checkout?mode=buynow");
  };

  const handleCheckPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingPin(true);
    setPincodeResult(null);
    try {
      const res = await fetch(`/api/pincode?pincode=${encodeURIComponent(pincode)}`);
      const data = await res.json();
      if (!res.ok || !data.serviceable) {
        setPincodeResult({
          ok: false,
          message: data.error || "Not serviceable at this pincode.",
        });
      } else {
        const place = [data.city, data.state].filter(Boolean).join(", ");
        setPincodeResult({
          ok: true,
          message: `Delivery available${place ? ` (${place})` : ""}: Estimated ${data.estimatedDays} business days. Free shipping above ₹${data.freeShippingThreshold}.`,
        });
      }
    } catch {
      setPincodeResult({ ok: false, message: "Unable to check pincode right now." });
    } finally {
      setCheckingPin(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingRev(true);
    setRevStatus(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRevStatus(data.error || "Sign in to submit a review.");
      } else {
        setReviews((prev) => [data.review, ...prev]);
        setRevTitle("");
        setRevComment("");
        setRevStatus("Thank you! Your review has been posted.");
      }
    } catch {
      setRevStatus("Could not submit review.");
    } finally {
      setSubmittingRev(false);
    }
  };

  const starCounts = [5, 4, 3, 2, 1].map((s) => ({
    star: s,
    count: reviews.filter((r) => r.rating === s).length,
  }));

  const tabItems: { key: DetailTab; label: string; content: string | null }[] = [
    { key: "description", label: "Description", content: product.description },
    { key: "ingredients", label: "Ingredients", content: product.ingredients },
    { key: "dosage", label: "How to Use & Dosage", content: product.dosage_usage },
    { key: "benefits", label: "Benefits", content: product.benefits },
    { key: "precautions", label: "Precautions", content: product.precautions },
  ];

  const activeTabContent =
    tabItems.find((t) => t.key === activeTab)?.content ||
    "Information will be updated shortly.";

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-olive-muted flex flex-wrap gap-1.5">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span>/</span>
        {product.category && (
          <>
            <Link
              href={`/products?category=${product.category.slug}`}
              className="hover:underline"
            >
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-olive-text font-medium">{product.name}</span>
      </nav>

      {/* Main Product Grid (Gallery + Info + Buy Box) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Image Gallery with Zoom */}
        <div className="lg:col-span-5 bg-cream-card border border-olive-border rounded p-3 space-y-3">
          <div
            className="relative aspect-square bg-cream border border-olive-border rounded-sm overflow-hidden cursor-zoom-in flex items-center justify-center"
            onClick={() => setZoomed((z) => !z)}
            title="Click to toggle zoom"
          >
            <Image
              src={activeImage.url}
              alt={activeImage.alt_text || product.name}
              width={500}
              height={500}
              className={`w-full h-full object-contain p-4 transition-transform duration-200 ${
                zoomed ? "scale-150" : "scale-100"
              }`}
              priority
            />
            <span className="absolute bottom-2 right-2 px-2 py-1 rounded bg-cream-card/90 border border-olive-border text-[11px] text-olive-muted inline-flex items-center gap-1">
              <ZoomIn className="w-3.5 h-3.5" />
              <span>{zoomed ? "Reset Zoom" : "Click to Zoom"}</span>
            </span>
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    setActiveImgIndex(i);
                    setZoomed(false);
                  }}
                  className={`w-16 h-16 border rounded-sm bg-cream p-1 shrink-0 ${
                    i === activeImgIndex
                      ? "border-amber-accent"
                      : "border-olive-border"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt_text || product.name}
                    width={64}
                    height={64}
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Middle: Product Details */}
        <div className="lg:col-span-4 space-y-3">
          <div className="border-b border-olive-border pb-3 space-y-1.5">
            {product.brand && (
              <Link
                href={`/products?brand=${product.brand.slug}`}
                className="text-xs font-medium text-sage-dark hover:underline"
              >
                {product.brand.name}
              </Link>
            )}
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-olive-text leading-snug">
              {product.name}
            </h1>
            <div className="flex flex-wrap items-center gap-3">
              <a href="#reviews" className="hover:underline">
                <StarRating
                  rating={product.avg_rating}
                  count={reviews.length || product.review_count}
                  size="md"
                />
              </a>
              {product.form && (
                <span className="text-xs px-2 py-0.5 bg-cream-muted border border-olive-border rounded-sm">
                  Form: {product.form.name}
                </span>
              )}
            </div>
          </div>

          {/* Price Block */}
          <div className="border-b border-olive-border pb-3 space-y-1">
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-bold text-olive-text">
                {formatINR(price)}
              </span>
              {mrp > price && (
                <span className="text-sm text-olive-muted line-through">
                  MRP {formatINR(mrp)}
                </span>
              )}
              {discount > 0 && (
                <span className="px-2 py-0.5 rounded-sm bg-amber-accent text-cream-card text-xs font-semibold">
                  Save {discount}%
                </span>
              )}
            </div>
            <p className="text-xs text-olive-muted">
              Inclusive of all taxes (GST). Direct WhatsApp confirmation.
            </p>
          </div>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-olive-text">
                Select Pack Size:
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const selected = v.id === activeVariant?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-3 py-1.5 rounded text-xs border text-left transition-colors ${
                        selected
                          ? "border-sage-header bg-sage/20 font-semibold text-olive-text"
                          : "border-olive-border bg-cream-card text-olive-muted hover:border-sage-dark"
                      }`}
                    >
                      <div>{v.label}</div>
                      <div className="text-[11px] font-bold text-olive-text">
                        {formatINR(v.price)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tags: Concerns & Doshas */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {product.concerns.map((c) => (
              <Link
                key={c.id}
                href={`/products?concern=${c.slug}`}
                className="text-[11px] px-2 py-0.5 bg-cream-card border border-olive-border rounded-sm hover:border-sage-dark"
              >
                {c.name}
              </Link>
            ))}
            {product.doshas.map((d) => (
              <Link
                key={d.id}
                href={`/products?dosha=${d.slug}`}
                className="text-[11px] px-2 py-0.5 bg-sage/20 text-sage-header rounded-sm hover:bg-sage/30"
              >
                {d.name} Balancing
              </Link>
            ))}
          </div>

          {product.short_description && (
            <p className="text-xs sm:text-sm text-olive-text leading-relaxed pt-1">
              {product.short_description}
            </p>
          )}
        </div>

        {/* Right: Amazon-style Buy Box */}
        <div className="lg:col-span-3 bg-cream-card border border-olive-border rounded p-4 space-y-3">
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold text-olive-text">
              {formatINR(price)}
            </span>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="inline-flex items-center gap-1 text-xs text-olive-muted hover:text-amber-accent"
            >
              <Heart
                className={`w-4 h-4 ${
                  wishlisted ? "fill-amber-accent text-amber-accent" : ""
                }`}
              />
              <span>{wishlisted ? "Saved" : "Wishlist"}</span>
            </button>
          </div>

          <p
            className={`text-xs font-semibold ${
              inStock
                ? stock <= 5
                  ? "text-amber-accent"
                  : "text-sage-dark"
                : "text-red-700"
            }`}
          >
            {inStock
              ? stock <= 5
                ? `Only ${stock} left in stock`
                : "In Stock — Ready to Dispatch"
              : "Currently Out of Stock"}
          </p>

          {/* Quantity */}
          <div className="flex items-center gap-2">
            <label htmlFor="qty-select" className="text-xs font-medium">
              Qty:
            </label>
            <select
              id="qty-select"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              disabled={!inStock}
              className="px-2.5 py-1 bg-cream border border-olive-border rounded text-xs"
            >
              {Array.from({ length: Math.min(10, Math.max(1, stock)) }, (_, i) => i + 1).map(
                (n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                )
              )}
            </select>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              disabled={!inStock}
              onClick={handleAddToCart}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs sm:text-sm font-semibold disabled:opacity-50 transition-colors"
            >
              {addedFeedback ? (
                <Check className="w-4 h-4" />
              ) : (
                <ShoppingCart className="w-4 h-4" />
              )}
              <span>{addedFeedback ? "Added to Cart" : "Add to Cart"}</span>
            </button>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleOrderOnWhatsApp}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-amber-accent hover:bg-amber-hover text-cream-card text-xs sm:text-sm font-semibold disabled:opacity-50 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Order on WhatsApp</span>
            </button>
          </div>

          <p className="text-[11px] text-olive-muted leading-snug">
            No online payment gateway. Orders are confirmed manually with our clinic over WhatsApp.
          </p>

          {/* Delivery Pincode Checker */}
          <form
            onSubmit={handleCheckPincode}
            className="pt-3 border-t border-olive-border space-y-2"
          >
            <label
              htmlFor="pincode-check"
              className="text-xs font-semibold flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5 text-sage-dark" />
              <span>Check Delivery Pincode</span>
            </label>
            <div className="flex gap-1.5">
              <input
                id="pincode-check"
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="6-digit pincode"
                className="flex-1 min-w-0 px-2.5 py-1 bg-cream border border-olive-border rounded text-xs"
              />
              <button
                type="submit"
                disabled={checkingPin}
                className="px-2.5 py-1 bg-cream-muted hover:bg-sage/20 border border-olive-border rounded text-xs font-medium"
              >
                {checkingPin ? "..." : "Check"}
              </button>
            </div>
            {pincodeResult && (
              <p
                className={`text-[11px] ${
                  pincodeResult.ok ? "text-sage-dark" : "text-red-700"
                }`}
              >
                {pincodeResult.message}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Tabs: Description / Ingredients / Dosage / Benefits / Precautions */}
      <section className="bg-cream-card border border-olive-border rounded">
        <div className="flex overflow-x-auto border-b border-olive-border bg-cream-muted">
          {tabItems.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.key
                  ? "border-sage-header bg-cream-card text-olive-text font-semibold"
                  : "border-transparent text-olive-muted hover:text-olive-text"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="p-4 text-xs sm:text-sm text-olive-text leading-relaxed whitespace-pre-line">
          {activeTabContent}
        </div>
      </section>

      {/* Product Health Disclaimer */}
      <div className="bg-cream-card border border-olive-border rounded p-3 flex items-start gap-2 text-xs text-olive-muted">
        <ShieldAlert className="w-4 h-4 text-amber-accent shrink-0 mt-0.5" />
        <p>{HEALTH_DISCLAIMER}</p>
      </div>

      {/* Customer Reviews with Star Breakdown */}
      <section
        id="reviews"
        className="bg-cream-card border border-olive-border rounded p-4 space-y-4"
      >
        <h2 className="font-serif text-lg font-semibold text-olive-text border-b border-olive-border pb-2">
          Customer Reviews
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Star Breakdown */}
          <div className="md:col-span-4 space-y-3">
            <div className="flex items-center gap-2">
              <StarRating rating={product.avg_rating} size="md" />
              <span className="text-sm font-semibold">
                {product.avg_rating.toFixed(1)} out of 5
              </span>
            </div>
            <p className="text-xs text-olive-muted">
              Based on {reviews.length} customer review(s)
            </p>
            <div className="space-y-1.5">
              {starCounts.map(({ star, count }) => {
                const pct =
                  reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-10 text-olive-muted">{star} star</span>
                    <div className="flex-1 h-2.5 bg-cream-muted border border-olive-border rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-amber-accent"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-olive-muted">{pct}%</span>
                  </div>
                );
              })}
            </div>

            {/* Write a review */}
            <form
              onSubmit={handleReviewSubmit}
              className="pt-3 border-t border-olive-border space-y-2"
            >
              <h3 className="font-serif text-sm font-semibold">Write a Review</h3>
              <div className="flex items-center gap-2 text-xs">
                <label htmlFor="rev-rating">Rating:</label>
                <select
                  id="rev-rating"
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="px-2 py-1 bg-cream border border-olive-border rounded"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Review headline (optional)"
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded text-xs"
              />
              <textarea
                rows={3}
                required
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share your experience with this formulation..."
                className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded text-xs"
              />
              <button
                type="submit"
                disabled={submittingRev}
                className="px-3 py-1.5 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs font-semibold"
              >
                {submittingRev ? "Submitting..." : "Submit Review"}
              </button>
              {revStatus && (
                <p className="text-xs text-olive-muted">{revStatus}</p>
              )}
            </form>
          </div>

          {/* Review List */}
          <div className="md:col-span-8 space-y-3">
            {reviews.length === 0 ? (
              <p className="text-xs text-olive-muted">
                No reviews yet. Be the first to review this product.
              </p>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="border-b border-olive-border pb-3 last:border-b-0 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-olive-text">
                      {rev.author_name}
                    </span>
                    <span className="text-[11px] text-olive-muted">
                      {new Date(rev.created_at).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <StarRating rating={rev.rating} />
                    {rev.title && (
                      <span className="text-xs font-semibold text-olive-text">
                        {rev.title}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-olive-text leading-relaxed">
                    {rev.comment}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="font-serif text-lg font-semibold text-olive-text border-b border-olive-border pb-1.5 mb-3">
            Related Formulations
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
