"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { useStore } from "@/context/StoreContext";

interface BrandLogoProps {
  variant?: "light" | "dark";
  shape?: "auto" | "normal" | "round";
}

export function BrandLogo({ variant = "light", shape = "auto" }: BrandLogoProps) {
  const { settings } = useStore();
  const [normalError, setNormalError] = useState(false);
  const [roundError, setRoundError] = useState(false);

  const textColor = variant === "light" ? "text-cream-card" : "text-olive-text";
  const brandName = settings.brand_name || siteConfig.brandName;
  const useImg = settings.use_image_logo ?? siteConfig.logo.useImage;
  const normalSrc = !normalError ? settings.logo_url || siteConfig.logo.src : null;
  const roundSrc = !roundError
    ? settings.round_logo_url || siteConfig.logo.roundSrc
    : null;

  const showImages = useImg && (Boolean(normalSrc) || Boolean(roundSrc));

  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent rounded"
    >
      {showImages ? (
        <>
          {shape === "round" && roundSrc && (
            <span className="h-9 w-9 rounded-full overflow-hidden border border-cream/40 bg-cream-card shrink-0 inline-flex items-center justify-center">
              <Image
                src={roundSrc}
                alt={brandName}
                width={40}
                height={40}
                onError={() => setRoundError(true)}
                className="h-full w-full object-cover scale-[1.06]"
                priority
              />
            </span>
          )}

          {shape === "normal" && normalSrc && (
            <span className="rounded bg-cream-card px-2 py-0.5 border border-olive-border/60 inline-flex items-center">
              <Image
                src={normalSrc}
                alt={brandName}
                width={siteConfig.logo.width}
                height={siteConfig.logo.height}
                onError={() => setNormalError(true)}
                className="h-8 w-auto object-contain"
                priority
              />
            </span>
          )}

          {shape === "auto" && (
            <>
              {roundSrc && (
                <span className="h-9 w-9 rounded-full overflow-hidden border border-cream/40 bg-cream-card shrink-0 inline-flex items-center justify-center">
                  <Image
                    src={roundSrc}
                    alt={brandName}
                    width={40}
                    height={40}
                    onError={() => setRoundError(true)}
                    className="h-full w-full object-cover scale-[1.06]"
                    priority
                  />
                </span>
              )}
              {normalSrc && (
                <span
                  className={`${
                    roundSrc ? "hidden sm:inline-flex" : "inline-flex"
                  } rounded bg-cream-card px-2 py-0.5 border border-olive-border/60 items-center`}
                >
                  <Image
                    src={normalSrc}
                    alt={brandName}
                    width={siteConfig.logo.width}
                    height={siteConfig.logo.height}
                    onError={() => setNormalError(true)}
                    className="h-8 w-auto object-contain"
                    priority
                  />
                </span>
              )}
            </>
          )}

          {shape === "round" && (
            <span
              className={`font-serif text-base sm:text-lg font-semibold tracking-tight ${textColor}`}
            >
              {brandName}
            </span>
          )}
        </>
      ) : (
        <span
          className={`font-serif text-base sm:text-lg font-semibold tracking-tight ${textColor}`}
        >
          {brandName}
        </span>
      )}
    </Link>
  );
}
