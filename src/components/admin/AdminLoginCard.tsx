"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Lock, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface AdminLoginCardProps {
  mode: "login" | "forbidden";
  signedInEmail?: string;
}

export function AdminLoginCard({ mode, signedInEmail }: AdminLoginCardProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError(authError.message);
      } else {
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to sign in right now."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.refresh();
    } catch {
      // Ignore sign out errors
    }
  };

  if (mode === "forbidden") {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-cream-card border border-olive-border rounded p-6 space-y-4 text-center">
          <Lock className="w-8 h-8 text-amber-accent mx-auto" />
          <h1 className="font-serif text-xl font-semibold text-olive-text">
            Admin Access Required
          </h1>
          <p className="text-xs sm:text-sm text-olive-muted">
            Signed in as <strong>{signedInEmail}</strong>, which does not have admin privileges. Set{" "}
            <code className="px-1 bg-cream-muted rounded">profiles.role = &apos;admin&apos;</code> in Supabase or switch to an admin account.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Switch Account</span>
            </button>
            <Link
              href="/"
              className="px-4 py-2 rounded border border-olive-border bg-cream text-xs font-medium"
            >
              Return to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-cream-card border border-olive-border rounded p-6 space-y-4">
        <div className="border-b border-olive-border pb-3 flex items-center gap-2.5">
          <Lock className="w-5 h-5 text-sage-dark shrink-0" />
          <div>
            <h1 className="font-serif text-xl font-semibold text-olive-text">
              Admin Sign In
            </h1>
            <p className="text-xs text-olive-muted">
              Store management access for authorized staff only.
            </p>
          </div>
        </div>

        <form onSubmit={handleAdminLogin} className="space-y-3 text-sm">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold mb-1">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@srivishnuayurveda.com"
              className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 pr-10 bg-cream border border-olive-border rounded text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-olive-muted hover:text-olive-text p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-sm font-semibold transition-colors"
          >
            {loading ? "Signing in..." : "Sign In to Admin Panel"}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-olive-border">
          <Link href="/" className="text-xs text-sage-dark hover:underline">
            &larr; Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
