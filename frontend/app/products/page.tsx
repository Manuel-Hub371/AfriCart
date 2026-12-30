"use client";

import { useState, useEffect, Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Mail, ArrowRight, Sparkles, Star, BadgePercent, PackageX } from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import { MobileFilterSheet } from "@/components/products/mobile-filter-sheet";
import { ProductCard } from "@/components/products/product-card";
import { extractCoverImage, getCategoryFallbackImage, MISSING_IMAGE_PLACEHOLDER } from "@/lib/image-utils";
import { apiFetch } from "@/lib/api/client";
import "./products.css";

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const query = searchParams.get("query") || searchParams.get("q") || "";
  const rawCategoryParam = searchParams.get("category") || "";
  const selectedCategories = useMemo(() => {
    return rawCategoryParam ? rawCategoryParam.split(",").map((c) => c.trim()).filter(Boolean) : [];
  }, [rawCategoryParam]);

  const ratingParam = searchParams.get("rating");
  const selectedRating = ratingParam ? parseFloat(ratingParam) : undefined;

  const minPriceParam = searchParams.get("minPrice");
  const minPrice = minPriceParam !== null && minPriceParam !== "" ? parseFloat(minPriceParam) : undefined;

  const maxPriceParam = searchParams.get("maxPrice");
  const maxPrice = maxPriceParam !== null && maxPriceParam !== "" ? parseFloat(maxPriceParam) : undefined;

  const sortBy = searchParams.get("sortBy") || "newest";
  const page = parseInt(searchParams.get("page") || "1", 10);
  const isFeaturedOnly = searchParams.get("isFeatured") === "true";

  const [minInput, setMinInput] = useState(minPrice !== undefined ? String(minPrice) : "");
  const [maxInput, setMaxInput] = useState(maxPrice !== undefined ? String(maxPrice) : "");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [productsData, setProductsData] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [discovery, setDiscovery] = useState<{ trending: any[]; newArrivals: any[]; featured: any[]; bestSellers: any[] }>({
    trending: [],
    newArrivals: [],
    featured: [],
    bestSellers: [],
  });
  const [discoveryLoading, setDiscoveryLoading] = useState(true);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);
  const [discoveryRetryKey, setDiscoveryRetryKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribeStatus, setSubscribeStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [subscribeMessage, setSubscribeMessage] = useState("");
  const hasCatalogueFilters = Boolean(query || rawCategoryParam || selectedRating !== undefined || minPrice !== undefined || maxPrice !== undefined || inStockOnly || sortBy !== "newest" || page > 1 || isFeaturedOnly);

  useEffect(() => {
    setMinInput(minPrice !== undefined ? String(minPrice) : "");
  }, [minPrice]);

  useEffect(() => {
    setMaxInput(maxPrice !== undefined ? String(maxPrice) : "");
  }, [maxPrice]);

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      try {
        setIsLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (query) params.set("query", query);
        if (rawCategoryParam) params.set("category", rawCategoryParam);
        if (selectedRating !== undefined) params.set("rating", selectedRating.toString());
        if (minPrice !== undefined) params.set("minPrice", minPrice.toString());
        if (maxPrice !== undefined) params.set("maxPrice", maxPrice.toString());
        if (sortBy) params.set("sortBy", sortBy);
        if (isFeaturedOnly) params.set("isFeatured", "true");
        params.set("page", page.toString());
        params.set("limit", "12");

        const [prodRes, catRes] = await Promise.all([
          apiFetch(`/api/products?${params.toString()}`),
          apiFetch("/api/categories"),
        ]);

        if (cancelled) return;
        if (!prodRes.ok) throw new Error("Unable to load products right now.");
        const prodData = await prodRes.json();
        if (cancelled) return;
        setProductsData(prodData);
        if (catRes.ok) {
          const catData = await catRes.json();
          if (cancelled) return;
          const list = Array.isArray(catData) ? catData : catData?.categories || [];
          setCategories(Array.isArray(list) ? list : []);
        } else {
          setCategories([]);
        }
      } catch (err: any) {
        if (cancelled) return;
        console.error("Failed to load products marketplace data:", err);
        setProductsData(null);
        setError(err?.message || "Unable to load products right now.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    loadData();
    return () => {
      cancelled = true;
    };
  }, [query, rawCategoryParam, selectedRating, minPrice, maxPrice, sortBy, page, isFeaturedOnly, retryKey]);

  useEffect(() => {
    let cancelled = false;
    async function loadDiscovery() {
      try {
        setDiscoveryLoading(true);
        setDiscoveryError(null);
        const [trendingRes, newestRes, featuredRes, bestSellerRes] = await Promise.all([
          apiFetch("/api/products?sortBy=trending&limit=8"),
          apiFetch("/api/products?sortBy=newest&limit=8"),
          apiFetch("/api/products?isFeatured=true&limit=8&sortBy=newest"),
          apiFetch("/api/products?sortBy=best_sellers&limit=8"),
        ]);
        if (!trendingRes.ok || !newestRes.ok || !featuredRes.ok || !bestSellerRes.ok) {
          throw new Error("Unable to load discovery products right now.");
        }
        const [trendingData, newestData, featuredData, bestSellerData] = await Promise.all([
          trendingRes.json(),
          newestRes.json(),
          featuredRes.json(),
          bestSellerRes.json(),
        ]);
        if (cancelled) return;
        setDiscovery({
          trending: trendingData.products || [],
          newArrivals: newestData.products || [],
          featured: featuredData.products || [],
          bestSellers: (bestSellerData.products || []).filter((p: any) => Number(p.soldCount || p.unitsSold || 0) > 0 || p.isBestSeller),
        });
      } catch (err: any) {
        console.error("Failed to load product discovery sections:", err);
        if (!cancelled) {
          setDiscovery({ trending: [], newArrivals: [], featured: [], bestSellers: [] });
          setDiscoveryError(err?.message || "Unable to load discovery products right now.");
        }
      } finally {
        if (!cancelled) setDiscoveryLoading(false);
      }
    }
    loadDiscovery();
    return () => {
      cancelled = true;
    };
  }, [discoveryRetryKey]);

  const categoryNamesMap = useMemo(() => {
    const map: Record<string, string> = {};
    categories.forEach((cat) => {
      const slug = cat.slug || cat.id || cat.name.toLowerCase();
      map[slug] = cat.name;
    });
    return map;
  }, [categories]);

  const discoveredProducts = useMemo(() => {
    const sources = [
      { label: "Trending", items: discovery.trending },
      { label: "New Arrival", items: discovery.newArrivals },
      { label: "Featured", items: discovery.featured },
    ];
    const cursors = [0, 0, 0];
    const seen = new Set<string>();
    const result: Array<{ product: any; discoveryLabel: string }> = [];
    const pattern = [0, 1, 2, 0, 1, 2, 0, 1];

    const takeNext = (index: number): boolean => {
      const source = sources[index];
      while (cursors[index] < source.items.length) {
        const product = source.items[cursors[index]++];
        if (product?.id == null || seen.has(String(product.id))) continue;
        seen.add(String(product.id));
        result.push({ product, discoveryLabel: source.label });
        return true;
      }
      return false;
    };

    for (const index of pattern) {
      if (result.length >= 8) break;
      if (!takeNext(index)) {
        sources.some((_, fallbackIndex) => fallbackIndex !== index && takeNext(fallbackIndex));
      }
    }

    while (result.length < 8) {
      if (!sources.some((_, fallbackIndex) => takeNext(fallbackIndex))) break;
    }

    return result;
  }, [discovery]);

  function updateQueryParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val === null || val === undefined || val === "") {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    });
    if (!("page" in updates)) {
      params.set("page", "1");
    }
    router.push(`/products?${params.toString()}`);
  };

  function handleCategoryToggle(catSlug: string) {
    const nextCategories = selectedCategories.includes(catSlug)
      ? selectedCategories.filter((c) => c !== catSlug)
      : [...selectedCategories, catSlug];
    updateQueryParams({ category: nextCategories.length > 0 ? nextCategories.join(",") : null });
  }

  function handlePillCategorySelect(catSlug: string) {
    updateQueryParams({ category: catSlug || null });
  };

  function handleRatingSelect(r?: number) {
    updateQueryParams({ rating: r !== undefined ? r.toString() : null });
  };

  function handlePriceChange(min?: number, max?: number) {
    updateQueryParams({
      minPrice: min !== undefined ? min.toString() : null,
      maxPrice: max !== undefined ? max.toString() : null,
    });
  };

  function handleApplyPrice() {
    const min = minInput.trim() !== "" ? parseFloat(minInput) : undefined;
    const max = maxInput.trim() !== "" ? parseFloat(maxInput) : undefined;
    handlePriceChange(Number.isNaN(min) ? undefined : min, Number.isNaN(max) ? undefined : max);
  };

  function handleSortChange(newSort: string) {
    updateQueryParams({ sortBy: newSort });
  };

  function handlePageChange(newPage: number) {
    updateQueryParams({ page: newPage.toString() });
  };

  function handleClearAll() {
    setMinInput("");
    setMaxInput("");
    setInStockOnly(false);
    router.push("/products");
  };

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    const clean = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setSubscribeStatus("error");
      setSubscribeMessage("Please enter a valid email address");
      return;
    }

    setSubscribeStatus("loading");
    setSubscribeMessage("");
    try {
      const res = await apiFetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: clean, source: "products-newsletter" }),
      });
      if (res.ok) {
        setSubscribeStatus("success");
        setSubscribeMessage("You're subscribed! Watch your inbox for updates.");
        setEmail("");
      } else {
        const data = await res.json().catch(() => ({}));
        setSubscribeStatus("error");
        setSubscribeMessage(data?.message || "Could not subscribe right now. Please try again.");
      }
    } catch {
      setSubscribeStatus("error");
      setSubscribeMessage("Could not subscribe right now. Please try again.");
    }
  };

  const allProducts: any[] = productsData?.products || [];
  const visibleProducts = inStockOnly
    ? allProducts.filter((p: any) => Number(p.stock) > 0)
    : allProducts;
  const resultCount = inStockOnly ? visibleProducts.length : productsData?.total ?? 0;
  const totalPages = productsData?.totalPages || 1;
  const currentPage = productsData?.page || page;

  const activeFiltersCount =
    (query ? 1 : 0) +
    selectedCategories.length +
    (selectedRating ? 1 : 0) +
    (minPrice !== undefined || maxPrice !== undefined ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const lastCategory = selectedCategories.length === 1
    ? categoryNamesMap[selectedCategories[0]] || selectedCategories[0]
    : "Products";

  const scrollToCatalogue = () => {
    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const categoryCards = categories.slice(0, 8).map((cat: any) => {
    const slug = cat.slug || cat.id || String(cat.name || "").toLowerCase();
    return {
      id: cat.id || slug,
      name: cat.name,
      slug,
      image: cat.image || getCategoryFallbackImage(cat.name, cat.name),
      count: cat.productCount || 0,
    };
  });

  const renderDiscoverySection = (
    id: string,
    eyebrow: string,
    title: string,
    description: string,
    items: any[],
    viewAllHref: string,
    icon: React.ReactNode,
    emptyText: string
  ) => (
    <section className="discovery-section desktop-only-section" id={id}>
      <div className="section-head">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <Link href={viewAllHref} className="section-link">
          View all <ArrowRight size={14} />
        </Link>
      </div>
      {discoveryLoading ? (
        <div className="discovery-grid">
          {[1, 2, 3, 4].map((i) => <div key={i} className="discovery-skeleton" />)}
        </div>
      ) : discoveryError ? (
        <div className="discovery-empty">
          {icon}
          <span>{discoveryError}</span>
          <button type="button" className="text-btn" onClick={() => setDiscoveryRetryKey((k) => k + 1)}>
            Try again
          </button>
        </div>
      ) : items.length > 0 ? (
        <div className="discovery-grid">
          {items.slice(0, 4).map((product: any) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="discovery-empty">{icon}<span>{emptyText}</span></div>
      )}
    </section>
  );

  return (
    <div className="ac-products-page min-h-screen flex flex-col">
      <Navbar />

      <main className="container flex-1">
        <div className="breadcrumb desktop-only-section">
          <Link href="/">Home</Link>
          {"  /  "}
          <strong>Products</strong>
        </div>

        <section className="products-hero desktop-only-section">
          <div className="products-hero-copy">
            <span className="eyebrow">The AfriCart marketplace</span>
            <h1>Discover products you&apos;ll love, from vendors you can trust.</h1>
            <p>Shop everyday essentials, fresh arrivals and standout finds from independent sellers across AfriCart - all in one place.</p>
            <div className="hero-actions">
              <button type="button" className="hero-btn primary" onClick={scrollToCatalogue}>Explore Products <ArrowRight size={15} /></button>
              <a href="#shop-categories" className="hero-btn secondary">Browse Categories</a>
            </div>
            <div className="hero-stats">
              <div><strong>{resultCount || 0}</strong><span>Products to explore</span></div>
              <div><strong>{categories.length || 0}</strong><span>Categories</span></div>
            </div>
          </div>
          {discoveredProducts.length > 0 && (
            <div className="products-hero-media" aria-hidden="true">
              <div className="hero-collage">
                {discoveredProducts.slice(0, 3).map(({ product }, index) => {
                  const fallback = getCategoryFallbackImage(product.name, product.category);
                  const src = extractCoverImage(product.images, product.name, product.category) || fallback;
                  return (
                    <img
                      key={product.id}
                      className={index === 0 ? "hero-main" : `hero-side ${index === 1 ? "hero-side-a" : "hero-side-b"}`}
                      src={src}
                      alt=""
                      loading="lazy"
                      onError={(e) => {
                        if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </section>

        <section className="discovery-section desktop-only-section" id="shop-categories">
          <div className="section-head">
            <div>
              <span className="eyebrow">Shop by category</span>
              <h2>Find what you need, faster.</h2>
              <p>Browse product categories across the marketplace.</p>
            </div>
            <button type="button" className="section-link" onClick={scrollToCatalogue}>View all categories <ArrowRight size={14} /></button>
          </div>
          {categoryCards.length > 0 ? (
            <div className="category-cards">
              {categoryCards.map((cat: any) => (
                <button
                  key={cat.id}
                  type="button"
                  className="category-card"
                  onClick={() => { handlePillCategorySelect(cat.slug); document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    onError={(e) => {
                      const placeholder = getCategoryFallbackImage(cat.name, cat.name);
                      if (e.currentTarget.src !== placeholder) e.currentTarget.src = placeholder;
                    }}
                  />
                  <span className="category-card-overlay">
                    <strong>{cat.name}</strong>
                    <small>{cat.count > 0 ? `${cat.count} products` : "Explore"}</small>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="discovery-empty"><span>Categories will appear here when available.</span></div>
          )}
        </section>

        <section className="discovery-section discovery-featured-section desktop-only-section" id="discover-products">
          <div className="section-head">
            <div>
              <span className="eyebrow">Curated for you</span>
              <h2>Discover Products</h2>
              <p>Trending picks, fresh arrivals and handpicked favourites from across AfriCart - all in one place.</p>
            </div>
            <button type="button" className="section-link" onClick={scrollToCatalogue}>
              View all products <ArrowRight size={14} />
            </button>
          </div>
          {discoveryLoading ? (
            <div className="discovery-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <div key={i} className="discovery-skeleton" />)}
            </div>
          ) : discoveryError ? (
            <div className="discovery-empty">
              <PackageX size={18} />
              <span>{discoveryError}</span>
              <button type="button" className="text-btn" onClick={() => setDiscoveryRetryKey((k) => k + 1)}>
                Try again
              </button>
            </div>
          ) : discoveredProducts.length > 0 ? (
            <div className="discovery-grid">
              {discoveredProducts.map(({ product, discoveryLabel }) => (
                <ProductCard key={product.id} product={product} discoveryLabel={discoveryLabel} />
              ))}
            </div>
          ) : (
            <div className="discovery-empty"><Sparkles size={18} /><span>Discover products will appear here once trending, new and featured items are available.</span></div>
          )}
        </section>

        <section className="deals-promo-banner desktop-only-section">
          <div className="deals-promo-copy">
            <span className="eyebrow">Deals & offers</span>
            <h2>Discover more. Spend less.</h2>
            <p>Explore exclusive offers, discounted products and limited-time deals from vendors across AfriCart.</p>
            <Link href="/deals" className="hero-btn primary">Explore Deals <BadgePercent size={15} /></Link>
          </div>
          <Link href="/deals" className="deals-promo-media" aria-label="Explore deals">
            <img
              src={
                discovery.featured[0]
                  ? extractCoverImage(discovery.featured[0].images, discovery.featured[0].name, discovery.featured[0].category) ||
                    MISSING_IMAGE_PLACEHOLDER
                  : MISSING_IMAGE_PLACEHOLDER
              }
              alt="Explore deals"
              loading="lazy"
              onError={(e) => {
                if (e.currentTarget.src !== MISSING_IMAGE_PLACEHOLDER) {
                  e.currentTarget.src = MISSING_IMAGE_PLACEHOLDER;
                }
              }}
            />
          </Link>
        </section>

        {renderDiscoverySection("best-sellers", "Best sellers", "Loved by shoppers", "Products with the strongest sales performance on AfriCart.", discovery.bestSellers, "/products?sortBy=best_sellers#catalogue", <Star size={18} />, "Best sellers will appear here once sales data is available.")}

        <div className="catalogue-region">
        <section className="catalogue-intro desktop-only-section" id="catalogue">
          <div className="section-head">
            <div>
              <span className="eyebrow">Explore all products</span>
              <h2>Browse the full marketplace</h2>
              <p>Search, filter and sort products from vendors across AfriCart.</p>
            </div>
            <div className="result-note"><span>{resultCount}</span> products to explore</div>
          </div>
        </section>

        <section className="catalog" id="products">
          <aside className="sidebar ac-sticky-filter-sidebar" aria-label="Product filters">
            <div className="filter-head">
              <b>Filter products</b>
              <button type="button" className="text-btn" onClick={handleClearAll}>
                Clear all
              </button>
            </div>

            <div className="filter-group">
              <div className="filter-title">Categories <span>−</span></div>
              <div className="filter-options">
                {categories.map((cat) => {
                  const catSlug = cat.slug || cat.id || cat.name.toLowerCase();
                  return (
                    <label className="check" key={cat.id || catSlug}>
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(catSlug)}
                        onChange={() => handleCategoryToggle(catSlug)}
                      />
                      {cat.name}
                      <span className="count">{cat.productCount || 0}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="filter-group">
              <div className="filter-title">Price range <span>−</span></div>
              <div className="price-inputs">
                <input
                  id="minPrice"
                  type="number"
                  min="0"
                  placeholder="Min GH₵"
                  value={minInput}
                  onChange={(e) => setMinInput(e.target.value)}
                />
                <span>—</span>
                <input
                  id="maxPrice"
                  type="number"
                  min="0"
                  placeholder="Max GH₵"
                  value={maxInput}
                  onChange={(e) => setMaxInput(e.target.value)}
                />
              </div>
              <button type="button" className="apply" onClick={handleApplyPrice}>
                Apply price
              </button>
            </div>

            <div className="filter-group">
              <div className="filter-title">Customer rating <span>−</span></div>
              <div className="filter-options">
                {[4, 3].map((r) => (
                  <label className="check" key={r}>
                    <input
                      type="checkbox"
                      checked={selectedRating === r}
                      onChange={() => handleRatingSelect(selectedRating === r ? undefined : r)}
                    />
                    {"★".repeat(r)}{"☆".repeat(5 - r)} &amp; up
                  </label>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <div className="filter-title">Availability <span>−</span></div>
              <div className="filter-options">
                <label className="check">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                  />
                  In stock only
                </label>
              </div>
            </div>
          </aside>

          <div className="listing">
            <div className="toolbar">
              <button
                type="button"
                className="chip mobile-filter-btn"
                onClick={() => setMobileFilterOpen(true)}
              >
                Filters{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}
              </button>
              <label className="sort">
                Sort by{" "}
                <select value={sortBy} onChange={(e) => handleSortChange(e.target.value)}>
                  <option value="newest">Recommended</option>
                  <option value="best_sellers">Best sellers</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                  <option value="rating">Top rated</option>
                </select>
              </label>
            </div>

            {isLoading ? (
              <div className="product-grid">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div className="product" key={i}>
                    <div className="photo" />
                    <div className="product-info">
                      <span className="store-name">&nbsp;</span>
                      <h3>&nbsp;</h3>
                      <div className="rating">&nbsp;</div>
                      <div className="price-row"><span className="price">&nbsp;</span></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="empty">
                <strong>Unable to load products</strong>
                <span>{error}</span>
                <button type="button" className="apply" onClick={() => setRetryKey((k) => k + 1)}>
                  Try again
                </button>
              </div>
            ) : visibleProducts.length > 0 ? (
              <div className="product-grid" id="productGrid">
                {visibleProducts.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="empty">
                <strong>No products found</strong>
                Try changing your search or filters.
              </div>
            )}

            {!isLoading && visibleProducts.length > 0 && totalPages > 1 && (
              <div className="pagination">
                <button type="button" disabled={currentPage <= 1} onClick={() => handlePageChange(currentPage - 1)}>
                  ←
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                  .reduce<(number | string)[]>((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) acc.push("…");
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item, idx) =>
                    typeof item === "string" ? (
                      <button type="button" key={`ellipsis-${idx}`} disabled>
                        {item}
                      </button>
                    ) : (
                      <button
                        type="button"
                        key={item}
                        className={item === currentPage ? "current" : ""}
                        onClick={() => handlePageChange(item)}
                      >
                        {item}
                      </button>
                    )
                  )}
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </section>
        </div>

        <section className="newsletter desktop-only-section">
          <div>
            <span className="eyebrow">Stay in the loop</span>
            <h2>Good finds, straight to your inbox.</h2>
            <p>Get updates on new arrivals, featured shops and marketplace highlights.</p>
          </div>
          <div className="subscribe">
            <form onSubmit={handleSubscribe} noValidate>
              <Mail className="mail-icon" size={16} strokeWidth={1.8} aria-hidden="true" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubscribeStatus("idle");
                  setSubscribeMessage("");
                }}
                placeholder="Enter your email address"
                aria-label="Email address"
              />
              <button type="submit" disabled={subscribeStatus === "loading"}>
                {subscribeStatus === "loading" ? "Subscribing..." : "Subscribe"}
                {subscribeStatus !== "loading" && <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />}
              </button>
            </form>
            {subscribeMessage && (
              <p
                role={subscribeStatus === "error" ? "alert" : "status"}
                className={subscribeStatus === "error" ? "form-status error" : "form-status"}
              >
                {subscribeMessage}
              </p>
            )}
          </div>
        </section>
      </main>

      <MobileFilterSheet
        open={mobileFilterOpen}
        onOpenChange={setMobileFilterOpen}
        categories={categories}
        selectedCategories={selectedCategories}
        onCategoryToggle={handleCategoryToggle}
        selectedRating={selectedRating}
        onRatingSelect={handleRatingSelect}
        minPrice={minPrice}
        maxPrice={maxPrice}
        onPriceChange={handlePriceChange}
        onClearAll={handleClearAll}
        resultsCount={resultCount}
      />

      <Footer />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fffefa] text-[#788078] font-medium">
          Loading AfriCart Products Marketplace...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
