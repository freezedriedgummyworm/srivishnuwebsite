"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

interface ReviewRow {
  id: string;
  author_name: string;
  rating: number;
  title: string | null;
  comment: string;
  is_approved: boolean;
  created_at: string;
  product: { name: string; slug: string } | null;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/reviews");
    if (res.ok) {
      const data = await res.json();
      setReviews(data.reviews || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleApproval = async (r: ReviewRow) => {
    await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: r.id, is_approved: !r.is_approved }),
    });
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    load();
  };

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-xl sm:text-2xl font-semibold border-b border-olive-border pb-2">
        Reviews Moderation
      </h1>

      <div className="space-y-2.5">
        {reviews.length === 0 ? (
          <p className="text-xs text-olive-muted">No reviews submitted yet.</p>
        ) : (
          reviews.map((r) => (
            <div
              key={r.id}
              className="bg-cream-card border border-olive-border rounded p-3 flex flex-wrap items-start justify-between gap-3 text-xs"
            >
              <div className="space-y-1 max-w-2xl">
                <p className="font-semibold">
                  {r.product?.name || "Product"} &middot; {r.rating}/5 Stars
                </p>
                <p className="text-olive-muted">
                  By {r.author_name} on{" "}
                  {new Date(r.created_at).toLocaleDateString("en-IN")}
                </p>
                {r.title && <p className="font-medium">{r.title}</p>}
                <p>{r.comment}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleApproval(r)}
                  className={`px-3 py-1 rounded font-semibold ${
                    r.is_approved
                      ? "bg-sage/25 text-sage-header"
                      : "bg-cream-muted text-olive-muted"
                  }`}
                >
                  {r.is_approved ? "Approved" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(r.id)}
                  className="p-1 text-red-700"
                  aria-label="Delete review"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
