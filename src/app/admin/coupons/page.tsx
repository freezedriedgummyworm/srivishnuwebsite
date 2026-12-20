"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Coupon } from "@/types/store";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "flat">("percent");
  const [discountValue, setDiscountValue] = useState(10);
  const [minOrder, setMinOrder] = useState(499);
  const [maxDiscount, setMaxDiscount] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/coupons");
    if (res.ok) {
      const data = await res.json();
      setCoupons(data.coupons || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        discount_type: discountType,
        discount_value: discountValue,
        min_order_amount: minOrder,
        max_discount_amount: maxDiscount ? Number(maxDiscount) : null,
      }),
    });
    setCode("");
    setMaxDiscount("");
    load();
  };

  const toggleActive = async (c: Coupon) => {
    await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, is_active: !c.is_active }),
    });
    load();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/coupons?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    load();
  };

  return (
    <div className="space-y-5">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold border-b border-olive-border pb-2">
        Coupons &amp; Discounts
      </h1>

      <form
        onSubmit={handleCreate}
        className="bg-cream-card border border-olive-border rounded p-4 grid grid-cols-1 sm:grid-cols-6 gap-2.5 text-xs items-end"
      >
        <div>
          <label className="block font-semibold mb-1">Code *</label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="AYUR15"
            className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded uppercase"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Type</label>
          <select
            value={discountType}
            onChange={(e) =>
              setDiscountType(e.target.value === "flat" ? "flat" : "percent")
            }
            className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          >
            <option value="percent">Percent (%)</option>
            <option value="flat">Flat (Rs.)</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Value</label>
          <input
            type="number"
            required
            value={discountValue}
            onChange={(e) => setDiscountValue(Number(e.target.value))}
            className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Min Order (Rs.)</label>
          <input
            type="number"
            value={minOrder}
            onChange={(e) => setMinOrder(Number(e.target.value))}
            className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Max Cap (Rs.)</label>
          <input
            type="number"
            value={maxDiscount}
            onChange={(e) => setMaxDiscount(e.target.value)}
            placeholder="Optional"
            className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-1.5 rounded bg-sage-dark hover:bg-amber-accent text-cream-card font-semibold"
        >
          Add Coupon
        </button>
      </form>

      <div className="bg-cream-card border border-olive-border rounded overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-cream-muted border-b border-olive-border">
            <tr>
              <th className="p-2.5">Code</th>
              <th className="p-2.5">Discount</th>
              <th className="p-2.5">Min Order</th>
              <th className="p-2.5">Status</th>
              <th className="p-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-olive-border">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="p-2.5 font-bold">{c.code}</td>
                <td className="p-2.5">
                  {c.discount_type === "percent"
                    ? `${c.discount_value}%`
                    : `Rs. ${c.discount_value}`}
                  {c.max_discount_amount ? ` (Max Rs. ${c.max_discount_amount})` : ""}
                </td>
                <td className="p-2.5">Rs. {c.min_order_amount}</td>
                <td className="p-2.5">
                  <button
                    type="button"
                    onClick={() => toggleActive(c)}
                    className={`px-2 py-0.5 rounded font-semibold ${
                      c.is_active
                        ? "bg-sage/25 text-sage-header"
                        : "bg-cream-muted text-olive-muted"
                    }`}
                  >
                    {c.is_active ? "Active" : "Paused"}
                  </button>
                </td>
                <td className="p-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    className="text-red-700"
                    aria-label="Delete coupon"
                  >
                    <Trash2 className="w-4 h-4 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
