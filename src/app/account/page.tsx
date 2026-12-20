"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, MapPin, Package, Heart, Trash2, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { CustomerAddress } from "@/types/store";

export default function AccountPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrForm, setAddrForm] = useState({
    full_name: "",
    phone: "",
    address_line: "",
    pincode: "",
    city: "",
    state: "",
    is_default: true,
  });
  const [addrError, setAddrError] = useState<string | null>(null);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    if (!url || url.includes("your-project-id")) {
      setLoading(false);
      return;
    }

    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        setLoading(false);
        return;
      }
      setUserEmail(data.user.email || "");
      const { data: prof } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .maybeSingle();

      if (prof) {
        setFullName(prof.full_name || "");
        setPhone(prof.phone || "");
      } else {
        setFullName(data.user.user_metadata?.full_name || "");
      }

      const res = await fetch("/api/addresses");
      if (res.ok) {
        const addrData = await res.json();
        setAddresses(addrData.addresses || []);
      }
      setLoading(false);
    });
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    const supabase = createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName.trim(), phone: phone.trim() })
      .eq("id", userData.user.id);

    setProfileMsg(error ? "Failed to update profile." : "Profile updated.");
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrError(null);
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    const data = await res.json();
    if (!res.ok) {
      setAddrError(data.error || "Could not save address.");
    } else {
      setAddresses((prev) => [data.address, ...prev]);
      setShowAddAddress(false);
      setAddrForm({
        full_name: "",
        phone: "",
        address_line: "",
        pincode: "",
        city: "",
        state: "",
        is_default: false,
      });
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-sm text-olive-muted">
        Loading account...
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="max-w-md mx-auto px-4 py-10">
        <div className="bg-cream-card border border-olive-border rounded p-6 text-center space-y-3">
          <h1 className="font-serif text-xl font-semibold">My Account</h1>
          <p className="text-xs sm:text-sm text-olive-muted">
            Sign in to view your profile, saved delivery addresses, orders, and wishlist.
          </p>
          <div className="flex justify-center gap-2">
            <Link
              href="/login"
              className="px-4 py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs font-semibold"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 rounded bg-cream border border-olive-border text-xs font-medium"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-olive-border pb-2">
        <div>
          <h1 className="font-serif text-xl sm:text-2xl font-semibold text-olive-text">
            Your Account
          </h1>
          <p className="text-xs text-olive-muted">{userEmail}</p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-olive-border bg-cream-card hover:bg-cream-muted text-xs font-medium"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          href="/orders"
          className="bg-cream-card border border-olive-border hover:border-sage-dark rounded p-4 flex items-center gap-3"
        >
          <Package className="w-6 h-6 text-sage-dark" />
          <div>
            <p className="font-serif text-base font-semibold">Your Orders</p>
            <p className="text-xs text-olive-muted">
              Track WhatsApp order confirmation and dispatch status
            </p>
          </div>
        </Link>

        <Link
          href="/wishlist"
          className="bg-cream-card border border-olive-border hover:border-sage-dark rounded p-4 flex items-center gap-3"
        >
          <Heart className="w-6 h-6 text-amber-accent" />
          <div>
            <p className="font-serif text-base font-semibold">Your Wishlist</p>
            <p className="text-xs text-olive-muted">
              Saved formulations for quick reordering
            </p>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Profile Form */}
        <section className="lg:col-span-5 bg-cream-card border border-olive-border rounded p-4 space-y-3">
          <h2 className="font-serif text-base font-semibold border-b border-olive-border pb-2">
            Profile Details
          </h2>
          <form onSubmit={handleSaveProfile} className="space-y-3 text-sm">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold mb-1">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
              />
            </div>
            <div>
              <label htmlFor="prof-phone" className="block text-xs font-semibold mb-1">
                Phone Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs font-semibold"
            >
              Save Profile
            </button>
            {profileMsg && <p className="text-xs text-sage-dark">{profileMsg}</p>}
          </form>
        </section>

        {/* Saved Addresses */}
        <section className="lg:col-span-7 bg-cream-card border border-olive-border rounded p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-olive-border pb-2">
            <h2 className="font-serif text-base font-semibold flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-sage-dark" />
              <span>Saved Addresses</span>
            </h2>
            <button
              type="button"
              onClick={() => setShowAddAddress((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-cream border border-olive-border text-xs font-semibold hover:bg-cream-muted"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New</span>
            </button>
          </div>

          {showAddAddress && (
            <form
              onSubmit={handleAddAddress}
              className="p-3 bg-cream border border-olive-border rounded space-y-2.5 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={addrForm.full_name}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, full_name: e.target.value })
                  }
                  className="px-2.5 py-1.5 bg-cream-card border border-olive-border rounded"
                />
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="10-digit Mobile"
                  value={addrForm.phone}
                  onChange={(e) =>
                    setAddrForm({
                      ...addrForm,
                      phone: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  className="px-2.5 py-1.5 bg-cream-card border border-olive-border rounded"
                />
                <input
                  type="text"
                  required
                  placeholder="Address Line"
                  value={addrForm.address_line}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, address_line: e.target.value })
                  }
                  className="sm:col-span-2 px-2.5 py-1.5 bg-cream-card border border-olive-border rounded"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="6-digit Pincode"
                  value={addrForm.pincode}
                  onChange={(e) =>
                    setAddrForm({
                      ...addrForm,
                      pincode: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  className="px-2.5 py-1.5 bg-cream-card border border-olive-border rounded"
                />
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  className="px-2.5 py-1.5 bg-cream-card border border-olive-border rounded"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  className="sm:col-span-2 px-2.5 py-1.5 bg-cream-card border border-olive-border rounded"
                />
              </div>
              {addrError && <p className="text-red-700">{addrError}</p>}
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-sage-dark text-cream-card font-semibold"
              >
                Save Address
              </button>
            </form>
          )}

          {addresses.length === 0 ? (
            <p className="text-xs text-olive-muted">No saved addresses yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-3 bg-cream border border-olive-border rounded text-xs space-y-1 relative"
                >
                  <p className="font-semibold text-olive-text">{addr.full_name}</p>
                  <p>{addr.address_line}</p>
                  <p>
                    {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                  <p className="text-olive-muted">Phone: {addr.phone}</p>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    aria-label="Delete address"
                    className="absolute top-2 right-2 p-1 text-olive-muted hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
