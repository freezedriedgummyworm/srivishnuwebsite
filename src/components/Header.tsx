"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  User,
  Package,
  Heart,
  Menu,
  X,
  PhoneCall,
  HeartHandshake,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useStore } from "@/context/StoreContext";
import { Category } from "@/types/store";
import { formatINR, formatPhoneDisplay, formatPhoneTelHref } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

interface SuggestionItem {
  id: string;
  name: string;
  slug: string;
  form: string;
  price: number;
  mrp: number;
  imageUrl: string;
}

export function Header({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const { cartCount, wishlistIds, settings } = useStore();

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let subscription: { unsubscribe: () => void } | null = null;
    try {
      const supabase = createClient();
      supabase.auth
        .getUser()
        .then(({ data }) => {
          setUserEmail(data.user?.email || null);
        })
        .catch(() => {});

      const { data: listener } = supabase.auth.onAuthStateChange(
        (_event, session) => {
          setUserEmail(session?.user?.email || null);
        }
      );
      subscription = listener.subscription;
    } catch {
      // Supabase not configured yet
    }

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: trimmed });
        if (selectedCategory !== "all") {
          params.set("category", selectedCategory);
        }
        const res = await fetch(`/api/search?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions || []);
          setShowSuggestions(true);
        }
      } catch {
        // Ignore network errors during typing
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query, selectedCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  return (
    <header className="sticky top-0 z-40 bg-sage-header text-cream-card border-b border-sage-dark">
      {/* Announcement Strip */}
      {settings.announcement_enabled && settings.announcement_text && (
        <div className="bg-olive-text text-cream text-[11px] sm:text-xs py-1 px-3 text-center border-b border-sage-dark/40">
          {settings.announcement_text}
        </div>
      )}

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex flex-wrap items-center gap-2.5 sm:gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-1.5 rounded border border-sage/30 text-cream-card hover:bg-sage-dark"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <BrandLogo variant="light" />
        </div>

        {/* Amazon-style Search Bar with Category Dropdown & Autosuggest */}
        <div
          ref={searchContainerRef}
          className="order-3 md:order-2 w-full md:w-auto md:flex-1 relative"
        >
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-stretch bg-cream-card rounded border border-olive-border overflow-hidden"
          >
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter search by category"
              className="hidden sm:block bg-cream-muted text-olive-text text-xs px-2.5 border-r border-olive-border focus:outline-none max-w-[140px]"
            >
              <option value="all">All</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => {
                if (suggestions.length > 0) setShowSuggestions(true);
              }}
              placeholder="Search Ashwagandha, Triphala, Tailam, Churnas..."
              aria-label="Search Ayurvedic formulations"
              className="w-full px-3 py-1.5 sm:py-2 text-sm text-olive-text bg-cream-card placeholder:text-olive-muted focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="px-3.5 bg-amber-accent hover:bg-amber-hover text-cream-card transition-colors flex items-center justify-center"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Autosuggest Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-cream-card text-olive-text border border-olive-border rounded z-50 divide-y divide-olive-border">
              {suggestions.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  onClick={() => setShowSuggestions(false)}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-cream-muted transition-colors"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    width={36}
                    height={36}
                    className="w-9 h-9 object-contain bg-cream border border-olive-border rounded-sm shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-xs text-olive-muted">{item.form}</p>
                  </div>
                  <span className="text-sm font-semibold text-olive-text shrink-0">
                    {formatINR(item.price)}
                  </span>
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setShowSuggestions(false);
                  router.push(`/products?q=${encodeURIComponent(query.trim())}`);
                }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-sage-dark hover:bg-cream-muted"
              >
                View all search results for &ldquo;{query}&rdquo;
              </button>
            </div>
          )}
        </div>

        {/* Account, Orders, Wishlist, Cart */}
        <div className="order-2 md:order-3 ml-auto flex items-center gap-1.5 sm:gap-3 text-xs">
          <Link
            href={userEmail ? "/account" : "/login"}
            className="flex items-center gap-1.5 px-2 py-1.5 rounded hover:bg-sage-dark transition-colors"
            title={userEmail ? `Account (${userEmail})` : "Sign in or Register"}
          >
            <User className="w-4 h-4 shrink-0" />
            <div className="hidden lg:flex flex-col leading-tight">
              <span className="text-[10px] text-cream/80">
                {userEmail ? "Account" : "Hello, Sign in"}
              </span>
              <span className="font-semibold">
                {userEmail ? userEmail.split("@")[0] : "Profile"}
              </span>
            </div>
          </Link>

          <Link
            href="/orders"
            className="hidden sm:flex items-center gap-1.5 px-2 py-1.5 rounded hover:bg-sage-dark transition-colors"
          >
            <Package className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline font-semibold">Orders</span>
          </Link>

          <Link
            href="/wishlist"
            className="relative flex items-center gap-1 px-2 py-1.5 rounded hover:bg-sage-dark transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="w-4 h-4 shrink-0" />
            {wishlistIds.length > 0 && (
              <span className="text-[11px] font-semibold text-amber-accent">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-sage/40 bg-sage-dark hover:bg-amber-accent text-cream-card font-semibold transition-colors"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span>Cart</span>
            <span className="px-1.5 py-0.5 text-[11px] rounded bg-sage-header text-cream-card">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Category Nav Bar */}
      <nav
        aria-label="Category navigation"
        className="bg-sage-dark border-t border-sage/20"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-1.5 flex items-center gap-4 overflow-x-auto text-xs font-medium text-cream-card whitespace-nowrap">
          <Link href="/products" className="hover:underline underline-offset-4">
            All Products
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="hover:underline underline-offset-4"
            >
              {cat.name}
            </Link>
          ))}
          <div className="ml-auto flex items-center gap-4">
            <a
              href={formatPhoneTelHref(settings.whatsapp_number)}
              className="hidden sm:inline-flex items-center gap-1 text-cream/90 hover:text-amber-accent"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{formatPhoneDisplay(settings.whatsapp_number)}</span>
            </a>
            <Link
              href="/consult"
              className="inline-flex items-center gap-1 text-amber-accent font-semibold hover:underline underline-offset-4"
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>Wellness Guidance</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-cream-card text-olive-text border-t border-olive-border px-4 py-3 space-y-2 text-sm">
          <div className="grid grid-cols-2 gap-2 pb-2 border-b border-olive-border">
            <Link
              href={userEmail ? "/account" : "/login"}
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 bg-cream rounded border border-olive-border font-medium"
            >
              {userEmail ? "My Account" : "Sign In / Register"}
            </Link>
            <Link
              href="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 bg-cream rounded border border-olive-border font-medium"
            >
              My Orders
            </Link>
          </div>
          <Link
            href="/consult"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 font-semibold text-sage-dark"
          >
            Wellness Guidance
          </Link>
          <a
            href={formatPhoneTelHref(settings.whatsapp_number)}
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 font-medium"
          >
            Call: {formatPhoneDisplay(settings.whatsapp_number)}
          </a>
          <Link
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5"
          >
            About Us
          </Link>
          <Link
            href="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5"
          >
            Contact Us
          </Link>
        </div>
      )}
    </header>
  );
}
