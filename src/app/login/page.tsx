"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/account";
  const safeNext = nextUrl.startsWith("/") ? nextUrl : "/account";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "auth_callback_failed"
      ? "Google sign-in callback failed. Check Supabase Redirect URLs."
      : null
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError) {
        setError(authError.message);
      } else {
        router.push(safeNext);
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Authentication is not configured yet."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            safeNext
          )}`,
        },
      });
      if (authError) setError(authError.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Google login requires Supabase Auth configuration."
      );
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="bg-cream-card border border-olive-border rounded p-6 space-y-4">
        <div className="border-b border-olive-border pb-2">
          <h1 className="font-serif text-xl font-semibold text-olive-text">
            Sign In
          </h1>
          <p className="text-xs text-olive-muted mt-0.5">
            Access your saved addresses, order history, and wishlist.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-3 text-sm">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold mb-1">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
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
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="relative text-center text-xs text-olive-muted py-1">
          <span className="bg-cream-card px-2">or</span>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full py-2 rounded bg-cream hover:bg-cream-muted border border-olive-border text-olive-text text-sm font-medium transition-colors"
        >
          Continue with Google
        </button>

        <p className="text-xs text-center text-olive-muted pt-2 border-t border-olive-border">
          New customer?{" "}
          <Link href="/signup" className="font-semibold text-sage-dark hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto px-4 py-8 text-sm text-olive-muted">
          Loading sign in...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
