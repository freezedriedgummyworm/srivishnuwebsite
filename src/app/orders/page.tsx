import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { getSiteSettings } from "@/lib/data/catalog";
import { formatINR } from "@/lib/format";
import { buildWhatsAppChatUrl } from "@/lib/whatsapp";
import { MessageCircle, Package } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const settings = await getSiteSettings();

  if (!isSupabaseConfigured()) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-cream-card border border-olive-border rounded p-6 text-center space-y-3">
          <Package className="w-8 h-8 text-sage-dark mx-auto" />
          <h1 className="font-serif text-xl font-semibold">Order History</h1>
          <p className="text-xs sm:text-sm text-olive-muted">
            Sign in once Supabase is connected to view your complete order history.
          </p>
          <Link
            href="/products"
            className="inline-block px-4 py-2 rounded bg-sage-dark text-cream-card text-xs font-semibold"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    return (
      <div className="max-w-md mx-auto px-4 py-10">
        <div className="bg-cream-card border border-olive-border rounded p-6 text-center space-y-3">
          <h1 className="font-serif text-xl font-semibold">Your Orders</h1>
          <p className="text-xs sm:text-sm text-olive-muted">
            Please sign in to view your past orders and status updates.
          </p>
          <Link
            href="/login"
            className="inline-block px-4 py-2 rounded bg-sage-dark text-cream-card text-xs font-semibold"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const { data: orders } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold text-olive-text border-b border-olive-border pb-2">
        Your Orders
      </h1>

      {!orders || orders.length === 0 ? (
        <div className="bg-cream-card border border-olive-border rounded p-6 text-center space-y-2">
          <p className="text-sm text-olive-muted">You have not placed any orders yet.</p>
          <Link
            href="/products"
            className="inline-block px-4 py-2 rounded bg-sage-dark text-cream-card text-xs font-semibold"
          >
            Shop Formulations
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-cream-card border border-olive-border rounded p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-olive-border pb-2 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-bold text-olive-text">
                    {order.order_number}
                  </span>
                  <span className="text-olive-muted">
                    Placed on {new Date(order.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-sm bg-sage/20 text-sage-header font-semibold">
                  {order.status}
                </span>
              </div>

              <ul className="space-y-1 text-xs">
                {(order.items || []).map(
                  (item: {
                    id: string;
                    product_name: string;
                    variant_label: string;
                    quantity: number;
                    line_total: number;
                  }) => (
                    <li key={item.id} className="flex justify-between gap-2">
                      <span>
                        {item.product_name} ({item.variant_label}) &times; {item.quantity}
                      </span>
                      <span className="font-medium">
                        {formatINR(Number(item.line_total))}
                      </span>
                    </li>
                  )
                )}
              </ul>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-olive-border pt-2 text-xs">
                <span className="font-bold text-sm">
                  Total: {formatINR(Number(order.total))}
                </span>

                {order.status === "Pending - WhatsApp" && (
                  <a
                    href={buildWhatsAppChatUrl(
                      settings.whatsapp_number,
                      `Hello! Following up on my order ${order.order_number}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-accent hover:bg-amber-hover text-cream-card font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Open WhatsApp</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
