"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgePercent,
  Clock,
  Loader2,
  Mail,
  PackageX,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
  Truck,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import { ProductCard } from "@/components/products/product-card";
import { apiFetch } from "@/lib/api/client";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";
import "./deals.css";

interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
}

const PAGE_LIMIT = 9;


interface DealCategoryOption {
  name: string;
  image?: string | null;
}

const DISCOUNT_TIERS = [
  { label: "10% off or more", value: "10" },
  { label: "20% off or more", value: "20" },
  { label: "30% off or more", value: "30" },
  { label: "50% off or more", value: "50" },
];

function getDealImage(product: any): string {
  return extractCoverImage(product.images, product.name, product.category) || getCategoryFallbackImage(product.name, product.category);
}

export default function DealsPage() {
  const [categoryOptions, setCategoryOptions] = useState<DealCategoryOption[]>([]);
  const [flashDeals, setFlashDeals] = useState<any[]>([]);
  const [flashLoading, setFlashLoading] = useState(true);
  const [flashError, setFlashError] = useState<string | null>(null);
  const [featuredCampaign, setFeaturedCampaign] = useState<any | null>(null);

  const [catalogue, setCatalogue] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [retryKey, setRetryKey] = useState(0);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [minDiscount, setMinDiscount] = useState("");
  const [sortBy, setSortBy] = useState("discount_desc");
  const [showFilters, setShowFilters] = useState(false);

  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [subscribeStatus, setSubscribeStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [subscribeMessage, setSubscribeMessage] = useState("");

  useEffect(() => {
    document.title = "Deals & Offers | AfriCart";

    async function loadCategories() {
      try {
        const res = await apiFetch("/api/categories");
        if (!res.ok) {
          setCategoryOptions([]);
          return;
        }
        const data = await res.json();
        const raw = Array.isArray(data) ? data : data?.categories || [];
        const cats: DealCategoryOption[] = raw
          .map((c: any) =>
            typeof c === "string"
              ? { name: c, image: null }
              : { name: c?.name, image: c?.image || null }
          )
          .filter((c: DealCategoryOption) => Boolean(c.name));
        setCategoryOptions(cats);
      } catch (err) {
        console.error("Categories load error:", err);
        setCategoryOptions([]);
      }
    }

    async function loadFlashDeals() {
      try {
        setFlashLoading(true);
        setFlashError(null);
        const res = await apiFetch("/api/deals?limit=4&sortBy=discount_desc");
        if (!res.ok) throw new Error("Unable to load flash deals");
        const data = await res.json();
        setFlashDeals(Array.isArray(data.products) ? data.products : []);
        if (data.featuredCampaign) setFeaturedCampaign(data.featuredCampaign);
      } catch (err) {
        console.error("Flash deals load error:", err);
        setFlashDeals([]);
        setFlashError("Unable to load flash deals right now.");
      } finally {
        setFlashLoading(false);
      }
    }

    loadCategories();
    loadFlashDeals();
  }, []);

  const campaignEndDate = featuredCampaign?.endDate;
  const categoryNames = useMemo(() => categoryOptions.map((c) => c.name), [categoryOptions]);

  useEffect(() => {
    const campaignEnd = campaignEndDate ? new Date(campaignEndDate).getTime() : NaN;
    if (!Number.isFinite(campaignEnd) || campaignEnd <= Date.now()) {
      setTimeLeft(null);
      return;
    }
    const tick = () => {
      const diff = Math.max(0, campaignEnd - Date.now());
      setTimeLeft({
        hours: Math.floor(diff / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [campaignEndDate]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set("limit", String(PAGE_LIMIT));
    params.set("page", "1");
    params.set("sortBy", sortBy);
    if (searchQuery.trim()) params.set("query", searchQuery.trim());
    if (selectedCategory) params.set("category", selectedCategory);
    if (minDiscount) params.set("minDiscount", minDiscount);
    return params.toString();
  }, [searchQuery, selectedCategory, minDiscount, sortBy]);

  useEffect(() => {
    let active = true;
    setCatalogueLoading(true);
    setError(null);

    apiFetch(`/api/deals?${queryString}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load marketplace deals");
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setCatalogue(data.products || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setPage(1);
        if (data.featuredCampaign) {
          setFeaturedCampaign((current: any) => current || data.featuredCampaign);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to fetch deals right now");
      })
      .finally(() => {
        if (active) setCatalogueLoading(false);
      });

    return () => {
      active = false;
    };
  }, [queryString, retryKey]);

  const handleLoadMore = async () => {
    if (loadingMore || page >= totalPages) return;
    setLoadingMore(true);
    setLoadMoreError(null);
    try {
      const params = new URLSearchParams(queryString);
      params.set("page", String(page + 1));
      const res = await apiFetch(`/api/deals?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load more deals");
      const data = await res.json();
      setCatalogue((prev) => [...prev, ...(data.products || [])]);
      setPage((p) => p + 1);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error("Load more deals error:", err);
      setLoadMoreError("Unable to load more deals. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
    setMinDiscount("");
    setSortBy("discount_desc");
  };

  const handleCategoryPick = (category: string) => {
    setSelectedCategory((current) => (current === category ? "" : category));
    document.getElementById("all-deals")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubscribe = async (e: React.FormEvent) => {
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
        body: JSON.stringify({ email: clean, source: "deals-newsletter" }),
      });
      if (res.ok) {
        setSubscribeStatus("success");
        setSubscribeMessage("You're subscribed! Watch your inbox for upcoming deals.");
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

  const pad = (n: number) => String(n).padStart(2, "0");
  const heroDeals = flashDeals.slice(0, 4);
  const hasFilters = Boolean(searchQuery || selectedCategory || minDiscount || sortBy !== "discount_desc");

  return (
    <div className="ac-deals-page">
      <Navbar />

      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link> / <strong>Deals &amp; Offers</strong>
        </nav>

        <section className="hero" id="deals-hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <Tag size={13} /> The AfriCart Sale Edit
            </span>
            <h1>
              Good finds.
              <br />
              <span>Better prices.</span>
            </h1>
            <p>
              Explore handpicked discounts, flash promotions and limited-time offers from trusted sellers across the marketplace.
            </p>
            <div className="hero-actions">
              <a href="#all-deals" className="btn-primary">
                Explore Deals <ArrowUpRight size={15} />
              </a>
              <a href="#flash-sales" className="btn-outline">
                <Zap size={14} /> Flash Sales
              </a>
            </div>
          </div>
          {heroDeals.length > 0 && (
            <div className="hero-art">
              <div className="hero-frame">
                {heroDeals.map((deal) => (
                  <Link key={deal.id} href={`/product/${deal.id}`}>
                    <img
                      src={getDealImage(deal)}
                      alt={deal.name}
                      loading="lazy"
                      onError={(e) => {
                        if (e.currentTarget.src !== getCategoryFallbackImage()) {
                          e.currentTarget.src = getCategoryFallbackImage();
                        }
                      }}
                    />
                    <span className="hero-badge">
                      {deal.discountPercent ? `-${deal.discountPercent}%` : "Deal"}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="benefits" aria-label="Deals benefits">
          <div className="benefit">
            <div className="benefit-icon"><BadgePercent size={18} /></div>
            <div>
              <h3>Exclusive Discounts</h3>
              <p>Verified promotional prices direct from AfriCart sellers.</p>
            </div>
          </div>
          <div className="benefit">
            <div className="benefit-icon"><Clock size={18} /></div>
            <div>
              <h3>Limited-Time Offers</h3>
              <p>Flash campaigns that refresh with fresh markdowns.</p>
            </div>
          </div>
          <div className="benefit">
            <div className="benefit-icon"><ShieldCheck size={18} /></div>
            <div>
              <h3>Trusted Sellers</h3>
              <p>Shop campaigns from vetted marketplace storefronts.</p>
            </div>
          </div>
          <div className="benefit">
            <div className="benefit-icon"><Truck size={18} /></div>
            <div>
              <h3>Secure Checkout</h3>
              <p>Safe payments and reliable delivery on every order.</p>
            </div>
          </div>
        </section>

        <section className="flash-section" id="flash-sales">
          <div className="section-head">
            <div>
              <span className="eyebrow">
                <Zap size={13} /> Ending soon
              </span>
              <h2>Flash Sales</h2>
              <p>Special offers available for a limited time.</p>
            </div>
            {timeLeft && (
              <div className="countdown">
                <span className="countdown-label">
                  <Clock size={13} /> Ends in
                </span>
                <div className="countdown-boxes">
                  <div className="countdown-box"><strong>{pad(timeLeft.hours)}</strong><span>HRS</span></div>
                  <div className="countdown-box"><strong>{pad(timeLeft.minutes)}</strong><span>MIN</span></div>
                  <div className="countdown-box"><strong>{pad(timeLeft.seconds)}</strong><span>SEC</span></div>
                </div>
              </div>
            )}
          </div>
          {flashLoading ? (
            <div className="deal-grid">
              {[1, 2, 3, 4].map((i) => (
                <div className="skeleton-card" key={i}>
                  <div className="skeleton-photo" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line short" />
                </div>
              ))}
            </div>
          ) : flashError ? (
            <div className="empty-state">
              <PackageX size={32} />
              <h3>Unable to Load Flash Deals</h3>
              <p>{flashError}</p>
            </div>
          ) : flashDeals.length > 0 ? (
            <div className="deal-grid">
              {flashDeals.slice(0, 4).map((deal) => (
                <ProductCard key={deal.id} product={deal} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <PackageX size={32} />
              <h3>No active flash deals</h3>
              <p>New limited-time offers will appear here when sellers launch them.</p>
            </div>
          )}
        </section>

        <section>
          <div className="section-head">
            <div>
              <span className="eyebrow">Browse by interest</span>
              <h2>Deals by category</h2>
            </div>
          </div>
          {categoryOptions.length > 0 && (
            <div className="categories-grid">
              {categoryOptions.slice(0, 5).map((cat) => (
                <button
                  type="button"
                  key={cat.name}
                  onClick={() => handleCategoryPick(cat.name)}
                  className="category-card"
                >
                  <div className="category-photo">
                    <img
                      src={cat.image || getCategoryFallbackImage(cat.name, cat.name)}
                      alt={cat.name}
                      loading="lazy"
                      onError={(e) => {
                        const placeholder = getCategoryFallbackImage(cat.name, cat.name);
                        if (e.currentTarget.src !== placeholder) e.currentTarget.src = placeholder;
                      }}
                    />
                  </div>
                  <div className="category-info">
                    <strong>{cat.name}</strong>
                    <span>Shop deals →</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="catalogue-section" id="all-deals">
          <div className="section-head">
            <div>
              <span className="eyebrow">The complete collection</span>
              <h2>All deals &amp; offers</h2>
              <p>Filter active promotions and find the right price for you.</p>
            </div>
          </div>

          <div className="catalogue-layout">
            <aside className={showFilters ? "filters open" : "filters"}>
              <div className="filters-title">
                <span>Filters</span>
                {hasFilters && (
                  <button type="button" className="filter-clear" onClick={handleResetFilters}>
                    Clear all
                  </button>
                )}
              </div>
              <div className="filter-group">
                <h4>Categories</h4>
                <label className="filter-option">
                  <input
                    type="radio"
                    name="deal-category"
                    checked={!selectedCategory}
                    onChange={() => setSelectedCategory("")}
                  />
                  All categories
                </label>
                {categoryNames.slice(0, 10).map((category) => (
                  <label className="filter-option" key={category}>
                    <input
                      type="radio"
                      name="deal-category"
                      checked={selectedCategory === category}
                      onChange={() => setSelectedCategory(category)}
                    />
                    {category}
                  </label>
                ))}
              </div>
              <div className="filter-group">
                <h4>Discount</h4>
                <label className="filter-option">
                  <input
                    type="radio"
                    name="deal-discount"
                    checked={!minDiscount}
                    onChange={() => setMinDiscount("")}
                  />
                  Any discount
                </label>
                {DISCOUNT_TIERS.map((tier) => (
                  <label className="filter-option" key={tier.value}>
                    <input
                      type="radio"
                      name="deal-discount"
                      checked={minDiscount === tier.value}
                      onChange={() => setMinDiscount(tier.value)}
                    />
                    {tier.label}
                  </label>
                ))}
              </div>
            </aside>

            <div>
              <div className="catalogue-top">
                <div className="catalogue-count">
                  Showing <strong>{catalogue.length}</strong> of <strong>{total}</strong> deals
                </div>
                <div className="catalogue-controls">
                  <button
                    type="button"
                    className="filter-toggle"
                    onClick={() => setShowFilters((v) => !v)}
                  >
                    <SlidersHorizontal size={14} /> Filters
                  </button>
                  <div className="search-box">
                    <Search size={14} />
                    <input
                      type="text"
                      placeholder="Search deals..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort deals">
                    <option value="newest">Featured</option>
                    <option value="discount_desc">Biggest Discount</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              {catalogueLoading ? (
                <div className="catalogue-grid">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div className="skeleton-card" key={i}>
                      <div className="skeleton-photo" />
                      <div className="skeleton-line" />
                      <div className="skeleton-line short" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="empty-state">
                  <PackageX size={32} />
                  <h3>Unable to Load Deals</h3>
                  <p>{error}</p>
                  <button type="button" onClick={() => setRetryKey((k) => k + 1)}>
                    Retry
                  </button>
                </div>
              ) : catalogue.length > 0 ? (
                <>
                  <div className="catalogue-grid">
                    {catalogue.map((deal) => (
                      <ProductCard key={deal.id} product={deal} />
                    ))}
                  </div>
                  {loadMoreError && (
                    <p className="subscribe-message error" role="alert" style={{ textAlign: "center" }}>
                      {loadMoreError}
                    </p>
                  )}
                  {page < totalPages && (
                    <div className="load-more">
                      <button type="button" onClick={handleLoadMore} disabled={loadingMore}>
                        {loadingMore ? (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                            <Loader2 size={14} className="animate-spin" /> Loading...
                          </span>
                        ) : (
                          "Load More Deals"
                        )}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="empty-state">
                  <PackageX size={32} />
                  <h3>No deals match your filters</h3>
                  <p>Try a different search, category or discount tier to see more active offers.</p>
                  <button type="button" onClick={handleResetFilters}>
                    Clear All Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="newsletter">
          <div className="newsletter-copy">
            <span className="eyebrow">Stay in the loop</span>
            <h2>Don&apos;t miss the next great deal.</h2>
            <p>Get updates about new offers and marketplace promotions.</p>
          </div>
          <form className="newsletter-form" onSubmit={handleSubscribe} noValidate>
            <div className="subscribe">
              <Mail size={16} />
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address"
              />
              <button type="submit" disabled={subscribeStatus === "loading"}>
                {subscribeStatus === "loading" ? "Subscribing..." : "Subscribe"}
                <ArrowRight size={14} />
              </button>
            </div>
            {subscribeMessage && (
              <p className={`subscribe-message ${subscribeStatus}`}>{subscribeMessage}</p>
            )}
          </form>
        </section>
      </div>

      <Footer />
    </div>
  );
}
