"use client";

import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Product } from "@/types/store";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";

export function WishlistClient({ allProducts }: { allProducts: Product[] }) {
  const { wishlistIds } = useStore();
  const savedProducts = allProducts.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold text-olive-text border-b border-olive-border pb-2">
        Your Wishlist ({savedProducts.length})
      </h1>

      {savedProducts.length === 0 ? (
        <div className="bg-cream-card border border-olive-border rounded p-8 text-center space-y-3">
          <Heart className="w-9 h-9 text-sage-dark mx-auto" />
          <p className="text-sm text-olive-muted">
            No saved formulations yet. Tap the heart icon on any product to save it here.
          </p>
          <Link
            href="/products"
            className="inline-block px-4 py-2 rounded bg-sage-dark text-cream-card text-xs font-semibold"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
