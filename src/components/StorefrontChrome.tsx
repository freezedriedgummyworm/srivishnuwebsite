"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileWhatsAppFloat } from "@/components/MobileWhatsAppFloat";
import { Category } from "@/types/store";

export function StorefrontChrome({
  children,
  categories,
}: {
  children: React.ReactNode;
  categories: Category[];
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col text-olive-text">
      <Header categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileWhatsAppFloat />
    </div>
  );
}
