"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";
import { SectionHeader } from "@/components/home/section-header";
import { apiFetch } from "@/lib/api/client";

interface ReviewItem {
  id: string;
  rating: number;
  comment: string;
  customerName: string;
  productName?: string;
  productId?: string;
  isVerifiedPurchase?: boolean;
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "AC";
}

export function CustomerReviews({ initialReviews }: { initialReviews?: ReviewItem[] }) {
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews || []);
  const [isLoading, setIsLoading] = useState(!initialReviews || initialReviews.length === 0);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/api/marketplace/reviews?limit=6");
      if (!res.ok) throw new Error("Unable to load customer reviews right now.");
      const data = await res.json();
      setReviews(Array.isArray(data?.reviews) ? data.reviews : []);
    } catch (err: any) {
      console.error("Failed to load customer reviews:", err);
      setReviews([]);
      setError(err?.message || "Unable to load customer reviews right now.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialReviews && initialReviews.length > 0) return;
    loadReviews();
  }, [initialReviews, loadReviews]);

  return (
    <section className="bg-africart-soft py-[78px] max-[760px]:py-[53px]" id="reviews">
      <div className="ac-container">
        <SectionHeader
          eyebrow="Real voices, real experiences"
          title="What customers are saying"
          subtitle="Hear from shoppers about their AfriCart experience."
          action={{ label: "Read customer stories →", href: "/products" }}
        />
        {isLoading ? (
          <div className="ac-review-carousel grid grid-cols-3 gap-4 max-[760px]:flex">
            {[1, 2, 3].map((i) => (
              <div key={i} className="ac-review-card h-[195px] rounded-[9px] bg-white animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-white border border-africart-line rounded-[9px] p-8 text-center">
            <p className="text-[11px] text-africart-muted">{error}</p>
            <button type="button" className="mt-2 text-[11px] underline" onClick={() => loadReviews()}>Try again</button>
          </div>
        ) : reviews.length > 0 ? (
          <div className="ac-review-carousel grid grid-cols-3 gap-4 max-[760px]:flex">
            {reviews.slice(0, 6).map((review) => (
              <article
                key={review.id}
                className="ac-review-card p-[22px] border border-[#e1e5dc] rounded-[9px] bg-white"
              >
                <div className="text-[#b78339] tracking-[2px] text-[13px]">
                  {"★".repeat(Math.max(0, Math.min(5, Math.round(review.rating || 0))))}
                </div>
                <blockquote className="my-[13px] mb-[18px] text-[#4f5a52] text-[10px] leading-[1.85]">
                  “{review.comment}”
                </blockquote>
                <div className="flex items-center gap-[9px]">
                  <i className="w-[33px] h-[33px] grid place-items-center rounded-full bg-[#dde7dd] text-africart-green text-[9px] font-bold not-italic">
                    {initials(review.customerName || "Shopper")}
                  </i>
                  <span>
                    <b className="block font-heading font-bold text-[9px] text-africart-ink">{review.customerName}</b>
                    <small className="block text-[8px] text-africart-muted">
                      {review.productName
                        ? `${review.isVerifiedPurchase ? "Verified purchase · " : ""}${review.productName}`
                        : review.isVerifiedPurchase
                        ? "Verified purchase"
                        : "Customer review"}
                    </small>
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-africart-line rounded-[9px] p-8 text-center">
            <MessageSquare className="h-9 w-9 text-africart-muted mx-auto mb-3" />
            <h3 className="font-heading font-bold text-[15px] text-africart-ink mb-1">No reviews just yet</h3>
            <p className="text-[11px] text-africart-muted">
              When shoppers start leaving reviews, their authentic feedback will appear here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
