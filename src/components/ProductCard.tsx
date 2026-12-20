"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingCart, Check } from "lucide-react";
import { Product } from "@/types/store";
import {
  formatINR,
  getDefaultVariant,
  getDiscountPercent,
  getPrimaryImage,
} from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { StarRating } from "@/components/StarRating";

interface ProductCardProps {
  product: Product;
  layout?: "grid" | "list";
}

export function ProductCard({ product, layout = "grid" }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const defaultVariant = getDefaultVariant(product);
  const [selectedVariantId, setSelectedVariantId] = useState(
    defaultVariant?.id || ""
  );
  const [added, setAdded] = useState(false);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) || defaultVariant;
  const price = activeVariant?.price ?? 0;
  const mrp = activeVariant?.mrp ?? price;
  const discount = getDiscountPercent(price, mrp);
  const inStock = (activeVariant?.stock ?? 0) > 0;
  const imageUrl = getPrimaryImage(product);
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
      imageUrl,
      quantity: 1,
      maxStock: activeVariant.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  if (layout === "list") {
    return (
      <article className="bg-cream-card border border-olive-border rounded p-3 flex flex-col sm:flex-row gap-4">
        <Link
          href={`/products/${product.slug}`}
          className="relative w-full sm:w-44 h-44 bg-cream border border-olive-border rounded-sm shrink-0 flex items-center justify-center overflow-hidden"
        >
          <Image
            src={imageUrl}
            alt={product.name}
            width={176}
            height={176}
            className="w-full h-full object-contain p-2"
          />
          {discount > 0 && (
            <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[11px] font-semibold bg-amber-accent text-cream-card rounded-sm">
              {discount}% OFF
            </span>
          )}
        </Link>

        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          <div>
            <div className="flex items-start justify-between gap-2">
              <Link
                href={`/products/${product.slug}`}
                className="font-serif text-base font-semibold text-olive-text hover:text-sage-dark leading-snug"
              >
                {product.name}
              </Link>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="p-1 text-olive-muted hover:text-amber-accent"
              >
                <Heart
                  className={`w-4 h-4 ${
                    wishlisted ? "fill-amber-accent text-amber-accent" : ""
                  }`}
                />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <StarRating rating={product.avg_rating} count={product.review_count} />
              {product.form && (
                <span className="text-[11px] px-1.5 py-0.5 bg-cream-muted border border-olive-border rounded-sm text-olive-muted">
                  {product.form.name}
                </span>
              )}
              {product.doshas.map((d) => (
                <span
                  key={d.id}
                  className="text-[11px] px-1.5 py-0.5 bg-sage/20 text-sage-header rounded-sm"
                >
                  {d.name}
                </span>
              ))}
            </div>
            {product.short_description && (
              <p className="text-xs text-olive-muted mt-2 line-clamp-2">
                {product.short_description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-olive-border">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-olive-text">
                  {formatINR(price)}
                </span>
                {mrp > price && (
                  <span className="text-xs text-olive-muted line-through">
                    {formatINR(mrp)}
                  </span>
                )}
                {activeVariant && (
                  <span className="text-xs text-olive-muted">
                    / {activeVariant.label}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-olive-muted">
                {inStock ? "In stock · Inclusive of GST" : "Currently out of stock"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {product.variants.length > 1 && (
                <select
                  value={selectedVariantId}
                  onChange={(e) => setSelectedVariantId(e.target.value)}
                  aria-label="Select pack size"
                  className="text-xs px-2 py-1.5 bg-cream border border-olive-border rounded text-olive-text"
                >
                  {product.variants.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label} - {formatINR(v.price)}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                disabled={!inStock}
                onClick={handleAddToCart}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-sage-dark hover:bg-amber-accent text-cream-card disabled:opacity-50 transition-colors"
              >
                {added ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
                <span>{added ? "Added" : inStock ? "Add to Cart" : "Out of Stock"}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-cream-card border border-olive-border rounded p-2.5 flex flex-col justify-between">
      <div>
        <div className="relative bg-cream border border-olive-border rounded-sm mb-2 overflow-hidden">
          <Link href={`/products/${product.slug}`} className="block aspect-square p-2">
            <Image
              src={imageUrl}
              alt={product.name}
              width={260}
              height={260}
              className="w-full h-full object-contain"
            />
          </Link>
          {discount > 0 && (
            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[10px] font-semibold bg-amber-accent text-cream-card rounded-sm">
              -{discount}%
            </span>
          )}
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label="Toggle wishlist"
            className="absolute top-1.5 right-1.5 p-1 bg-cream-card/90 border border-olive-border rounded-sm text-olive-muted hover:text-amber-accent"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                wishlisted ? "fill-amber-accent text-amber-accent" : ""
              }`}
            />
          </button>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="block text-sm font-medium text-olive-text hover:text-sage-dark leading-snug line-clamp-2 min-h-[2.4rem]"
        >
          {product.name}
        </Link>

        <div className="mt-1 flex items-center justify-between gap-1">
          <StarRating rating={product.avg_rating} count={product.review_count} />
          {product.form && (
            <span className="text-[10px] text-olive-muted truncate">
              {product.form.name}
            </span>
          )}
        </div>
      </div>

      <div className="mt-2.5 pt-2 border-t border-olive-border space-y-2">
        <div className="flex items-baseline justify-between gap-1">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold text-olive-text">
              {formatINR(price)}
            </span>
            {mrp > price && (
              <span className="text-[11px] text-olive-muted line-through">
                {formatINR(mrp)}
              </span>
            )}
          </div>
          {activeVariant && (
            <span className="text-[11px] text-olive-muted">{activeVariant.label}</span>
          )}
        </div>

        {product.variants.length > 1 && (
          <select
            value={selectedVariantId}
            onChange={(e) => setSelectedVariantId(e.target.value)}
            aria-label="Select pack size"
            className="w-full text-[11px] px-2 py-1 bg-cream border border-olive-border rounded text-olive-text"
          >
            {product.variants.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label} ({formatINR(v.price)})
              </option>
            ))}
          </select>
        )}

        <button
          type="button"
          disabled={!inStock}
          onClick={handleAddToCart}
          className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold bg-sage-dark hover:bg-amber-accent text-cream-card disabled:opacity-50 transition-colors"
        >
          {added ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
          <span>{added ? "Added to Cart" : inStock ? "Add to Cart" : "Out of Stock"}</span>
        </button>
      </div>
    </article>
  );
}
