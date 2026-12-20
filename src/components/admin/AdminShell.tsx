"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  FolderTree,
  SlidersHorizontal,
  ClipboardList,
  Users,
  MessageSquare,
  Tag,
  Image as ImageIcon,
  Truck,
  Stethoscope,
  FileText,
  Settings,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/products", label: "Products & CSV", icon: ShoppingBag },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/filters", label: "Filters & Attributes", icon: SlidersHorizontal },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
  { href: "/admin/banners", label: "Banners & Home", icon: ImageIcon },
  { href: "/admin/shipping", label: "Shipping & Pincodes", icon: Truck },
  { href: "/admin/consultations", label: "Consultations", icon: Stethoscope },
  { href: "/admin/pages", label: "Static Pages", icon: FileText },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
];

export function AdminShell({
  children,
  adminEmail,
  brandName,
}: {
  children: React.ReactNode;
  adminEmail: string;
  brandName: string;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navContent = (
    <nav className="space-y-0.5 text-xs">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded transition-colors ${
              active
                ? "bg-sage-dark text-cream-card font-semibold"
                : "text-olive-text hover:bg-cream-muted"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-cream text-olive-text flex flex-col">
      <header className="print:hidden bg-sage-header text-cream-card border-b border-sage-dark px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded border border-sage/30"
            aria-label="Toggle admin menu"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <span className="font-serif text-base sm:text-lg font-semibold">
            {brandName} &mdash; Admin
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="hidden sm:inline text-cream/80">{adminEmail}</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-sage-dark hover:bg-amber-accent text-cream-card font-medium"
          >
            <span>View Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        <aside className="print:hidden hidden lg:block w-56 shrink-0 bg-cream-card border-r border-olive-border p-3">
          {navContent}
        </aside>

        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-olive-text/50"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative w-64 bg-cream-card h-full overflow-y-auto p-3 border-r border-olive-border z-10">
              {navContent}
            </aside>
          </div>
        )}

        <main className="flex-1 min-w-0 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
