"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MISSING_IMAGE_PLACEHOLDER } from "@/lib/image-utils";
import "./shop-card.css";

export function getCoverImage(store: any): string {
  return store?.banner || MISSING_IMAGE_PLACEHOLDER;
}

export function ShopLogo({ store }: { store: any }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initial = (store.name || "A").trim().charAt(0).toUpperCase();

  return (
    <div className="shop-logo">
      {store.logo && !imgFailed ? (
        <img src={store.logo} alt={store.name} onError={() => setImgFailed(true)} />
      ) : (
        initial
      )}
    </div>
  );
}

export function ShopCover({ store, badgeClass, badge }: { store: any; badgeClass?: string; badge?: string }) {
  const [src, setSrc] = useState(getCoverImage(store));

  useEffect(() => {
    setSrc(getCoverImage(store));
  }, [store]);

  return (
    <div className={badgeClass ? "featured-cover" : "shop-cover"}>
      <img src={src} alt={store.name} loading="lazy" onError={() => setSrc(MISSING_IMAGE_PLACEHOLDER)} />
      {badge && <span className={badgeClass ? "featured-badge" : "cover-badge"}>{badge}</span>}
    </div>
  );
}

function ratingStars(rating: number): string {
  const filled = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return "★".repeat(filled) + "☆".repeat(5 - filled);
}

function truncateStoreDescription(value: string, limit = 53): string {
  if (value.length <= limit) return value;
  return `${value.slice(0, limit - 3).trimEnd()}...`;
}

export function ShopCard({ store }: { store: any }) {
  const rating = Number(store.rating) || 0;
  const badge = store.verified ? "Verified seller" : undefined;
  const description = store.shortDescription || store.description || "No description provided.";
  const hasRating = rating > 0;

  return (
    <Link href={`/stores/${store.slug || store.id}`} className="shop-card" key={store.id}>
      <ShopCover store={store} badge={badge} />
      <div className="shop-card-body">
        <div className="shop-card-title">
          <ShopLogo store={store} />
          <div>
            <h3>{store.name}</h3>
            {store.verified && <span className="verified">✓ Verified</span>}
          </div>
        </div>
        <p className="shop-description">
          <span className="shop-description-full">{description}</span>
          <span className="shop-description-mobile">{truncateStoreDescription(description)}</span>
        </p>
        <div className="shop-rating" aria-label={hasRating ? `Rated ${rating.toFixed(1)} out of 5` : "No ratings yet"}>
          <span className="shop-rating-mobile" aria-hidden="true">{hasRating ? `★ ${rating.toFixed(1)}` : "New"}</span>
          <span className="shop-rating-desktop">
            {hasRating ? (
              <>
                {ratingStars(rating)} <span>{rating.toFixed(1)} · {store.numReviews || 0} reviews</span>
              </>
            ) : (
              <span>No reviews yet</span>
            )}
          </span>
          <span className="shop-location-mobile">⌖ {store.location || "Location not provided"}</span>
        </div>
        <div className="shop-information">
          <span className="shop-category">{store.category || "Uncategorized"}</span>
          <strong className="shop-product-count">{store.productCount ?? 0} products</strong>
        </div>
        <div className="shop-footer">
          <span className="location">{store.location ? `⌖ ${store.location}` : "Location not provided"}</span>
          <span className="visit-shop">Visit shop →</span>
        </div>
      </div>
    </Link>
  );
}
