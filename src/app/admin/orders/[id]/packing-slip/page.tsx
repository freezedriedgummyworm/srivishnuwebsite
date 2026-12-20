import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/data/catalog";
import { PrintButton } from "@/components/admin/PrintButton";

export const dynamic = "force-dynamic";

export default async function OrderPackingSlipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const db = createAdminClient() || supabase;

  const [{ data: order }, settings] = await Promise.all([
    db
      .from("orders")
      .select("*, items:order_items(*)")
      .eq("id", id)
      .maybeSingle(),
    getSiteSettings(),
  ]);

  if (!order) notFound();

  return (
    <div className="max-w-2xl mx-auto bg-white text-black p-6 border border-olive-border print:border-0 print:p-0 space-y-5 text-xs">
      <div className="flex items-start justify-between border-b pb-3">
        <div>
          <h1 className="font-serif text-lg font-bold">{settings.brand_name}</h1>
          <p className="font-semibold uppercase text-[11px] mt-1">Packing Slip</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-sm">Order: {order.order_number}</p>
          <p>Date: {new Date(order.created_at).toLocaleDateString("en-IN")}</p>
          {order.courier_name && <p>Courier: {order.courier_name}</p>}
          {order.tracking_id && <p>AWB: {order.tracking_id}</p>}
        </div>
      </div>

      <div className="flex justify-end">
        <PrintButton label="Print / Save Packing Slip as PDF" />
      </div>

      <div className="border p-3 rounded space-y-1">
        <p className="font-bold uppercase text-[11px]">Deliver To:</p>
        <p className="text-sm font-bold">{order.customer_name}</p>
        <p>{order.address}</p>
        <p>
          {order.city}, {order.state} - <strong>{order.pincode}</strong>
        </p>
        <p>Mobile: {order.customer_phone}</p>
      </div>

      <table className="w-full border-collapse border text-left">
        <thead>
          <tr className="bg-gray-100 border-b">
            <th className="p-2 border">Packed</th>
            <th className="p-2 border">SKU</th>
            <th className="p-2 border">Product</th>
            <th className="p-2 border">Pack Size</th>
            <th className="p-2 border text-right">Qty</th>
          </tr>
        </thead>
        <tbody>
          {(order.items || []).map(
            (item: {
              id: string;
              sku?: string | null;
              product_name: string;
              variant_label: string;
              quantity: number;
            }) => (
              <tr key={item.id} className="border-b">
                <td className="p-2 border w-12 text-center">[ &nbsp; ]</td>
                <td className="p-2 border">{item.sku || "-"}</td>
                <td className="p-2 border">{item.product_name}</td>
                <td className="p-2 border">{item.variant_label}</td>
                <td className="p-2 border text-right font-bold">{item.quantity}</td>
              </tr>
            )
          )}
        </tbody>
      </table>

      {order.notes && (
        <div className="border p-2.5 rounded">
          <p className="font-bold">Customer Notes:</p>
          <p>{order.notes}</p>
        </div>
      )}
    </div>
  );
}
