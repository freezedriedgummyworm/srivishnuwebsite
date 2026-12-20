import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  count?: number;
  size?: "sm" | "md";
}

export function StarRating({ rating, count, size = "sm" }: StarRatingProps) {
  const iconClass = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";
  const rounded = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-1">
      <div className="flex items-center" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconClass} ${
              star <= rounded
                ? "fill-amber-accent text-amber-accent"
                : "fill-transparent text-olive-border"
            }`}
          />
        ))}
      </div>
      {typeof count === "number" && (
        <span className="text-xs text-olive-muted">({count})</span>
      )}
    </div>
  );
}
