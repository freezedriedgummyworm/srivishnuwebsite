import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/data/catalog";
import { formatINR } from "@/lib/format";
import { PrintButton } from "@/components/admin/PrintButton";

export const dynamic = "force-dynamic";

export default async function OrderInvoicePage({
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
    <div className="max-w-3xl mx-auto bg-white text-black p-6 border border-olive-border print:border-0 print:p-0 space-y-5 text-xs">
      <div className="flex items-start justify-between border-b pb-4">
        <div>
          <h1 className="font-serif text-xl font-bold">{settings.brand_name}</h1>
          <p>{settings.clinic_address}</p>
          <p>Email: {settings.clinic_email}</p>
        </div>
        <div className="text-right space-y-1">
          <p className="text-base font-bold uppercase">Tax Invoice</p>
          <p>Order ID: {order.order_number}</p>
          <p>Date: {new Date(order.created_at).toLocaleDateString("en-IN")}</p>
          {order.payment_method && <p>Payment: {order.payment_method}</p>}
        </div>
      </div>

      <div className="flex justify-end">
        <PrintButton label="Print / Save Invoice as PDF" />
      </div>

      <div className="grid grid-cols-2 gap-4 border p-3 rounded">
        <div>
          <p className="font-bold uppercase text-[11px] mb-1">Bill / Ship To</p>
          <p className="font-semibold">{order.customer_name}</p>
          <p>{order.address}</p>
          <p>
            {order.city}, {order.state} - {order.pincode}
          </p>
          <p>Phone: {order.customer_phone}</p>
        </div>
        <div className="text-right">
          <p className="font-bold uppercase text-[11px] mb-1">Dispatch Details</p>
          <p>Status: {order.status}</p>
          {order.courier_name && <p>Courier: {order.courier_name}</p>}
          {order.tracking_id && <p>Tracking ID: {order.tracking_id}</p>}
        </div>
      </div>

      <table className="w-full border-collapse border text-left">
        <thead>
          <tr className="bg-gray-100 border-b">
            <th className="p-2 border">#</th>
            <th className="p-2 border">Item</th>
            <th className="p-2 border">Pack</th>
            <th className="p-2 border">GST %</th>
            <th className="p-2 border text-right">Qty</th>
            <th className="p-2 border text-right">Rate</th>
            <th className="p-2 border text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {(order.items || []).map(
            (
              item: {
                id: string;
                product_name: string;
                variant_label: string;
                gst_percent?: number;
                quantity: number;
                unit_price: number;
                line_total: number;
              },
              idx: number
            ) => (
              <tr key={item.id} className="border-b">
                <td className="p-2 border">{idx + 1}</td>
                <td className="p-2 border">{item.product_name}</td>
                <td className="p-2 border">{item.variant_label}</td>
                <td className="p-2 border">{item.gst_percent ?? 12}%</td>
                <td className="p-2 border text-right">{item.quantity}</td>
                <td className="p-2 border text-right">
                  {formatINR(Number(item.unit_price))}
                </td>
                <td className="p-2 border text-right">
                  {formatINR(Number(item.line_total))}
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>

      <div className="flex justify-end">
        <div className="w-64 space-y-1 text-xs">
          <div className="flex justify-between">
            <span>Subtotal (GST Inclusive):</span>
            <span>{formatINR(Number(order.subtotal))}</span>
          </div>
          {Number(order.discount_amount) > 0 && (
            <div className="flex justify-between">
              <span>Discount ({order.coupon_code}):</span>
              <span>-{formatINR(Number(order.discount_amount))}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Shipping:</span>
            <span>{formatINR(Number(order.shipping_amount))}</span>
          </div>
          <div className="flex justify-between border-t pt-1 font-bold text-sm">
            <span>Grand Total:</span>
            <span>{formatINR(Number(order.total))}</span>
          </div>
        </div>
      </div>

      <p className="text-[10px] text-gray-600 border-t pt-3">
        This is a computer-generated invoice for {settings.brand_name}. All product prices are inclusive of applicable GST.
      </p>
    </div>
  );
}
