"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle, Printer, FileText, Search } from "lucide-react";
import { OrderRecord } from "@/types/store";
import { formatINR } from "@/lib/format";
import { buildCustomerOrderUpdateUrl } from "@/lib/whatsapp";
import { useStore } from "@/context/StoreContext";

const ORDER_STATUSES = [
  "Pending - WhatsApp",
  "Confirmed",
  "Payment Received",
  "Packed",
  "Shipped",
  "Delivered",
  "Cancelled",
  "Returned",
];

const PAYMENT_METHODS = ["", "UPI", "Bank transfer", "COD", "Cash"];

export default function AdminOrdersPage() {
  const { settings } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [edits, setEdits] = useState<
    Record<
      string,
      {
        status: string;
        payment_method: string;
        courier_name: string;
        tracking_id: string;
        internal_notes: string;
      }
    >
  >({});

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());

    const res = await fetch(`/api/admin/orders?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      const rows = (data.orders || []) as OrderRecord[];
      setOrders(rows);
      const map: typeof edits = {};
      for (const o of rows) {
        map[o.id] = {
          status: o.status,
          payment_method: o.payment_method || "",
          courier_name: o.courier_name || "",
          tracking_id: o.tracking_id || "",
          internal_notes: o.internal_notes || "",
        };
      }
      setEdits(map);
    }
    setLoading(false);
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleSaveOrder = async (orderId: string) => {
    const draft = edits[orderId];
    if (!draft) return;
    setSavingId(orderId);
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, ...draft }),
    });
    if (res.ok) {
      await loadOrders();
    }
    setSavingId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-olive-border pb-2">
        <h1 className="font-serif text-xl sm:text-2xl font-semibold">
          Orders Management
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center bg-cream-card border border-olive-border rounded overflow-hidden">
            <Search className="w-3.5 h-3.5 text-olive-muted ml-2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order ID, name, phone..."
              className="px-2 py-1.5 bg-transparent focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-cream-card border border-olive-border rounded"
          >
            <option value="all">All Statuses</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-olive-muted">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="bg-cream-card border border-olive-border rounded p-6 text-center text-xs text-olive-muted">
          No orders match your filter.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const draft = edits[order.id] || {
              status: order.status,
              payment_method: order.payment_method || "",
              courier_name: order.courier_name || "",
              tracking_id: order.tracking_id || "",
              internal_notes: order.internal_notes || "",
            };

            const waUpdateUrl = buildCustomerOrderUpdateUrl({
              customerPhone: order.customer_phone,
              customerName: order.customer_name,
              orderNumber: order.order_number,
              status: draft.status,
              courierName: draft.courier_name || null,
              trackingId: draft.tracking_id || null,
              brandName: settings.brand_name,
            });

            return (
              <article
                key={order.id}
                className="bg-cream-card border border-olive-border rounded p-4 space-y-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-olive-border pb-2">
                  <div>
                    <span className="font-bold text-sm text-olive-text">
                      {order.order_number}
                    </span>
                    <span className="ml-2 text-olive-muted">
                      {new Date(order.created_at).toLocaleString("en-IN")}
                    </span>
                    {order.stock_deducted && (
                      <span className="ml-2 px-1.5 py-0.5 rounded-sm bg-sage/20 text-sage-header text-[10px] font-semibold">
                        Stock Deducted
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/orders/${order.id}/invoice`}
                      target="_blank"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-cream border border-olive-border hover:bg-cream-muted"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Invoice PDF</span>
                    </Link>
                    <Link
                      href={`/admin/orders/${order.id}/packing-slip`}
                      target="_blank"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-cream border border-olive-border hover:bg-cream-muted"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Packing Slip PDF</span>
                    </Link>
                    <a
                      href={waUpdateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-accent hover:bg-amber-hover text-cream-card font-semibold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Send WhatsApp update</span>
                    </a>
                  </div>
                </div>

                {/* Customer + Items */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-5 space-y-1">
                    <p className="font-semibold text-olive-text">
                      {order.customer_name} &middot; {order.customer_phone}
                    </p>
                    <p className="text-olive-muted">
                      {order.address}, {order.city}, {order.state} - {order.pincode}
                    </p>
                    {order.notes && (
                      <p className="text-olive-text italic">
                        Customer note: {order.notes}
                      </p>
                    )}
                    <ul className="pt-2 space-y-0.5">
                      {(order.items || []).map((item) => (
                        <li key={item.id}>
                          {item.product_name} ({item.variant_label}) &times; {item.quantity} ={" "}
                          {formatINR(Number(item.line_total))}
                        </li>
                      ))}
                    </ul>
                    <p className="font-bold text-sm pt-1">
                      Total: {formatINR(Number(order.total))}
                      {order.coupon_code ? ` (Coupon: ${order.coupon_code})` : ""}
                    </p>
                  </div>

                  {/* Admin Controls */}
                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold mb-1">Order Status</label>
                      <select
                        value={draft.status}
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [order.id]: { ...draft, status: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">Payment Method</label>
                      <select
                        value={draft.payment_method}
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [order.id]: { ...draft, payment_method: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
                      >
                        {PAYMENT_METHODS.map((pm) => (
                          <option key={pm || "none"} value={pm}>
                            {pm || "-- Not recorded --"}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">Courier Name</label>
                      <input
                        type="text"
                        value={draft.courier_name}
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [order.id]: { ...draft, courier_name: e.target.value },
                          }))
                        }
                        placeholder="e.g. DTDC, BlueDart, India Post"
                        className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">Tracking ID</label>
                      <input
                        type="text"
                        value={draft.tracking_id}
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [order.id]: { ...draft, tracking_id: e.target.value },
                          }))
                        }
                        placeholder="AWB / Tracking number"
                        className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-semibold mb-1">Internal Notes</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={draft.internal_notes}
                          onChange={(e) =>
                            setEdits((prev) => ({
                              ...prev,
                              [order.id]: { ...draft, internal_notes: e.target.value },
                            }))
                          }
                          placeholder="Staff remarks, UTR ref, batch notes..."
                          className="flex-1 px-2.5 py-1.5 bg-cream border border-olive-border rounded"
                        />
                        <button
                          type="button"
                          disabled={savingId === order.id}
                          onClick={() => handleSaveOrder(order.id)}
                          className="px-4 py-1.5 rounded bg-sage-dark hover:bg-amber-accent text-cream-card font-semibold"
                        >
                          {savingId === order.id ? "Saving..." : "Save"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
