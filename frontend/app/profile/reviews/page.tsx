"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CustomerAccountShell from "@/components/profile/customer-account-shell";
import { apiFetch } from "@/lib/api/client";

interface CustomerReview { id: string; productId: string; productName?: string; productImage?: string; rating: number; comment?: string; createdAt: string; }

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setIsLoading(true);
        setError(null);
        setReviews([]);
        const res = await apiFetch("/api/profile/reviews");
        if (!active) return;
        if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || "Failed to load reviews"); }
        const data = await res.json();
        if (!active) return;
        setReviews(Array.isArray(data) ? data : []);
      } catch (err: any) { if (active) setError(err.message || "Failed to load reviews"); }
      finally { if (active) setIsLoading(false); }
    })();
    return () => { active = false; };
  }, [retryKey]);

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return;
    try {
      setDeletingId(reviewId);
      setActionError(null);
      const res = await apiFetch(`/api/profile/reviews?id=${reviewId}`, { method: "DELETE" });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || "Failed to delete review"); }
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (err: any) { setActionError(err.message || "Failed to delete review"); }
    finally { setDeletingId(null); }
  };

  const stars = (rating: number) => {
    const filled = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    return "★".repeat(filled) + "☆".repeat(5 - filled);
  };

  return (
    <CustomerAccountShell title="My Reviews" subtitle="Products you have reviewed and feedback you shared." breadcrumb="My Reviews">
      {actionError && <div className="empty-note" style={{marginBottom:16, color:"#c45c5c"}}>{actionError}</div>}
      {isLoading ? (
        <div className="empty-box">Loading your reviews...</div>
      ) : error ? (
        <div className="empty-box">{error} <button type="button" className="text-link" style={{background:"none",border:0,cursor:"pointer"}} onClick={() => setRetryKey((k) => k + 1)}>Try again</button></div>
      ) : reviews.length === 0 ? (
        <div className="empty-box">You haven&apos;t reviewed any products yet. <Link href="/profile/orders" className="text-link">View your orders</Link></div>
      ) : (
        <div className="stack">
          {reviews.map((review) => (
            <div key={review.id} className="list-card">
              <div className="row-between">
                <div style={{display:"flex", gap:12, alignItems:"flex-start", minWidth:0}}>
                  {review.productImage ? <img src={review.productImage} alt={review.productName || "Product name unavailable"} style={{width:56,height:56,borderRadius:6,objectFit:"cover",background:"#f1f2ef",flexShrink:0}} /> : <div style={{width:56,height:56,borderRadius:6,background:"#f1f2ef",flexShrink:0}} />}
                  <div style={{minWidth:0}}>
                    <Link href={`/product/${review.productId}`} className="text-link" style={{display:"inline-block", marginBottom:6}}>{review.productName || "Product name unavailable"}</Link>
                    <div style={{color:"#c8953e", fontSize:12, marginBottom:6}} aria-label={`${review.rating} out of 5 stars`}>{stars(review.rating)} <span style={{color:"#7b857e", fontSize:11}}>({review.rating}/5)</span></div>
                    <div className="muted">Reviewed on {new Date(review.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <button type="button" className="btn-danger-text" onClick={() => handleDeleteReview(review.id)} disabled={deletingId === review.id}>{deletingId === review.id ? "Deleting..." : "Delete"}</button>
              </div>
              {review.comment && <p style={{marginTop:12, fontSize:12, lineHeight:1.7, color:"#3f4742"}}>{review.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </CustomerAccountShell>
  );
}
