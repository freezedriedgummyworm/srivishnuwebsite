"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Banner } from "@/types/store";

export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;
  const active = banners[index] || banners[0];

  return (
    <section
      aria-label="Featured promotions"
      className="relative bg-sage-header text-cream-card border border-sage-dark rounded overflow-hidden"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 items-center min-h-[170px] sm:min-h-[200px]">
        <div className="md:col-span-8 px-6 sm:px-10 py-5 space-y-2.5">
          <span className="inline-block text-[11px] uppercase tracking-wider font-semibold text-amber-accent">
            Clinic Pharmacy Highlights
          </span>
          <h1 className="font-serif text-xl sm:text-2xl font-semibold text-cream-card leading-snug">
            {active.title}
          </h1>
          {active.subtitle && (
            <p className="text-xs sm:text-sm text-cream/90 max-w-2xl">
              {active.subtitle}
            </p>
          )}
          {active.cta_href && (
            <div className="pt-1">
              <Link
                href={active.cta_href}
                className="inline-block px-4 py-2 rounded bg-amber-accent hover:bg-amber-hover text-cream-card text-xs sm:text-sm font-semibold transition-colors"
              >
                {active.cta_label || "Shop Now"}
              </Link>
            </div>
          )}
        </div>

        <div className="hidden md:flex md:col-span-4 h-full bg-sage-dark/50 border-l border-sage/20 items-center justify-center p-4">
          {active.image_url ? (
            <Image
              src={active.image_url}
              alt={active.title}
              width={320}
              height={180}
              className="w-full h-40 object-cover rounded-sm"
            />
          ) : (
            <div className="text-center space-y-1 px-4">
              <p className="font-serif text-base text-cream-card">
                Classical &amp; Proprietary Care
              </p>
              <p className="text-xs text-cream/80">
                Small-batch herbs · Verified sourcing · Direct WhatsApp confirmation
              </p>
            </div>
          )}
        </div>
      </div>

      {banners.length > 1 && (
        <>
          <button
            type="button"
            onClick={() =>
              setIndex((prev) => (prev - 1 + banners.length) % banners.length)
            }
            aria-label="Previous banner"
            className="absolute left-1.5 top-1/2 -translate-y-1/2 p-1 rounded bg-olive-text/70 hover:bg-olive-text text-cream-card"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % banners.length)}
            aria-label="Next banner"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded bg-olive-text/70 hover:bg-olive-text text-cream-card"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {banners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to banner ${i + 1}`}
                className={`h-1.5 rounded-sm transition-all ${
                  i === index ? "w-5 bg-amber-accent" : "w-2 bg-cream/40"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
