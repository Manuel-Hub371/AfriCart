"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import { OFFICIAL_STORE_CATEGORIES } from "@/lib/constants/store-categories";
import { OFFICIAL_BUSINESS_TYPES } from "@/lib/constants/business-types";
import { apiFetch } from "@/lib/api/client";
import "./stores.css";

const COVER_FALLBACKS: Record<string, string> = {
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

const TEMPLATE_FEATURED_SHOPS = [
  {
    id: "studio-naya",
    name: "Studio Naya",
    description: "Contemporary fashion, wardrobe essentials and statement pieces.",
    category: "Fashion & Apparel",
    productCount: 42,
    verified: true,
    banner: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "haven-home",
    name: "Haven & Home",
    description: "Thoughtful home pieces, decor and details for considered living.",
    category: "Home & Living",
    productCount: 36,
    verified: true,
    banner: "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "morrow-goods",
    name: "Morrow Goods",
    description: "Everyday accessories and useful objects selected with care.",
    category: "Accessories",
    productCount: 28,
    verified: true,
    banner: "https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=900&q=85",
  },
];

function getCoverImage(store: any): string {
  if (store.banner) return store.banner;
  const slug = store.categorySlugs?.[0] || "";
  return COVER_FALLBACKS[slug] || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=85";
}

function ShopLogo({ store }: { store: any }) {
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

function ShopCover({ store, badgeClass, badge }: { store: any; badgeClass?: string; badge?: string }) {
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

export default function StoresPage() {
  const [stores, setStores] = useState<any[]>([]);
  const [featuredStores, setFeaturedStores] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedBusinessType, setSelectedBusinessType] = useState("all");
  const [sortBy, setSortBy] = useState("recommended");
  const [showExtraFilters, setShowExtraFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const res = await apiFetch("/api/stores?sortBy=rating");
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : [];
          setFeaturedStores(list.slice(0, 3));
        }
      } catch (err) {
        console.error("Failed to load featured stores:", err);
      }
    }
    loadFeatured();
  }, []);

  const loadStores = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set("query", searchQuery.trim());
      if (selectedCategory !== "all") params.set("category", selectedCategory);
      if (selectedLocation !== "all") params.set("location", selectedLocation);
      if (selectedBusinessType !== "all") params.set("businessType", selectedBusinessType);
      if (sortBy !== "recommended") params.set("sortBy", sortBy);

      const res = await apiFetch(`/api/stores?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        setStores(sortBy === "recommended"
          ? [...list].sort((a, b) =>
              Number(b.verified) - Number(a.verified) ||
              (Number(b.rating) || 0) - (Number(a.rating) || 0) ||
              (b.productCount || 0) - (a.productCount || 0)
            )
          : list);
      } else {
        setStores([]);
      }
    } catch (err) {
      console.error("Failed to load stores:", err);
      setStores([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedCategory, selectedLocation, selectedBusinessType, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      loadStores();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadStores]);

  const hasActiveFilters =
    searchQuery !== "" ||
    selectedCategory !== "all" ||
    selectedLocation !== "all" ||
    selectedBusinessType !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedLocation("all");
    setSelectedBusinessType("all");
    setSortBy("recommended");
  };

  const pageSize = 9;
  const totalPages = Math.max(1, Math.ceil(stores.length / pageSize));
  const pagedStores = useMemo(
    () => stores.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [stores, currentPage]
  );
  const displayFeatured =
    featuredStores.length > 0
      ? featuredStores.slice(0, 3)
      : stores.length > 0
      ? stores.slice(0, 3)
      : TEMPLATE_FEATURED_SHOPS;

  return (
    <div className="ac-stores-page min-h-screen flex flex-col">
      <Navbar />

      <main className="container flex-1">
        <div className="breadcrumb">
          <Link href="/">Home</Link>
          {"  ›  "}
          <Link href="/products">Marketplace</Link>
          {"  ›  "}
          <strong>Browse Shops</strong>
        </div>

        <section className="page-intro">
          <span className="eyebrow">Discover independent businesses</span>
          <h1>Find shops worth knowing.</h1>
          <p>
            Explore independent sellers, discover emerging brands and find businesses offering products you will love.
            Your next favourite shop could be right here.
          </p>
        </section>

        <section className="featured-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Handpicked for discovery</span>
              <h2>Featured shops</h2>
              <p>Explore some of the stores making AfriCart interesting.</p>
            </div>
            <a href="#shops" className="section-link">Explore all shops →</a>
          </div>

          <div className="featured-grid">
            {displayFeatured.map((store) => (
              <article className="featured-shop" key={store.id}>
                <ShopCover store={store} badgeClass="featured-badge" badge="Featured seller" />
                <div className="featured-content">
                  <div className="shop-identity">
                    <ShopLogo store={store} />
                    <div>
                      <h3>{store.name}</h3>
                      {store.verified && <span className="verified">✓ Verified seller</span>}
                    </div>
                  </div>
                  <p>{store.shortDescription || store.description || "Independent seller on the AfriCart marketplace."}</p>
                  <div className="shop-stats">
                    <span>{store.category}</span>
                    <strong>{store.productCount ?? 0} products</strong>
                  </div>
                  <Link href={`/stores/${store.id}`} className="visit-link">
                    Explore store →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="discovery-section" id="shops">
          <div className="discovery-header">
            <div>
              <span className="eyebrow">The AfriCart seller community</span>
              <h2>Explore all shops</h2>
              <p>Discover businesses and independent sellers across the marketplace.</p>
            </div>
          </div>

          <div className="shop-toolbar">
            <div className="shop-search">
              <span aria-hidden="true">?</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shops and brands..."
                aria-label="Search shops"
              />
            </div>
            <div className="shop-count"><span>{stores.length}</span> shops</div>

            <label className="category-select-control">
              Category
              <select
                className="category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter shops by category"
              >
                <option value="all">All shops</option>
                {OFFICIAL_STORE_CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                ))}
              </select>
            </label>

            <div className="shop-toolbar-actions">
              <button
                type="button"
                className={showExtraFilters || hasActiveFilters ? "category-tab active" : "category-tab"}
                onClick={() => setShowExtraFilters(!showExtraFilters)}
                aria-expanded={showExtraFilters}
                aria-controls="shop-extra-filters"
              >
                Filters
              </button>
              <label className="sort-control">
                Sort by
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="recommended">Recommended</option>
                  <option value="name">Shop name</option>
                  <option value="products">Most products</option>
                  <option value="rating">Highest rated</option>
                </select>
              </label>
            </div>
          </div>

          {showExtraFilters && (
            <div className="extra-filters" id="shop-extra-filters">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                aria-label="Filter by location"
              >
                <option value="all">All locations</option>
                <option value="Accra">Accra</option>
                <option value="Kumasi">Kumasi</option>
                <option value="Tamale">Tamale</option>
                <option value="Takoradi">Takoradi</option>
                <option value="Tema">Tema</option>
                <option value="Cape Coast">Cape Coast</option>
                <option value="Sunyani">Sunyani</option>
                <option value="Lagos">Lagos</option>
              </select>
              <select
                value={selectedBusinessType}
                onChange={(e) => setSelectedBusinessType(e.target.value)}
                aria-label="Filter by business type"
              >
                <option value="all">All business types</option>
                {OFFICIAL_BUSINESS_TYPES.map((bt) => (
                  <option key={bt.value} value={bt.value}>{bt.name}</option>
                ))}
              </select>
              {hasActiveFilters && (
                <button type="button" className="category-tab" onClick={handleResetFilters}>
                  Clear filters
                </button>
              )}
            </div>
          )}

          {isLoading ? (
            <div className="shop-grid">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div className="shop-card" key={i}>
                  <div className="shop-cover" />
                  <div className="shop-card-body">
                    <div className="shop-card-title">&nbsp;</div>
                    <div className="shop-description">&nbsp;</div>
                    <div className="shop-information">&nbsp;</div>
                  </div>
                </div>
              ))}
            </div>
          ) : pagedStores.length > 0 ? (
            <div className="shop-grid" id="shopGrid">
              {pagedStores.map((store) => {
                const rating = Number(store.rating) || 0;
                const badge = store.verified
                  ? "Verified seller"
                  : (store.productCount || 0) >= 20
                  ? "Popular shop"
                  : undefined;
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
                        <span className="shop-description-full">
                          {store.shortDescription || store.description || "Independent seller offering curated products on AfriCart."}
                        </span>
                        <span className="shop-description-mobile">
                          {truncateStoreDescription(store.shortDescription || store.description || "Independent seller offering curated products on AfriCart.")}
                        </span>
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
              })}
            </div>
          ) : (
            <div className="empty-state" id="emptyState">
              <h3>No shops found</h3>
              <p>Try another search term or category.</p>
            </div>
          )}

          {!isLoading && totalPages > 1 && (
            <div className="pagination">
              <button type="button" disabled={currentPage <= 1} onClick={() => setCurrentPage(currentPage - 1)}>
                ←
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  type="button"
                  key={p}
                  className={p === currentPage ? "current" : ""}
                  onClick={() => setCurrentPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </section>

        <section className="vendor-cta" id="vendor">
          <div>
            <span className="eyebrow">Grow your business with AfriCart</span>
            <h2>Your business deserves<br />to be discovered.</h2>
            <p>
              Create your shop, showcase your products and connect your business with shoppers across the AfriCart
              marketplace.
            </p>
            <Link href="/auth/vendor-registration" className="vendor-button">
              Open your AfriCart shop ↗
            </Link>
          </div>
          <div className="vendor-art">
            YOUR STORE.<br />YOUR STORY.
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
