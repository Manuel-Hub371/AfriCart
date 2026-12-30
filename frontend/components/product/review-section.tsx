"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Star, CheckCircle, MessageSquarePlus, Send, Loader2, ThumbsUp, Store, Filter, FileImage } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api/client";

interface Review {
  id: string;
  customerName: string;
  avatar?: string | null;
  rating: number;
  comment?: string;
  vendorReply?: string | null;
  vendorRepliedAt?: string | null;
  helpfulVotes?: number;
  images?: string[];
  isVerifiedPurchase?: boolean;
  createdAt: string;
}

interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
  ratingBreakdown: { 5: number; 4: number; 3: number; 2: number; 1: number };
  reviews: Review[];
}

export function ReviewSection({ productId }: { productId?: string }) {
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(productId));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const requestIdRef = useRef(0);
  const [showForm, setShowForm] = useState(false);

  // Filters
  const [filterType, setFilterType] = useState<"all" | "newest" | "highest" | "lowest" | "verified" | "photos">("all");
  const [votedReviews, setVotedReviews] = useState<Record<string, boolean>>({});

  // Review Form State
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) {
      setSummary(null);
      setIsLoading(false);
      return;
    }
    const requestId = ++requestIdRef.current;
    setSummary(null);
    setLoadError(null);
    setIsLoading(true);
    setVotedReviews({});

    async function loadReviews() {
      try {
        const res = await apiFetch(`/api/products/${productId}/reviews`);
        if (requestId !== requestIdRef.current) return;
        if (!res.ok) {
          throw new Error("Unable to load reviews");
        }
        const data = await res.json();
        if (requestId !== requestIdRef.current) return;
        setSummary(data);
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        console.error("Failed to load reviews:", err);
        setSummary(null);
        setLoadError("Unable to load reviews right now.");
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    }
    loadReviews();
  }, [productId, retryKey]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) return;

    try {
      setIsSubmitting(true);
      setSubmitError(null);
      setSubmitSuccess(null);

      const res = await apiFetch(`/api/products/${productId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: newRating, comment: newComment }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401) {
          throw new Error("Please log in to submit a review");
        }
        throw new Error(data.error || "Failed to submit review");
      }

      setSubmitSuccess("Review submitted successfully!");
      setNewComment("");
      setShowForm(false);

      const updatedRes = await apiFetch(`/api/products/${productId}/reviews`);
      if (updatedRes.ok) {
        setSummary(await updatedRes.json());
      } else {
        setLoadError("Review submitted, but reviews could not be refreshed.");
      }
    } catch (err: any) {
      setSubmitError(err.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHelpfulVote = async (reviewId: string) => {
    if (!productId || votedReviews[reviewId]) return;
    try {
      const res = await apiFetch(`/api/products/${productId}/reviews/${reviewId}/helpful`, {
        method: "POST",
      });
      if (!res.ok) return;
      const data = await res.json();
      setVotedReviews((prev) => ({ ...prev, [reviewId]: true }));
      setSummary((prev) =>
        prev
          ? {
              ...prev,
              reviews: prev.reviews.map((r) =>
                r.id === reviewId ? { ...r, helpfulVotes: data.helpfulVotes ?? (r.helpfulVotes || 0) + 1 } : r
              ),
            }
          : prev
      );
    } catch (err) {
      console.error("Failed to mark review helpful:", err);
    }
  };

  const reviews = summary?.reviews || [];
  const avgRating = summary?.averageRating || 0;
  const totalReviews = summary?.totalReviews || 0;
  const breakdown = summary?.ratingBreakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  // Filtered & Sorted Reviews
  const filteredReviews = useMemo(() => {
    let list = [...reviews];
    if (filterType === "verified") {
      list = list.filter((r) => r.isVerifiedPurchase);
    } else if (filterType === "photos") {
      list = list.filter((r) => r.images && r.images.length > 0);
    } else if (filterType === "highest") {
      list.sort((a, b) => b.rating - a.rating);
    } else if (filterType === "lowest") {
      list.sort((a, b) => a.rating - b.rating);
    } else if (filterType === "newest") {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list;
  }, [reviews, filterType]);

  const filterButtonClass = (active: boolean) =>
    `px-3 py-1.5 rounded-full font-bold transition-colors ${
      active
        ? "bg-africart-green text-white"
        : "bg-africart-soft text-africart-ink hover:bg-africart-line"
    }`;

  if (isLoading) {
    return (
      <div className="py-10 text-center text-africart-muted text-sm font-medium">Loading reviews...</div>
    );
  }

  if (loadError && !summary) {
    return (
      <div className="py-10 text-center space-y-3">
        <p className="text-sm text-africart-muted">{loadError}</p>
        <Button variant="outline" onClick={() => setRetryKey((k) => k + 1)}>Try again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Rating Breakdown */}
      <div className="grid md:grid-cols-2 gap-6 md:gap-8 bg-africart-soft/70 p-5 sm:p-6 md:p-8 rounded-2xl border border-africart-line">
        <div className="text-center flex flex-col justify-center items-center">
          <div className="text-[52px] sm:text-6xl leading-none font-heading font-extrabold text-africart-ink mb-2">
            {avgRating.toFixed(1)}
          </div>
          <div className="flex items-center justify-center gap-1 mb-2" aria-label={`${avgRating.toFixed(1)} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-5 w-5 ${
                  star <= Math.round(avgRating)
                    ? "fill-africart-gold text-africart-gold"
                    : "text-africart-line"
                }`}
              />
            ))}
          </div>
          <div className="text-xs sm:text-[13px] font-semibold text-africart-muted mb-4">
            Based on {totalReviews} customer review{totalReviews === 1 ? "" : "s"}
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="gap-2 bg-africart-green hover:bg-africart-green-dark text-white rounded-lg font-bold px-5 text-[13px]"
          >
            <MessageSquarePlus className="h-4 w-4" />
            {showForm ? "Cancel Review" : "Write a Review"}
          </Button>
        </div>

        <div className="space-y-2.5 flex flex-col justify-center">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = breakdown[rating as keyof typeof breakdown] || 0;
            const percentage = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
            return (
              <div key={rating} className="flex items-center gap-3">
                <span className="text-xs font-bold text-africart-ink w-8">{rating}★</span>
                <div className="flex-1 bg-africart-line rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-africart-green h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-africart-muted w-16 text-right">
                  {count} ({percentage}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {submitSuccess && (
        <div className="p-4 rounded-xl bg-[var(--ac-color-success-bg)] text-[var(--ac-color-success)] border border-[var(--ac-color-brand-border)] text-[13px] font-bold">
          {submitSuccess}
        </div>
      )}

      {/* Interactive Review Form */}
      {showForm && (
        <Card className="p-5 sm:p-6 border border-africart-line bg-white shadow-afri-sm rounded-2xl">
          <h4 className="text-lg font-heading font-extrabold text-africart-ink mb-4">Write Your Review</h4>
          {submitError && (
            <div className="p-3 mb-4 rounded-lg bg-[var(--ac-color-error-bg)] text-[var(--ac-color-error)] text-xs border border-[var(--ac-color-error)]">
              {submitError}
            </div>
          )}
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-africart-ink mb-1.5">
                Your Overall Rating
              </label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewRating(star)}
                    aria-label={`Rate ${star} star${star === 1 ? "" : "s"}`}
                    className="p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-africart-green rounded"
                  >
                    <Star
                      className={`h-7 w-7 transition-colors ${
                        star <= newRating
                          ? "fill-africart-gold text-africart-gold"
                          : "text-africart-line hover:text-africart-gold"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="review-comment" className="block text-xs font-bold uppercase tracking-wide text-africart-ink mb-1.5">
                Detailed Review Comment
              </label>
              <textarea
                id="review-comment"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share specific details about product quality, performance, and seller experience..."
                className="w-full min-h-[110px] p-3 rounded-lg border border-africart-line text-sm text-africart-ink placeholder:text-africart-muted focus:ring-2 focus:ring-africart-green focus:border-africart-green focus:outline-none"
                rows={4}
                required
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-africart-green hover:bg-africart-green-dark text-white gap-2 rounded-lg font-bold"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Submit Review
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Review Filters & Sorting Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-africart-line">
        <h3 className="text-lg sm:text-xl font-heading font-extrabold text-africart-ink">
          Customer Reviews ({filteredReviews.length})
        </h3>

        <div className="flex items-center gap-2 flex-wrap text-xs">
          <Filter className="h-4 w-4 text-africart-muted mr-1" />
          <button onClick={() => setFilterType("all")} className={filterButtonClass(filterType === "all")}>
            All Reviews
          </button>
          <button onClick={() => setFilterType("newest")} className={filterButtonClass(filterType === "newest")}>
            Newest
          </button>
          <button onClick={() => setFilterType("highest")} className={filterButtonClass(filterType === "highest")}>
            Highest Rated
          </button>
          <button onClick={() => setFilterType("verified")} className={filterButtonClass(filterType === "verified")}>
            Verified Purchases
          </button>
          <button onClick={() => setFilterType("photos")} className={filterButtonClass(filterType === "photos")}>
            <span className="inline-flex items-center gap-1">
              <FileImage className="h-3.5 w-3.5" />
              Photos
            </span>
          </button>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <Card className="p-8 text-center text-africart-muted text-sm rounded-2xl border-dashed border-africart-line bg-africart-soft/40">
            {reviews.length === 0 ? "No reviews yet." : "No reviews match the selected filter."}
          </Card>
        ) : (
          filteredReviews.map((review) => {
            const initials = review.customerName
              ? review.customerName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
              : "?";
            const formattedDate = review.createdAt
              ? new Date(review.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "";

            return (
              <Card key={review.id} className="p-5 md:p-6 rounded-2xl border border-africart-line bg-white space-y-4">
                <div className="flex items-start gap-3 sm:gap-4">
                  <Avatar className="h-11 w-11 border border-africart-line">
                    <AvatarFallback className="bg-africart-brand-soft text-africart-green font-bold text-sm">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-heading font-extrabold text-africart-ink text-sm">
                            {review.customerName}
                          </h4>
                          {review.isVerifiedPurchase && (
                            <Badge className="gap-1 bg-africart-brand-soft text-africart-green text-[11px] font-bold border-0">
                              <CheckCircle className="h-3 w-3 text-africart-green" />
                              Verified Purchase
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-africart-muted mt-0.5">{formattedDate}</p>
                      </div>

                      <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              star <= review.rating
                                ? "fill-africart-gold text-africart-gold"
                                : "text-africart-line"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {review.comment && (
                      <p className="text-africart-ink/85 leading-relaxed text-sm mt-2">
                        {review.comment}
                      </p>
                    )}

                    {/* Customer Review Photos if present */}
                    {review.images && review.images.length > 0 && (
                      <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
                        {review.images.map((img, i) => (
                          <img
                            key={i}
                            src={img}
                            alt="Review photo"
                            className="w-16 h-16 object-cover rounded-lg border border-africart-line"
                          />
                        ))}
                      </div>
                    )}

                    {/* Vendor Reply if present */}
                    {review.vendorReply && (
                      <div className="mt-4 p-3.5 bg-africart-brand-soft/70 rounded-xl border border-africart-brand-border text-[13px] space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-africart-green">
                          <Store className="h-4 w-4" />
                          <span>Merchant Reply</span>
                        </div>
                        <p className="text-africart-ink/80 leading-relaxed font-medium">{review.vendorReply}</p>
                      </div>
                    )}

                    {/* Helpful Vote */}
                    <div className="flex items-center justify-end pt-3 text-xs text-africart-muted">
                      <button
                        onClick={() => handleHelpfulVote(review.id)}
                        disabled={votedReviews[review.id]}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors ${
                          votedReviews[review.id]
                            ? "bg-africart-brand-soft text-africart-green border-africart-brand-border font-bold"
                            : "hover:bg-africart-soft border-africart-line text-africart-muted"
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        Helpful ({review.helpfulVotes || 0})
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
