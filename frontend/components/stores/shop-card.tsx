"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import "./shop-card.css";

export const COVER_FALLBACKS: Record<string, string> = {
  "electronics-gadget": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
  "home-living": "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=900&q=85",
  "fashion-appeal": "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",
  "beauty-personal-care": "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85",
  "food-gorrices": "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=85",
  "pharmacy-health": "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=85",
  "automotive-automobile": "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=85",
  "sorts-fitness": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=85",
  "books-stationery": "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=900&q=85",
};

export function getCoverImage(store: any): string {
  if (store.banner) return store.banner;
  const slug = store.categorySlugs?.[0] || "";
  return COVER_FALLBACKS[slug] || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=85";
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
      <img src={src} alt={store.name} loading="lazy" onError={() => setSrc(COVER_FALLBACKS["fashion-appeal"])} />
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
  const badge = store.verified
    ? "Verified seller"
    : (store.productCount || 0) >= 20
    ? "Popular shop"
    : undefined;
  const description = store.shortDescription || store.description || "Independent seller offering curated products on AfriCart.";

  return (
    <Link href={`/stores/${store.id}`} className="shop-card" key={store.id}>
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
        <div className="shop-rating" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
          <span className="shop-rating-mobile" aria-hidden="true">★ {rating.toFixed(1)}</span>
          <span className="shop-rating-desktop">
            {ratingStars(rating)} <span>{rating.toFixed(1)} · {store.numReviews || 0} reviews</span>
          </span>
          <span className="shop-location-mobile">⌖ {store.location || "Location unavailable"}</span>
        </div>
        <div className="shop-information">
          <span className="shop-category">{store.category || "Marketplace"}</span>
          <strong className="shop-product-count">{store.productCount ?? 0} products</strong>
        </div>
        <div className="shop-footer">
          <span className="location">⌖ {store.location}</span>
          <span className="visit-shop">Visit shop →</span>
        </div>
      </div>
    </Link>
  );
}
