"use client";

import { useState, useEffect } from "react";
import { Heart, ShoppingCart, Star, Images, Package, CheckCircle, Zap } from "lucide-react";
import Link from "next/link";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";
import { apiFetch } from "@/lib/api/client";

interface ProductCardProps {
  id: string;
  name: string;
  brand?: string;
  storeName: string;
  verified?: boolean;
  rating: number;
  reviews: number;
  price: number;
  originalPrice?: number;
  isDiscounted?: boolean;
  discountPercent?: number;
  amountSaved?: number;
  campaignBadge?: string | null;
  campaignColor?: string | null;
  campaignName?: string | null;
  image?: string | string[];
  inStock?: boolean;
  imagesCount?: number;
  isBestSeller?: boolean;
}

export function ProductCard({
  id,
  name,
  brand,
  storeName,
  verified = false,
  rating,
  reviews,
  price,
  originalPrice,
  isDiscounted = false,
  discountPercent = 0,
  campaignBadge,
  campaignColor,
  campaignName,
  image,
  inStock = true,
  imagesCount,
  isBestSeller = false,
}: ProductCardProps) {
  const displayImageCount = imagesCount ?? 1;
  const campaignTag = campaignBadge || campaignName;
  const tagColor = campaignColor || "#315C45";

  const getPrimaryImage = (): string => {
    const extracted = extractCoverImage(image, name, brand);
    return extracted || getCategoryFallbackImage(name, brand);
  };

  const [imgSrc, setImgSrc] = useState<string>(getPrimaryImage());
  const [wishlisted, setWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setImgSrc(getPrimaryImage());
  }, [image, name, brand]);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id }),
      });
      if (res.ok) setWishlisted(true);
    } catch (err) {
      console.error("Failed to add to wishlist:", err);
    }
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!inStock || adding) return;
    try {
      setAdding(true);
      const res = await apiFetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id, quantity: 1 }),
      });
      if (res.ok) window.dispatchEvent(new Event("cart:updated"));
    } catch (err) {
      console.error("Failed to add to cart:", err);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="ac-product-card group relative flex h-[355px] min-h-[355px] max-h-[355px] min-w-0 flex-col overflow-hidden max-[767px]:h-[255px] max-[767px]:min-h-[255px] max-[767px]:max-h-[255px]">
      <Link href={`/product/${id}`} className="relative block h-[195px] min-h-[195px] max-h-[195px] shrink-0 overflow-hidden rounded-[8px] bg-[#e7e8e1] max-[767px]:h-[125px] max-[767px]:min-h-[125px] max-[767px]:max-h-[125px]">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={name}
            loading="lazy"
            className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.04]"
            onError={() => setImgSrc(getCategoryFallbackImage(name, brand))}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#9aa69c]">
            <Package className="w-10 h-10 stroke-[1.25]" />
          </div>
        )}

        <div className="absolute top-[10px] left-[10px] flex flex-col items-start gap-1 z-10 max-w-[80%]">
          {isBestSeller && (
            <span className="text-[7px] font-bold uppercase tracking-wide bg-africart-green text-white px-[8px] py-[5px] rounded-[3px]">
              Bestseller
            </span>
          )}
          {campaignTag && (
            <span
              className="text-[7px] font-bold uppercase tracking-wide text-white px-[8px] py-[5px] rounded-[3px] truncate max-w-full"
              style={{ backgroundColor: tagColor }}
            >
              {campaignTag}
            </span>
          )}
          {isDiscounted && discountPercent > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[7px] font-bold bg-[#e8d5b7] text-[#5a4327] px-[8px] py-[5px] rounded-[3px]">
              <Zap className="h-2.5 w-2.5" />-{discountPercent}%
            </span>
          )}
          {!inStock && (
            <span className="text-[7px] font-bold bg-africart-terra text-white px-[8px] py-[5px] rounded-[3px]">
              Out of Stock
            </span>
          )}
        </div>

        {displayImageCount > 1 && (
          <div className="absolute bottom-[9px] left-[9px] inline-flex items-center gap-1 bg-black/60 text-white text-[8px] px-[6px] py-[3px] rounded-[3px]">
            <Images className="h-2.5 w-2.5" />
            <span>{displayImageCount}</span>
          </div>
        )}
      </Link>

      <button
        type="button"
        onClick={handleWishlist}
        aria-label={wishlisted ? `${name} saved to wishlist` : `Add ${name} to wishlist`}
        className="absolute top-[9px] right-[9px] w-[30px] h-[30px] grid place-items-center rounded-full bg-white/95 text-africart-ink text-[18px] leading-none shadow-sm hover:text-africart-terra transition-colors z-10"
      >
        {wishlisted ? "♥" : "♡"}
      </button>

      <div className="flex min-h-0 flex-1 flex-col px-[2px] pt-[9px] pb-0">
        <span className="ac-card-meta block font-bold uppercase tracking-[0.08em] text-africart-muted truncate">
          {storeName || brand || "AfriCart Seller"}
          {verified && <CheckCircle className="inline h-2.5 w-2.5 ml-1 text-africart-green" />}
        </span>
        <Link href={`/product/${id}`}>
          <h3 className="ac-card-title font-heading font-semibold text-africart-ink my-1 line-clamp-2 overflow-hidden hover:text-africart-green transition-colors">
            {name}
          </h3>
        </Link>
        <div className="ac-card-meta flex min-h-[14px] items-center gap-1 text-[#b78339]">
          <Star className="h-2.5 w-2.5 fill-current" />
          <span>{rating > 0 ? Number(rating).toFixed(1) : "New"}</span>
          <span className="text-[#89928b]">({reviews || 0})</span>
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-africart-line/70 pt-[6px]">
          <div className="flex items-baseline gap-1 flex-wrap min-w-0">
            <span className="text-[12px] font-bold text-africart-green max-[760px]:text-[11px]">
              GH₵{Number(price).toFixed(2)}
            </span>
            {isDiscounted && originalPrice && originalPrice > price && (
              <span className="text-[8px] text-[#929a93] line-through">GH₵{Number(originalPrice).toFixed(2)}</span>
            )}
          </div>
          {inStock ? (
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={adding}
              title="Add to Cart"
              aria-label={`Add ${name} to cart`}
              className="w-[30px] h-[30px] grid place-items-center rounded-[5px] bg-africart-green text-white hover:bg-africart-green-dark transition-colors shrink-0 disabled:opacity-50 max-[767px]:w-[30px] max-[767px]:h-[30px]"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled
              title="Out of Stock"
              className="w-[30px] h-[30px] grid place-items-center rounded-[5px] border border-africart-line text-[#b6beb7] cursor-not-allowed shrink-0 max-[767px]:w-[30px] max-[767px]:h-[30px]"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
