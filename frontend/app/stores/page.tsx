"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import { ShopCard, ShopCover, ShopLogo } from "@/components/stores/shop-card";
import { OFFICIAL_STORE_CATEGORIES } from "@/lib/constants/store-categories";
import { OFFICIAL_BUSINESS_TYPES } from "@/lib/constants/business-types";
import { apiFetch } from "@/lib/api/client";
import "./stores.css";

export default function StoresPage() {
  const [stores, setStores] = useState<any[]>([]);
  const [featuredStores, setFeaturedStores] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [featuredError, setFeaturedError] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const featuredRequestIdRef = useRef(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedBusinessType, setSelectedBusinessType] = useState("all");
  const [sortBy, setSortBy] = useState("recommended");
  const [showExtraFilters, setShowExtraFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const requestId = ++featuredRequestIdRef.current;
    async function loadFeatured() {
      try {
        const res = await apiFetch("/api/stores?sortBy=rating");
        if (requestId !== featuredRequestIdRef.current) return;
        if (!res.ok) {
          setFeaturedStores([]);
          setFeaturedError("Unable to load featured shops right now.");
          return;
        }
        const data = await res.json();
        if (requestId !== featuredRequestIdRef.current) return;
        const list = Array.isArray(data) ? data : [];
        setFeaturedStores(list.slice(0, 3));
        setFeaturedError(null);
      } catch (err) {
        if (requestId !== featuredRequestIdRef.current) return;
        console.error("Failed to load featured stores:", err);
        setFeaturedStores([]);
        setFeaturedError("Unable to load featured shops right now.");
      }
    }
    loadFeatured();
  }, []);

  const loadStores = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      setIsLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set("query", searchQuery.trim());
      if (selectedCategory !== "all") params.set("category", selectedCategory);
      if (selectedLocation !== "all") params.set("location", selectedLocation);
      if (selectedBusinessType !== "all") params.set("businessType", selectedBusinessType);
      if (sortBy !== "recommended") params.set("sortBy", sortBy);

      const res = await apiFetch(`/api/stores?${params.toString()}`);
      if (requestId !== requestIdRef.current) return;
      if (!res.ok) {
        setStores([]);
        setError("Unable to load shops. Please try again.");
        return;
      }
      const data = await res.json();
      if (requestId !== requestIdRef.current) return;
      const list = Array.isArray(data) ? data : [];
      setStores(sortBy === "recommended"
        ? [...list].sort((a, b) =>
            Number(b.verified) - Number(a.verified) ||
            (Number(b.rating) || 0) - (Number(a.rating) || 0) ||
            (b.productCount || 0) - (a.productCount || 0)
          )
        : list);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      console.error("Failed to load stores:", err);
      setStores([]);
      setError("Unable to load shops. Please try again.");
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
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
  const displayFeatured = featuredStores.length > 0
    ? featuredStores.slice(0, 3)
    : stores.slice(0, 3);

  return (
    <div className="ac-stores-page min-h-screen flex flex-col">
      <Navbar />

      <main className="container ac-shop-card-scope flex-1">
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

          {displayFeatured.length > 0 && (
            <div className="featured-grid">
              {displayFeatured.map((store) => (
                <article className="featured-shop" key={store.id}>
                  <ShopCover store={store} badgeClass="featured-badge" badge={store.verified ? "Verified seller" : undefined} />
                  <div className="featured-content">
                    <div className="shop-identity">
                      <ShopLogo store={store} />
                      <div>
                        <h3>{store.name}</h3>
                        {store.verified && <span className="verified">✓ Verified seller</span>}
                      </div>
                    </div>
                    <p>{store.shortDescription || store.description || "No description provided."}</p>
                    <div className="shop-stats">
                      <span>{store.category || "Uncategorized"}</span>
                      <strong>{store.productCount ?? 0} products</strong>
                    </div>
                    <Link href={`/stores/${store.slug || store.id}`} className="visit-link">
                      Explore store →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
          {displayFeatured.length === 0 && featuredError && (
            <p className="text-sm text-gray-500">{featuredError}</p>
          )}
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
          ) : error ? (
            <div className="empty-state" id="errorState">
              <h3>Could not load shops</h3>
              <p>{error}</p>
              <button type="button" className="category-tab" onClick={() => loadStores()}>
                Try again
              </button>
            </div>
          ) : pagedStores.length > 0 ? (
            <div className="shop-grid" id="shopGrid">
              {pagedStores.map((store) => (
                <ShopCard store={store} key={store.id} />
              ))}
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
