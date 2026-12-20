import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { getSiteSettings } from "@/lib/data/catalog";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-cream-card border border-olive-border rounded p-6 space-y-3">
          <h1 className="font-serif text-xl font-semibold text-olive-text">
            Admin Panel Requires Supabase Setup
          </h1>
          <p className="text-xs sm:text-sm text-olive-muted leading-relaxed">
            Configure <code className="px-1 bg-cream-muted rounded">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code className="px-1 bg-cream-muted rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
            <code className="px-1 bg-cream-muted rounded">SUPABASE_SERVICE_ROLE_KEY</code> in{" "}
            <code className="px-1 bg-cream-muted rounded">.env.local</code>, run the SQL migration, and set{" "}
            <code className="px-1 bg-cream-muted rounded">role = &apos;admin&apos;</code> on your doctor account in{" "}
            <code className="px-1 bg-cream-muted rounded">public.profiles</code>.
          </p>
          <Link
            href="/"
            className="inline-block px-4 py-2 rounded bg-sage-dark text-cream-card text-xs font-semibold"
          >
            Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  const admin = await getAdminUser();
  if (!admin) {
    // Check if logged in vs anonymous by redirecting to login or showing 403
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      redirect("/login?next=/admin");
    }

    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-cream-card border border-olive-border rounded p-6 space-y-3 text-center">
          <h1 className="font-serif text-xl font-semibold text-olive-text">
            Admin Access Required
          </h1>
          <p className="text-xs sm:text-sm text-olive-muted">
            Your account ({data.user.email}) does not have admin privileges. Update{" "}
            <code className="px-1 bg-cream-muted rounded">profiles.role = &apos;admin&apos;</code> in Supabase to grant access.
          </p>
          <Link
            href="/"
            className="inline-block px-4 py-2 rounded bg-sage-dark text-cream-card text-xs font-semibold"
          >
            Return to Store
          </Link>
        </div>
      </div>
    );
  }

  const settings = await getSiteSettings();

  return (
    <AdminShell
      adminEmail={admin.profile.email || admin.user.email || "Admin"}
      brandName={settings.brand_name}
    >
      {children}
    </AdminShell>
  );
}
