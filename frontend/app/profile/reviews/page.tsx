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

  useEffect(() => {
    (async () => {
      try {
        setIsLoading(true);
        const res = await apiFetch("/api/profile/reviews");
        if (res.ok) setReviews(await res.json());
      } catch (err) { console.error("Failed to load customer reviews:", err); }
      finally { setIsLoading(false); }
    })();
  }, []);

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return;
    try {
      setDeletingId(reviewId);
      const res = await apiFetch(`/api/profile/reviews?id=${reviewId}`, { method: "DELETE" });
      if (res.ok) setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (err) { console.error("Failed to delete review:", err); }
    finally { setDeletingId(null); }
  };

  const stars = (rating: number) => "?????".slice(0, Math.max(0, Math.min(5, rating))) + "?????".slice(0, 5 - Math.max(0, Math.min(5, rating)));

  return (
    <CustomerAccountShell title="My Reviews" subtitle="Products you have reviewed and feedback you shared." breadcrumb="My Reviews">
      {isLoading ? (
        <div className="empty-box">Loading your reviews...</div>
      ) : reviews.length === 0 ? (
        <div className="empty-box">You haven&apos;t reviewed any products yet. <Link href="/profile/orders" className="text-link">View your orders</Link></div>
      ) : (
        <div className="stack">
          {reviews.map((review) => (
            <div key={review.id} className="list-card">
              <div className="row-between">
                <div style={{display:"flex", gap:12, alignItems:"flex-start", minWidth:0}}>
                  {review.productImage ? <img src={review.productImage} alt={review.productName || "Product"} style={{width:56,height:56,borderRadius:6,objectFit:"cover",background:"#f1f2ef",flexShrink:0}} /> : <div style={{width:56,height:56,borderRadius:6,background:"#f1f2ef",flexShrink:0}} />}
                  <div style={{minWidth:0}}>
                    <Link href={`/product/${review.productId}`} className="text-link" style={{display:"inline-block", marginBottom:6}}>{review.productName || "Product"}</Link>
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
