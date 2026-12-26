"use client";

import Link from "next/link";
import { MessageCircle, ShieldAlert } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useStore } from "@/context/StoreContext";
import { HEALTH_DISCLAIMER, formatPhoneDisplay, formatPhoneTelHref } from "@/lib/format";
import { buildWhatsAppChatUrl } from "@/lib/whatsapp";

export function Footer() {
  const { settings } = useStore();
  const chatUrl = buildWhatsAppChatUrl(settings.whatsapp_number);

  return (
    <footer className="bg-sage-header text-cream-card border-t border-sage-dark mt-10">
      {/* Health Disclaimer Strip */}
      <div className="bg-sage-dark/90 border-b border-sage/20">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 flex items-start gap-2 text-xs text-cream/95">
          <ShieldAlert className="w-4 h-4 text-amber-accent shrink-0 mt-0.5" />
          <p className="leading-relaxed">{HEALTH_DISCLAIMER}</p>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs sm:text-sm">
        <div className="space-y-3">
          <BrandLogo variant="light" />
          <p className="text-xs text-cream/85 leading-relaxed">
            Customer Support &middot; Our Team
            <br />
            Phone / WhatsApp:{" "}
            <a
              href={formatPhoneTelHref(settings.whatsapp_number)}
              className="underline hover:text-amber-accent"
            >
              {formatPhoneDisplay(settings.whatsapp_number)}
            </a>
            <br />
            {settings.clinic_address}
            <br />
            {settings.clinic_hours}
          </p>
          <a
            href={chatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-2 rounded bg-amber-accent hover:bg-amber-hover text-cream-card text-xs font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat with us on WhatsApp</span>
          </a>
        </div>

        <div>
          <h3 className="font-serif text-sm font-semibold text-cream-card mb-2.5">
            Shop Ayurveda
          </h3>
          <ul className="space-y-1.5 text-xs text-cream/85">
            <li>
              <Link href="/products" className="hover:underline">
                All Formulations
              </Link>
            </li>
            <li>
              <Link href="/products?sort=bestseller" className="hover:underline">
                Best Sellers
              </Link>
            </li>
            <li>
              <Link href="/products?sort=newest" className="hover:underline">
                New Arrivals
              </Link>
            </li>
            <li>
              <Link href="/products?dosha=vata" className="hover:underline">
                Vata Balancing
              </Link>
            </li>
            <li>
              <Link href="/products?dosha=pitta" className="hover:underline">
                Pitta Balancing
              </Link>
            </li>
            <li>
              <Link href="/products?dosha=kapha" className="hover:underline">
                Kapha Balancing
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-sm font-semibold text-cream-card mb-2.5">
            Clinic &amp; Account
          </h3>
          <ul className="space-y-1.5 text-xs text-cream/85">
            <li>
              <Link href="/consult" className="hover:underline">
                Wellness Guidance
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:underline">
                My Account
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:underline">
                Order History
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="hover:underline">
                Wishlist
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:underline">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:underline">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-sm font-semibold text-cream-card mb-2.5">
            Policies &amp; Help
          </h3>
          <ul className="space-y-1.5 text-xs text-cream/85">
            <li>
              <Link href="/faq" className="hover:underline">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/shipping-policy" className="hover:underline">
                Shipping Policy
              </Link>
            </li>
            <li>
              <Link href="/refund-policy" className="hover:underline">
                Refund &amp; Cancellation Policy
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:underline">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:underline">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="bg-olive-text border-t border-sage-dark/40">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-cream/80">
          <span>
            &copy; {new Date().getFullYear()} {settings.brand_name}. All rights reserved.
          </span>
          <span>
            Orders placed via WhatsApp &middot; Manual confirmation &amp; payment arranged by Customer Support
          </span>
        </div>
      </div>
    </footer>
  );
}
