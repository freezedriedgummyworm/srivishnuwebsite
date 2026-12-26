"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName.trim() },
        },
      });
      if (authError) {
        setError(authError.message);
      } else {
        setSuccess(
          "Account created! Check your email for confirmation (if enabled), then sign in."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration requires Supabase Auth configuration."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError(null);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (authError) setError(authError.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Google signup requires Supabase Auth configuration."
      );
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="bg-cream-card border border-olive-border rounded p-6 space-y-4">
        <div className="border-b border-olive-border pb-2">
          <h1 className="font-serif text-xl font-semibold text-olive-text">
            Create Account
          </h1>
          <p className="text-xs text-olive-muted mt-0.5">
            Save your delivery addresses, track orders, and write product reviews.
          </p>
        </div>

        <form onSubmit={handleSignup} className="space-y-3 text-sm">
          <div>
            <label htmlFor="su-name" className="block text-xs font-semibold mb-1">
              Full Name
            </label>
            <input
              id="su-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
            />
          </div>

          <div>
            <label htmlFor="su-email" className="block text-xs font-semibold mb-1">
              Email
            </label>
            <input
              id="su-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-cream border border-olive-border rounded text-sm"
            />
          </div>

          <div>
            <label htmlFor="su-password" className="block text-xs font-semibold mb-1">
              Password (min 6 characters)
            </label>
            <div className="relative">
              <input
                id="su-password"
                type={showPassword ? "text" : "password"}
                minLength={6}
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
          {success && (
            <p className="text-xs text-sage-header bg-sage/20 border border-sage-dark/40 rounded p-2">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-sm font-semibold transition-colors"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleGoogleSignup}
          className="w-full py-2 rounded bg-cream hover:bg-cream-muted border border-olive-border text-olive-text text-sm font-medium transition-colors"
        >
          Sign up with Google
        </button>

        <p className="text-xs text-center text-olive-muted pt-2 border-t border-olive-border">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-sage-dark hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
