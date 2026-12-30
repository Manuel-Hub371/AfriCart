"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingCart, Star, TrendingUp, Award, BadgePlus, Flame, Zap } from "lucide-react";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";
import { apiFetch } from "@/lib/api/client";
import "./product-card.css";

const CLASSIFICATION_BADGES: Array<{
  key: string;
  label: string;
  icon: typeof Star;
  gold?: boolean;
}> = [
  { key: "TRENDING", label: "Trending", icon: TrendingUp, gold: true },
  { key: "FEATURED", label: "Featured", icon: Star },
  { key: "BEST_ARRIVAL", label: "Best Arrival", icon: Award, gold: true },
  { key: "NEW_ARRIVAL", label: "New Arrival", icon: BadgePlus },
  { key: "BEST_SELLER", label: "Bestseller", icon: Award, gold: true },
  { key: "LIMITED_STOCK", label: "Limited Stock", icon: Flame, gold: true },
];

const DISCOVERY_BADGE_KEYS: Record<string, string> = {
  Trending: "TRENDING",
  Featured: "FEATURED",
  "Best Arrival": "BEST_ARRIVAL",
  "New Arrival": "NEW_ARRIVAL",
};

function getClassificationBadges(product: any, discoveryLabel?: string, badgeText?: string) {
  const keys: string[] = [];
  const add = (key?: string) => {
    if (key && !keys.includes(key)) keys.push(key);
  };

  if (badgeText) add("CONTEXT");
  add(discoveryLabel ? DISCOVERY_BADGE_KEYS[discoveryLabel] : undefined);
  if (product.campaignBadge) add("CAMPAIGN");
  const backendBadges = Array.isArray(product.badges) ? product.badges : [];
  for (const rule of CLASSIFICATION_BADGES) {
    if (backendBadges.includes(rule.key)) add(rule.key);
  }
  if (product.isFeatured) add("FEATURED");
  if (product.isBestSeller) add("BEST_SELLER");
  if (!product.campaignBadge && product.isDiscounted && product.discountPercent > 0) add("DISCOUNT");

  const badges = keys.slice(0, 2).flatMap((key) => {
    if (key === "CONTEXT") {
      return [{ key, text: String(badgeText), icon: Zap, gold: true }];
    }
    if (key === "CAMPAIGN") {
      return [{ key, text: String(product.campaignBadge), icon: Zap, gold: true }];
    }
    if (key === "DISCOUNT") {
      return [{ key, text: `-${product.discountPercent}%`, icon: Zap, gold: true }];
    }
    const rule = CLASSIFICATION_BADGES.find((item) => item.key === key);
    return rule ? [{ key, text: rule.label, icon: rule.icon, gold: rule.gold }] : [];
  });

  return badges;
}

export interface ProductCardProps {
  product: any;
  discoveryLabel?: string;
  badgeText?: string;
  href?: string;
  initialWishlisted?: boolean;
  readOnly?: boolean;
  onWishlistChange?: (wishlisted: boolean) => void;
  onAddToCartSuccess?: () => void;
  onUnauthorized?: () => void;
  className?: string;
}

export function ProductCard({
  product,
  discoveryLabel,
  badgeText,
  href,
  initialWishlisted = false,
  readOnly = false,
  onWishlistChange,
  onAddToCartSuccess,
  onUnauthorized,
  className,
}: ProductCardProps) {
  const name = product.name || "Product";
  const brand = product.brand;
  const primaryImage = extractCoverImage(product.images || product.image, name, brand) || getCategoryFallbackImage(name, brand);
  const productHref = href || `/product/${product.id}`;

  const [imgSrc, setImgSrc] = useState<string>(primaryImage);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setImgSrc(extractCoverImage(product.images || product.image, name, brand) || getCategoryFallbackImage(name, brand));
  }, [product.images, product.image, name, brand]);

  useEffect(() => {
    setWishlisted(initialWishlisted);
  }, [initialWishlisted, product.id]);

  const inStock = (product.stock ?? 1) > 0;
  const rating = Number(product.rating) || 0;
  const filledStars = Math.max(0, Math.min(5, Math.round(rating)));

  const badges = getClassificationBadges(product, discoveryLabel, badgeText);

  const handleWishlist = async () => {
    if (readOnly) return;
    try {
      const next = !wishlisted;
      const res = next
        ? await apiFetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId: product.id }),
          })
        : await apiFetch(`/api/wishlist/${product.id}`, { method: "DELETE" });
      if (res.status === 401 && onUnauthorized) {
        onUnauthorized();
        return;
      }
      if (res.ok) {
        setWishlisted(next);
        onWishlistChange?.(next);
      }
    } catch (err) {
      console.error("Failed to update wishlist:", err);
    }
  };

  const handleAddToCart = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (readOnly || !inStock || adding || added) return;
    setAdding(true);
    try {
      const res = await apiFetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      if (res.status === 401 && onUnauthorized) {
        onUnauthorized();
        return;
      }
      if (res.ok) {
        setAdded(true);
        window.dispatchEvent(new Event("cart:updated"));
        onAddToCartSuccess?.();
        setTimeout(() => setAdded(false), 1100);
      }
    } catch (err) {
      console.error("Failed to add to cart:", err);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className={`ac-product-card-scope product${className ? ` ${className}` : ""}`}>
      <Link href={productHref} className="photo">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={name}
            loading="lazy"
            onError={() => setImgSrc(getCategoryFallbackImage(name, brand))}
          />
        ) : null}
        {badges.length > 0 && (
          <div className="photo-badges">
            {badges.map(({ key, text, icon: Icon, gold }) => (
              <span key={key} className={gold ? "photo-badge gold" : "photo-badge"}>
                <Icon size={10} strokeWidth={2.4} aria-hidden="true" />
                {text}
              </span>
            ))}
          </div>
        )}
      </Link>
      {!readOnly && (
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? `${name} saved to wishlist` : `Add ${name} to wishlist`}
          className={wishlisted ? "heart selected" : "heart"}
        >
          {wishlisted ? "♥" : "♡"}
        </button>
      )}
      <div className="product-info">
        <span className="store-name">{product.store?.name || product.storeName || "Verified Store"}</span>
        <h3>
          <Link href={productHref}>{name}</Link>
        </h3>
        <div className="rating">
          {"★".repeat(filledStars)}
          {"☆".repeat(5 - filledStars)} <span>({product.numReviews || 0})</span>
        </div>
        <div className="price-row">
          <div className="price-group">
            <span className="price">GH₵ {Number(product.price).toFixed(2)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="old-price">GH₵ {Number(product.originalPrice).toFixed(2)}</span>
            )}
          </div>
          <span className="meta">
            {[product.category, !inStock ? "Currently unavailable" : null].filter(Boolean).join(" · ")}
          </span>
          {!readOnly && (
            <button
              type="button"
              className={`quick-add${added ? " is-added" : ""}`}
              disabled={!inStock || adding || added}
              onClick={handleAddToCart}
              aria-label={inStock ? `Add ${name} to cart` : `${name} is out of stock`}
              title={!inStock ? "Out of stock" : added ? "Added to cart" : "Add to cart"}
            >
              <ShoppingCart aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
