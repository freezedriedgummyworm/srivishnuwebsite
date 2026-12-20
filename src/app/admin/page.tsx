import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const db = createAdminClient() || supabase;

  const [{ data: orders }, { data: lowStockVariants }, { data: orderItems }] =
    await Promise.all([
      db
        .from("orders")
        .select("id, order_number, status, total, created_at, customer_name")
        .order("created_at", { ascending: false }),
      db
        .from("product_variants")
        .select("id, label, sku, stock, product:products(name, slug)")
        .lte("stock", 5)
        .eq("is_active", true)
        .order("stock", { ascending: true })
        .limit(10),
      db
        .from("order_items")
        .select("product_name, quantity, line_total"),
    ]);

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfWeek = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  const validOrders = (orders || []).filter(
    (o) => !["Cancelled", "Returned"].includes(o.status)
  );

  const salesToday = validOrders
    .filter((o) => new Date(o.created_at).getTime() >= startOfToday)
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const salesWeek = validOrders
    .filter((o) => new Date(o.created_at).getTime() >= startOfWeek)
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const salesMonth = validOrders
    .filter((o) => new Date(o.created_at).getTime() >= startOfMonth)
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const statusCounts = new Map<string, number>();
  for (const o of orders || []) {
    statusCounts.set(o.status, (statusCounts.get(o.status) || 0) + 1);
  }

  const productTotals = new Map<string, { qty: number; revenue: number }>();
  for (const item of orderItems || []) {
    const prev = productTotals.get(item.product_name) || { qty: 0, revenue: 0 };
    productTotals.set(item.product_name, {
      qty: prev.qty + Number(item.quantity || 0),
      revenue: prev.revenue + Number(item.line_total || 0),
    });
  }
  const topProducts = Array.from(productTotals.entries())
    .sort((a, b) => b[1].qty - a[1].qty)
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="border-b border-olive-border pb-2 flex items-center justify-between">
        <h1 className="font-serif text-xl sm:text-2xl font-semibold">
          Clinic Store Dashboard
        </h1>
        <Link
          href="/admin/orders"
          className="px-3 py-1.5 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs font-semibold"
        >
          Manage Orders
        </Link>
      </div>

      {/* Sales Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-cream-card border border-olive-border rounded p-4">
          <p className="text-xs text-olive-muted">Sales Today</p>
          <p className="text-2xl font-bold text-olive-text mt-1">
            {formatINR(salesToday)}
          </p>
        </div>
        <div className="bg-cream-card border border-olive-border rounded p-4">
          <p className="text-xs text-olive-muted">Sales Last 7 Days</p>
          <p className="text-2xl font-bold text-olive-text mt-1">
            {formatINR(salesWeek)}
          </p>
        </div>
        <div className="bg-cream-card border border-olive-border rounded p-4">
          <p className="text-xs text-olive-muted">Sales This Month</p>
          <p className="text-2xl font-bold text-sage-dark mt-1">
            {formatINR(salesMonth)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Orders by Status */}
        <section className="lg:col-span-4 bg-cream-card border border-olive-border rounded p-4 space-y-3">
          <h2 className="font-serif text-base font-semibold border-b border-olive-border pb-1.5">
            Orders by Status
          </h2>
          <div className="space-y-1.5 text-xs">
            {[
              "Pending - WhatsApp",
              "Confirmed",
              "Payment Received",
              "Packed",
              "Shipped",
              "Delivered",
              "Cancelled",
              "Returned",
            ].map((st) => (
              <div key={st} className="flex justify-between py-1 border-b border-olive-border/50 last:border-b-0">
                <span>{st}</span>
                <span className="font-bold">{statusCounts.get(st) || 0}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Low Stock Alerts */}
        <section className="lg:col-span-4 bg-cream-card border border-olive-border rounded p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-olive-border pb-1.5">
            <h2 className="font-serif text-base font-semibold">
              Low-Stock Alerts (&le; 5)
            </h2>
            <Link href="/admin/products" className="text-xs text-sage-dark hover:underline">
              Products
            </Link>
          </div>
          {!lowStockVariants || lowStockVariants.length === 0 ? (
            <p className="text-xs text-olive-muted">All variants are well stocked.</p>
          ) : (
            <ul className="space-y-1.5 text-xs">
              {lowStockVariants.map((v) => {
                const prod = v.product as unknown as { name?: string } | null;
                return (
                  <li
                    key={v.id}
                    className="flex justify-between gap-2 py-1 border-b border-olive-border/50 last:border-b-0"
                  >
                    <span className="truncate">
                      {prod?.name || "Product"} ({v.label})
                    </span>
                    <span className="font-bold text-amber-accent shrink-0">
                      {v.stock} left
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Top Products */}
        <section className="lg:col-span-4 bg-cream-card border border-olive-border rounded p-4 space-y-3">
          <h2 className="font-serif text-base font-semibold border-b border-olive-border pb-1.5">
            Top Products
          </h2>
          {topProducts.length === 0 ? (
            <p className="text-xs text-olive-muted">No order items recorded yet.</p>
          ) : (
            <ul className="space-y-1.5 text-xs">
              {topProducts.map(([name, stat]) => (
                <li
                  key={name}
                  className="flex justify-between gap-2 py-1 border-b border-olive-border/50 last:border-b-0"
                >
                  <span className="truncate">{name}</span>
                  <span className="font-semibold shrink-0">
                    {stat.qty} sold ({formatINR(stat.revenue)})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
