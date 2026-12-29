"use client";

import { useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/client";

interface StoreCardProps {
  id: string;
  name: string;
  description?: string;
  shortDescription?: string;
  banner?: string;
  logo?: string;
  verified?: boolean;
  rating?: number;
  products?: number;
  productCount?: number;
  followers?: number;
  followerCount?: number;
  isFollowing?: boolean;
  category?: string;
  categories?: { id: string; name: string; slug: string }[];
  businessType?: string;
  location?: string;
  slug?: string;
}

const coverFallbacks = [
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=900&q=80",
];

function fallbackFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash + name.charCodeAt(i)) % coverFallbacks.length;
  return coverFallbacks[hash];
}

function truncateStoreDescription(value: string, limit = 53): string {
  if (value.length <= limit) return value;
  return `${value.slice(0, limit - 3).trimEnd()}...`;
}

export function StoreCard({
  id,
  name,
  description,
  shortDescription,
  banner,
  logo,
  verified = true,
  rating = 0,
  products,
  productCount,
  followers,
  followerCount,
  isFollowing = false,
  category = "",
  categories = [],
  businessType = "",
  location = "",
  slug,
}: StoreCardProps) {
  const router = useRouter();
  const [followingState, setFollowingState] = useState(isFollowing);
  const [isTogglingFollow, setIsTogglingFollow] = useState(false);

  const realProductCount = productCount ?? products ?? 0;
  const isLogoUrl = Boolean(logo && (logo.startsWith("http") || logo.startsWith("/") || logo.startsWith("data:image/")));
  const isBannerUrl = Boolean(banner && (banner.startsWith("http") || banner.startsWith("/") || banner.startsWith("data:image/")));
  const storeHref = `/stores/${slug || id}`;
  const primaryCategory = categories?.[0]?.name || category || businessType || "";

  const handleFollowToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isTogglingFollow) return;

    try {
      setIsTogglingFollow(true);
      const res = await apiFetch(`/api/stores/${id}/follow`, { method: "POST" });

      if (res.status === 401) {
        router.push("/auth/login");
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setFollowingState(data.isFollowing);
      }
    } catch (err) {
      console.error("Failed to toggle store follow:", err);
    } finally {
      setIsTogglingFollow(false);
    }
  };

  return (
    <article className="store-card overflow-hidden border border-africart-line rounded-[9px] bg-white transition-all duration-200 hover:-translate-y-[3px] hover:shadow-[0_14px_35px_#20292312]">
      <div className="relative h-[140px] bg-africart-soft overflow-hidden">
        <img
          src={isBannerUrl ? banner! : fallbackFor(name)}
          alt={`${name} storefront`}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <button
          type="button"
          onClick={handleFollowToggle}
          aria-label={followingState ? `Unfollow ${name}` : `Follow ${name}`}
          title={followingState ? "Unfollow Store" : "Follow Store"}
          className="absolute top-2.5 right-2.5 w-8 h-8 grid place-items-center rounded-full bg-white/95 text-africart-ink shadow-sm hover:text-africart-terra transition-colors"
        >
          {isTogglingFollow ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Heart className={`h-3.5 w-3.5 ${followingState ? "fill-africart-terra text-africart-terra" : ""}`} />
          )}
        </button>
        <div className="absolute left-[16px] bottom-[-23px] w-[50px] h-[50px] grid place-items-center border-4 border-white rounded-[13px] bg-africart-green text-white font-heading font-extrabold text-[18px] overflow-hidden">
          {isLogoUrl ? (
            <img src={logo} alt={`${name} logo`} className="w-full h-full object-cover" />
          ) : (
            name.charAt(0).toUpperCase()
          )}
        </div>
      </div>

      <div className="store-card-body pt-[29px] pb-[15px] px-[16px]">
        <div className="store-card-heading flex items-center justify-between gap-2">
          <Link href={storeHref} className="store-card-name-link min-w-0">
            <h3 className="font-heading font-bold text-[13px] text-africart-ink hover:text-africart-green transition-colors truncate">
              {name}
            </h3>
          </Link>
          {verified && <span className="text-[8px] font-bold text-africart-green shrink-0">✓ Verified</span>}
        </div>

        <p className="store-card-description text-[9px] text-africart-muted leading-[1.6] my-[7px] mb-[12px] line-clamp-2 min-h-[28px]">
          <span className="store-card-description-full">
            {shortDescription || description || `Discover curated products from ${name} on AfriCart.`}
          </span>
          <span className="store-card-description-mobile">
            {truncateStoreDescription(shortDescription || description || `Discover curated products from ${name} on AfriCart.`)}
          </span>
        </p>

        <div className="store-card-mobile-meta" aria-label="Store details">
          <div className="store-card-meta-row">
            <span className="store-card-rating">★ {rating > 0 ? Number(rating).toFixed(1) : "New"}</span>
            <span className="store-card-location">⌖ {location || "Location unavailable"}</span>
          </div>
          <div className="store-card-meta-row">
            <span className="store-card-product-count">{realProductCount} products</span>
            <span className="store-card-category">{primaryCategory || "Marketplace"}</span>
          </div>
        </div>

        <div className="store-card-desktop-footer flex items-center justify-between gap-2 pt-[10px] border-t border-africart-line text-[8px] text-africart-muted">
          <span className="truncate">
            {location ? `⌖ ${location}` : primaryCategory || `${realProductCount} products`}
            {rating > 0 ? ` · ★ ${Number(rating).toFixed(1)}` : ""}
          </span>
          <Link href={storeHref} className="font-bold text-africart-green shrink-0 hover:underline">
            Visit store →
          </Link>
        </div>
      </div>
    </article>
  );
}
