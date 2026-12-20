"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { ShippingRule } from "@/types/store";

interface PincodeRow {
  pincode: string;
  city: string | null;
  state: string | null;
  estimated_days: number;
  shipping_override: number | null;
  is_serviceable: boolean;
}

export default function AdminShippingPage() {
  const [threshold, setThreshold] = useState(799);
  const [defaultFee, setDefaultFee] = useState(60);
  const [rules, setRules] = useState<ShippingRule[]>([]);
  const [pincodes, setPincodes] = useState<PincodeRow[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const [ruleForm, setRuleForm] = useState({
    name: "",
    rule_type: "weight",
    min_value: 0,
    max_value: "",
    pincode_prefix: "",
    shipping_fee: 80,
  });

  const [pinForm, setPinForm] = useState({
    pincode: "",
    city: "",
    state: "",
    estimated_days: 4,
    shipping_override: "",
    is_serviceable: true,
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/shipping");
    if (res.ok) {
      const data = await res.json();
      setRules(data.rules || []);
      setPincodes(data.pincodes || []);
      if (data.defaults) {
        setThreshold(Number(data.defaults.free_shipping_threshold ?? 799));
        setDefaultFee(Number(data.defaults.default_shipping_fee ?? 60));
      }
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveDefaults = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "defaults",
        free_shipping_threshold: threshold,
        default_shipping_fee: defaultFee,
      }),
    });
    setMsg(res.ok ? "Shipping defaults saved." : "Failed to save defaults.");
  };

  const addRule = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "rule", ...ruleForm }),
    });
    setRuleForm({
      name: "",
      rule_type: "weight",
      min_value: 0,
      max_value: "",
      pincode_prefix: "",
      shipping_fee: 80,
    });
    load();
  };

  const addPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "pincode", ...pinForm }),
    });
    const data = await res.json();
    if (!res.ok) setMsg(data.error || "Invalid pincode.");
    else {
      setPinForm({
        pincode: "",
        city: "",
        state: "",
        estimated_days: 4,
        shipping_override: "",
        is_serviceable: true,
      });
      load();
    }
  };

  const del = async (kind: "rule" | "pincode", id: string) => {
    await fetch(
      `/api/admin/shipping?kind=${kind}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold border-b border-olive-border pb-2">
        Shipping Rules &amp; Serviceable Pincodes
      </h1>

      {msg && (
        <div className="p-2.5 rounded bg-cream-card border border-sage-dark text-xs">
          {msg}
        </div>
      )}

      {/* Default Threshold */}
      <form
        onSubmit={saveDefaults}
        className="bg-cream-card border border-olive-border rounded p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs items-end"
      >
        <div>
          <label className="block font-semibold mb-1">Free Shipping Over (Rs.)</label>
          <input
            type="number"
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Default Shipping Fee (Rs.)</label>
          <input
            type="number"
            value={defaultFee}
            onChange={(e) => setDefaultFee(Number(e.target.value))}
            className="w-full px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-1.5 rounded bg-sage-dark text-cream-card font-semibold"
        >
          Save Defaults
        </button>
      </form>

      {/* Weight / Amount / Prefix Rules */}
      <section className="bg-cream-card border border-olive-border rounded p-4 space-y-3 text-xs">
        <h2 className="font-serif text-base font-semibold">Amount / Weight / Pincode-Prefix Rules</h2>
        <form onSubmit={addRule} className="grid grid-cols-1 sm:grid-cols-6 gap-2 items-end">
          <input
            type="text"
            required
            placeholder="Rule Name"
            value={ruleForm.name}
            onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })}
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <select
            value={ruleForm.rule_type}
            onChange={(e) => setRuleForm({ ...ruleForm, rule_type: e.target.value })}
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          >
            <option value="weight">Weight (grams)</option>
            <option value="amount">Order Amount (Rs.)</option>
            <option value="pincode_prefix">Pincode Prefix</option>
          </select>
          <input
            type="number"
            placeholder="Min"
            value={ruleForm.min_value}
            onChange={(e) =>
              setRuleForm({ ...ruleForm, min_value: Number(e.target.value) })
            }
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <input
            type="text"
            placeholder={
              ruleForm.rule_type === "pincode_prefix" ? "Prefix (e.g. 400)" : "Max (optional)"
            }
            value={
              ruleForm.rule_type === "pincode_prefix"
                ? ruleForm.pincode_prefix
                : ruleForm.max_value
            }
            onChange={(e) =>
              ruleForm.rule_type === "pincode_prefix"
                ? setRuleForm({ ...ruleForm, pincode_prefix: e.target.value })
                : setRuleForm({ ...ruleForm, max_value: e.target.value })
            }
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <input
            type="number"
            placeholder="Fee (Rs.)"
            value={ruleForm.shipping_fee}
            onChange={(e) =>
              setRuleForm({ ...ruleForm, shipping_fee: Number(e.target.value) })
            }
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded bg-sage-dark text-cream-card font-semibold"
          >
            Add Rule
          </button>
        </form>

        <div className="divide-y divide-olive-border">
          {rules.map((r) => (
            <div key={r.id} className="py-2 flex items-center justify-between">
              <span>
                <strong>{r.name}</strong> ({r.rule_type}): Rs. {r.shipping_fee}
              </span>
              <button
                type="button"
                onClick={() => del("rule", r.id)}
                className="text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Specific Pincode Overrides */}
      <section className="bg-cream-card border border-olive-border rounded p-4 space-y-3 text-xs">
        <h2 className="font-serif text-base font-semibold">Pincode Overrides</h2>
        <form onSubmit={addPincode} className="grid grid-cols-1 sm:grid-cols-6 gap-2 items-end">
          <input
            type="text"
            required
            maxLength={6}
            placeholder="6-digit Pincode"
            value={pinForm.pincode}
            onChange={(e) =>
              setPinForm({ ...pinForm, pincode: e.target.value.replace(/\D/g, "") })
            }
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <input
            type="text"
            placeholder="City"
            value={pinForm.city}
            onChange={(e) => setPinForm({ ...pinForm, city: e.target.value })}
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <input
            type="text"
            placeholder="State"
            value={pinForm.state}
            onChange={(e) => setPinForm({ ...pinForm, state: e.target.value })}
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <input
            type="number"
            placeholder="Days"
            value={pinForm.estimated_days}
            onChange={(e) =>
              setPinForm({ ...pinForm, estimated_days: Number(e.target.value) })
            }
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <input
            type="number"
            placeholder="Fee override"
            value={pinForm.shipping_override}
            onChange={(e) =>
              setPinForm({ ...pinForm, shipping_override: e.target.value })
            }
            className="px-2.5 py-1.5 bg-cream border border-olive-border rounded"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded bg-sage-dark text-cream-card font-semibold"
          >
            Save Pincode
          </button>
        </form>

        <div className="divide-y divide-olive-border">
          {pincodes.map((p) => (
            <div key={p.pincode} className="py-2 flex items-center justify-between">
              <span>
                <strong>{p.pincode}</strong> ({p.city || "-"}, {p.state || "-"}) &middot;{" "}
                {p.estimated_days}d &middot;{" "}
                {p.shipping_override !== null
                  ? `Rs. ${p.shipping_override}`
                  : "Default fee"}
              </span>
              <button
                type="button"
                onClick={() => del("pincode", p.pincode)}
                className="text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
