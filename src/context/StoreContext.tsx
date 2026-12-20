"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CartItem, SiteSettings } from "@/types/store";
import { createClient } from "@/lib/supabase/client";

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  wishlistIds: string[];
  settings: SiteSettings;
  addToCart: (item: CartItem) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "ayur_store_cart_v1";
const WISHLIST_STORAGE_KEY = "ayur_store_wishlist_v1";

export function StoreProvider({
  children,
  initialSettings,
}: {
  children: React.ReactNode;
  initialSettings: SiteSettings;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed);
      }
      const savedWish = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWish) {
        const parsedWish = JSON.parse(savedWish);
        if (Array.isArray(parsedWish)) setWishlistIds(parsedWish);
      }
    } catch {
      // Ignore storage read errors
    }
    setHydrated(true);

    try {
      const supabase = createClient();
      supabase.auth
        .getUser()
        .then(({ data }) => {
          if (data.user) {
            setUserId(data.user.id);
            supabase
              .from("wishlists")
              .select("product_id")
              .eq("user_id", data.user.id)
              .then(({ data: rows }) => {
                if (rows) {
                  setWishlistIds(rows.map((r) => String(r.product_id)));
                }
              });
          }
        })
        .catch(() => {});
    } catch {
      // Supabase not configured yet
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage write errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage write errors
    }
  }, [wishlistIds, hydrated]);

  const addToCart = useCallback((item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.variantId === item.variantId);
      if (existing) {
        const nextQty = Math.min(existing.quantity + item.quantity, item.maxStock || 99);
        return prev.map((c) =>
          c.variantId === item.variantId ? { ...c, quantity: nextQty } : c
        );
      }
      return [...prev, item];
    });
  }, []);

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter((c) => c.variantId !== variantId);
      }
      return prev.map((c) =>
        c.variantId === variantId
          ? { ...c, quantity: Math.min(quantity, c.maxStock || 99) }
          : c
      );
    });
  }, []);

  const removeFromCart = useCallback((variantId: string) => {
    setCart((prev) => prev.filter((c) => c.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );

      if (userId) {
        const supabase = createClient();
        if (exists) {
          await supabase
            .from("wishlists")
            .delete()
            .eq("user_id", userId)
            .eq("product_id", productId);
        } else {
          await supabase
            .from("wishlists")
            .upsert({ user_id: userId, product_id: productId });
        }
      }
    },
    [userId, wishlistIds]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      cartSubtotal,
      wishlistIds,
      settings: initialSettings,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
    }),
    [
      cart,
      cartCount,
      cartSubtotal,
      wishlistIds,
      initialSettings,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
