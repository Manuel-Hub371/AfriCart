"use client";

import { useState, useEffect, Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Mail, ArrowRight, Sparkles, Star, BadgePercent, ShoppingCart, TrendingUp, Award, BadgePlus, Flame, Zap } from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import { MobileFilterSheet } from "@/components/products/mobile-filter-sheet";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";
import { apiFetch } from "@/lib/api/client";
import "./products.css";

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

function getClassificationBadges(product: any, discoveryLabel?: string) {
  const keys: string[] = [];
  const add = (key?: string) => {
    if (key && !keys.includes(key)) keys.push(key);
  };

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

function ProductTile({ product, discoveryLabel }: { product: any; discoveryLabel?: string }) {
  const name = product.name || "Product";
  const brand = product.brand;
  const primaryImage = extractCoverImage(product.images, name, brand) || getCategoryFallbackImage(name, brand);

  const [imgSrc, setImgSrc] = useState<string>(primaryImage);
  const [wishlisted, setWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setImgSrc(extractCoverImage(product.images, name, brand) || getCategoryFallbackImage(name, brand));
  }, [product.images, name, brand]);

  const inStock = (product.stock ?? 1) > 0;
  const rating = Number(product.rating) || 0;
  const filledStars = Math.max(0, Math.min(5, Math.round(rating)));

  const badges = getClassificationBadges(product, discoveryLabel);

  const handleWishlist = async () => {
    try {
      const res = await apiFetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });
      if (res.ok) setWishlisted(true);
    } catch (err) {
      console.error("Failed to add to wishlist:", err);
    }
  };

  const handleAddToCart = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock || adding || added) return;
    setAdding(true);
    try {
      const res = await apiFetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      if (res.ok) {
        setAdded(true);
        window.dispatchEvent(new Event("cart:updated"));
        setTimeout(() => setAdded(false), 1100);
      }
    } catch (err) {
      console.error("Failed to add to cart:", err);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="product">
      <Link href={`/product/${product.id}`} className="photo">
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
      <button
        type="button"
        onClick={handleWishlist}
        aria-label={wishlisted ? `${name} saved to wishlist` : `Add ${name} to wishlist`}
        className={wishlisted ? "heart selected" : "heart"}
      >
        {wishlisted ? "♥" : "♡"}
      </button>
      <div className="product-info">
        <span className="store-name">{product.store?.name || "Verified Store"}</span>
        <h3>
          <Link href={`/product/${product.id}`}>{name}</Link>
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
        </div>
      </div>
    </article>
  );
}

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
  const [isLoading, setIsLoading] = useState(true);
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
    async function loadData() {
      try {
        setIsLoading(true);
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

        if (prodRes.ok) {
          setProductsData(await prodRes.json());
        }
        if (catRes.ok) {
          setCategories(await catRes.json());
        }
      } catch (err) {
        console.error("Failed to load products marketplace data:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [query, rawCategoryParam, selectedRating, minPrice, maxPrice, sortBy, page, isFeaturedOnly]);

  useEffect(() => {
    let cancelled = false;
    async function loadDiscovery() {
      try {
        setDiscoveryLoading(true);
        const [trendingRes, newestRes, featuredRes, bestSellerRes] = await Promise.all([
          apiFetch("/api/products?sortBy=trending&limit=8"),
          apiFetch("/api/products?sortBy=newest&limit=8"),
          apiFetch("/api/products?isFeatured=true&limit=8&sortBy=newest"),
          apiFetch("/api/products?sortBy=best_sellers&limit=8"),
        ]);
        const [trendingData, newestData, featuredData, bestSellerData] = await Promise.all([
          trendingRes.ok ? trendingRes.json() : { products: [] },
          newestRes.ok ? newestRes.json() : { products: [] },
          featuredRes.ok ? featuredRes.json() : { products: [] },
          bestSellerRes.ok ? bestSellerRes.json() : { products: [] },
        ]);
        if (cancelled) return;
        setDiscovery({
          trending: trendingData.products || [],
          newArrivals: newestData.products || [],
          featured: featuredData.products || [],
          bestSellers: (bestSellerData.products || []).filter((p: any) => Number(p.soldCount || p.unitsSold || 0) > 0 || p.isBestSeller),
        });
      } catch (err) {
        console.error("Failed to load product discovery sections:", err);
        if (!cancelled) setDiscovery({ trending: [], newArrivals: [], featured: [], bestSellers: [] });
      } finally {
        if (!cancelled) setDiscoveryLoading(false);
      }
    }
    loadDiscovery();
    return () => {
      cancelled = true;
    };
  }, []);

  const categoryNamesMap = useMemo(() => {
    const map: Record<string, string> = {
      "electronics-gadget": "Electronics & Gadgets",
      "home-living": "Home & Living",
      "fashion-appeal": "Fashion & Apparel",
      "beauty-personal-care": "Beauty & Personal Care",
      "food-gorrices": "Food & Groceries",
      "pharmacy-health": "Pharmacy & Health",
      "automotive-automobile": "Automotive & Automobile",
      "sorts-fitness": "Sports & Fitness",
      "books-stationery": "Books & Stationery",
    };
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
    ? allProducts.filter((p: any) => (p.stock ?? 1) > 0)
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
      ) : items.length > 0 ? (
        <div className="discovery-grid">
          {items.slice(0, 4).map((product: any) => <ProductTile key={product.id} product={product} />)}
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
              <div><strong>Trusted</strong><span>Independent vendors</span></div>
            </div>
          </div>
          <div className="products-hero-media" aria-hidden="true">
            <div className="hero-collage">
              <img className="hero-main" src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&auto=format&fit=crop&q=80" alt="" />
              <img className="hero-side hero-side-a" src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=80" alt="" />
              <img className="hero-side hero-side-b" src="https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&auto=format&fit=crop&q=80" alt="" />
            </div>
          </div>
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
          <div className="category-cards">
            {(categoryCards.length > 0 ? categoryCards : [
              { id: "fashion", name: "Fashion & Apparel", slug: "fashion-appeal", image: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&auto=format&fit=crop&q=80", count: 0 },
              { id: "electronics", name: "Electronics & Gadgets", slug: "electronics-gadget", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80", count: 0 },
              { id: "home", name: "Home & Living", slug: "home-living", image: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=600&auto=format&fit=crop&q=80", count: 0 },
              { id: "beauty", name: "Beauty & Personal Care", slug: "beauty-personal-care", image: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=600&auto=format&fit=crop&q=80", count: 0 },
            ]).map((cat: any) => (
              <button
                key={cat.id}
                type="button"
                className="category-card"
                onClick={() => { handlePillCategorySelect(cat.slug); document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
              >
                <img src={cat.image} alt={cat.name} loading="lazy" />
                <span className="category-card-overlay">
                  <strong>{cat.name}</strong>
                  <small>{cat.count > 0 ? `${cat.count} products` : "Explore"}</small>
                </span>
              </button>
            ))}
          </div>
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
          ) : discoveredProducts.length > 0 ? (
            <div className="discovery-grid">
              {discoveredProducts.map(({ product, discoveryLabel }) => (
                <ProductTile key={product.id} product={product} discoveryLabel={discoveryLabel} />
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
            <img src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1000&auto=format&fit=crop&q=80" alt="Shopping deals" loading="lazy" />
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
            ) : visibleProducts.length > 0 ? (
              <div className="product-grid" id="productGrid">
                {visibleProducts.map((product: any) => (
                  <ProductTile key={product.id} product={product} />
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
