import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const supabase = await createClient();
  const db = createAdminClient() || supabase;

  const [{ data: profiles }, { data: orders }] = await Promise.all([
    db.from("profiles").select("*").order("created_at", { ascending: false }),
    db.from("orders").select("user_id, total, status"),
  ]);

  const statsMap = new Map<string, { count: number; spent: number }>();
  for (const o of orders || []) {
    if (!o.user_id) continue;
    const prev = statsMap.get(o.user_id) || { count: 0, spent: 0 };
    statsMap.set(o.user_id, {
      count: prev.count + 1,
      spent:
        prev.spent +
        (!["Cancelled", "Returned"].includes(o.status) ? Number(o.total || 0) : 0),
    });
  }

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold border-b border-olive-border pb-2">
        Registered Customers
      </h1>

      <div className="bg-cream-card border border-olive-border rounded overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-cream-muted border-b border-olive-border">
            <tr>
              <th className="p-2.5">Name</th>
              <th className="p-2.5">Email</th>
              <th className="p-2.5">Phone</th>
              <th className="p-2.5">Role</th>
              <th className="p-2.5">Orders</th>
              <th className="p-2.5">Total Spent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-olive-border">
            {(profiles || []).map((p) => {
              const st = statsMap.get(p.id) || { count: 0, spent: 0 };
              return (
                <tr key={p.id}>
                  <td className="p-2.5 font-medium">{p.full_name || "-"}</td>
                  <td className="p-2.5">{p.email || "-"}</td>
                  <td className="p-2.5">{p.phone || "-"}</td>
                  <td className="p-2.5 uppercase text-[11px]">{p.role}</td>
                  <td className="p-2.5">{st.count}</td>
                  <td className="p-2.5 font-semibold">{formatINR(st.spent)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
