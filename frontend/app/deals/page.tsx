"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgePercent,
  Clock,
  Heart,
  Loader2,
  Mail,
  PackageX,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Tag,
  Truck,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import { apiFetch } from "@/lib/api/client";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";
import "./deals.css";

interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
}

const PAGE_LIMIT = 9;

const FALLBACK_CATEGORIES = ["Fashion", "Electronics", "Shoes", "Bags", "Home & Living"];

const TEMPLATE_CATEGORY_CARDS = [
  {
    name: "Fashion",
    image: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Electronics",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Shoes",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Bags",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Home & Living",
    image: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=600&auto=format&fit=crop&q=80",
  },
];

const TEMPLATE_DEALS = [
  {
    id: "template-deal-1",
    name: "Linen Blend Summer Shirt",
    category: "Fashion",
    price: 89,
    originalPrice: 149,
    discountPercent: 40,
    images: [TEMPLATE_CATEGORY_CARDS[0].image],
    isTemplate: true,
  },
  {
    id: "template-deal-2",
    name: "Wireless Studio Headphones",
    category: "Electronics",
    price: 219,
    originalPrice: 349,
    discountPercent: 37,
    images: [TEMPLATE_CATEGORY_CARDS[1].image],
    isTemplate: true,
  },
  {
    id: "template-deal-3",
    name: "Everyday Leather Sneakers",
    category: "Shoes",
    price: 165,
    originalPrice: 260,
    discountPercent: 37,
    images: [TEMPLATE_CATEGORY_CARDS[2].image],
    isTemplate: true,
  },
  {
    id: "template-deal-4",
    name: "Woven Weekender Tote",
    category: "Bags",
    price: 74,
    originalPrice: 120,
    discountPercent: 38,
    images: [TEMPLATE_CATEGORY_CARDS[3].image],
    isTemplate: true,
  },
];

const DISCOUNT_TIERS = [
  { label: "10% off or more", value: "10" },
  { label: "20% off or more", value: "20" },
  { label: "30% off or more", value: "30" },
  { label: "50% off or more", value: "50" },
];

function formatPrice(value: number): string {
  return `GH₵${Number(value || 0).toFixed(2)}`;
}

function getDealImage(product: any): string {
  return extractCoverImage(product.images, product.name, product.category) || getCategoryFallbackImage(product.name, product.category);
}

function DealTile({ product }: { product: any }) {
  const name = product.name || "Deal";
  const category = product.category || "Marketplace";
  const isTemplate = Boolean(product.isTemplate);
  const discountPercent = Number(product.discountPercent) || 0;
  const inStock = (product.stock ?? 1) > 0;
  const [imgSrc, setImgSrc] = useState<string>(getDealImage(product));
  const [wishlisted, setWishlisted] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setImgSrc(getDealImage(product));
  }, [product]);

  const handleWishlist = async () => {
    if (isTemplate) return;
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

  const handleAddToCart = async () => {
    if (isTemplate || !inStock || added) return;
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
    }
  };

  const productHref = isTemplate ? "/products" : `/product/${product.id}`;

  return (
    <article className="deal-card">
      <div className="deal-media-wrap">
        <Link href={productHref} className="deal-media">
          <img
            src={imgSrc}
            alt={name}
            loading="lazy"
            onError={() => setImgSrc(getCategoryFallbackImage(name, category))}
          />
          <span className="deal-tag">
            {product.campaignBadge || (discountPercent > 0 ? `Flash Deal -${discountPercent}%` : "Flash Deal")}
          </span>
        </Link>
        {!isTemplate && (
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={wishlisted ? `${name} saved to wishlist` : `Add ${name} to wishlist`}
            className={wishlisted ? "deal-heart saved" : "deal-heart"}
          >
            <Heart size={14} fill={wishlisted ? "currentColor" : "none"} />
          </button>
        )}
      </div>
      <div className="deal-body">
        <span className="deal-category">{category}</span>
        <Link href={productHref}>
          <h3>{name}</h3>
        </Link>
        <div className="deal-prices">
          <strong>{formatPrice(product.price)}</strong>
          {product.originalPrice > product.price && <del>{formatPrice(product.originalPrice)}</del>}
          {discountPercent > 0 && <span>-{discountPercent}%</span>}
        </div>
        {isTemplate ? (
          <Link href="/products" className="deal-add">
            Explore Deals <ArrowRight size={13} />
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!inStock || added}
            className={added ? "deal-add added" : "deal-add"}
          >
            <ShoppingBag size={13} />
            {!inStock ? "Out of Stock" : added ? "Added to Cart" : "Add to Cart"}
          </button>
        )}
      </div>
    </article>
  );
}

export default function DealsPage() {
  const [categories, setCategories] = useState<string[]>(FALLBACK_CATEGORIES);
  const [flashDeals, setFlashDeals] = useState<any[]>(TEMPLATE_DEALS);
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

  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ hours: 6, minutes: 42, seconds: 18 });
  const fallbackDeadlineRef = useRef<number | null>(null);

  const [email, setEmail] = useState("");
  const [subscribeStatus, setSubscribeStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [subscribeMessage, setSubscribeMessage] = useState("");

  useEffect(() => {
    document.title = "Deals & Offers | AfriCart";

    async function loadCategories() {
      try {
        const res = await apiFetch("/api/categories");
        if (res.ok) {
          const data = await res.json();
          const cats = (data.categories || data || []).map((c: any) => (typeof c === "string" ? c : c.name));
          if (Array.isArray(cats) && cats.length > 0) setCategories(cats);
        }
      } catch {
        setCategories(FALLBACK_CATEGORIES);
      }
    }

    async function loadFlashDeals() {
      try {
        const res = await apiFetch("/api/deals?limit=4&sortBy=discount_desc");
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.products) && data.products.length > 0) {
          setFlashDeals(data.products);
        }
        if (data.featuredCampaign) setFeaturedCampaign(data.featuredCampaign);
      } catch (err) {
        console.error("Flash deals load error:", err);
      }
    }

    loadCategories();
    loadFlashDeals();
  }, []);

  const campaignEndDate = featuredCampaign?.endDate;

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      if (fallbackDeadlineRef.current === null) {
        fallbackDeadlineRef.current = now + (6 * 3600 + 42 * 60 + 18) * 1000;
      }
      const campaignEnd = campaignEndDate ? new Date(campaignEndDate).getTime() : 0;
      const target = campaignEnd > now ? campaignEnd : fallbackDeadlineRef.current;
      const diff = Math.max(0, target - now);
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
          <div className="hero-art">
            <div className="hero-frame">
              {heroDeals.map((deal) => (
                <Link
                  key={deal.id}
                  href={deal.isTemplate ? "/products" : `/product/${deal.id}`}
                >
                  <img src={getDealImage(deal)} alt={deal.name} loading="lazy" />
                  <span className="hero-badge">
                    {deal.discountPercent ? `-${deal.discountPercent}%` : "Flash Deal"}
                  </span>
                </Link>
              ))}
            </div>
          </div>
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
          </div>
          <div className="deal-grid">
            {flashDeals.slice(0, 4).map((deal) => (
              <DealTile key={deal.id} product={deal} />
            ))}
          </div>
        </section>

        <section className="promos">
          <div className="promo warm">
            <div className="promo-copy">
              <span className="eyebrow">Fashion Sale</span>
              <h3>Refresh your wardrobe</h3>
              <p>Seasonal staples and standout pieces at prices worth acting on.</p>
              <Link href="/products?category=Fashion" className="promo-link">
                Shop fashion offers <ArrowRight size={14} />
              </Link>
            </div>
            <div className="promo-art">
              <img
                src={TEMPLATE_CATEGORY_CARDS[0].image}
                alt="Fashion offers"
                loading="lazy"
              />
            </div>
          </div>
          <div className="promo cool">
            <div className="promo-copy">
              <span className="eyebrow">Tech Deals</span>
              <h3>Upgrade for less</h3>
              <p>Everyday electronics and gadgets with limited-time markdowns.</p>
              <Link href="/products?category=Electronics" className="promo-link">
                Shop tech offers <ArrowRight size={14} />
              </Link>
            </div>
            <div className="promo-art">
              <img
                src={TEMPLATE_CATEGORY_CARDS[1].image}
                alt="Electronics offers"
                loading="lazy"
              />
            </div>
          </div>
        </section>

        <section>
          <div className="section-head">
            <div>
              <span className="eyebrow">Browse by interest</span>
              <h2>Deals by category</h2>
            </div>
          </div>
          <div className="categories-grid">
            {TEMPLATE_CATEGORY_CARDS.map((cat) => (
              <button
                type="button"
                key={cat.name}
                onClick={() => handleCategoryPick(cat.name)}
                className="category-card"
              >
                <div className="category-photo">
                  <img src={cat.image} alt={cat.name} loading="lazy" />
                </div>
                <div className="category-info">
                  <strong>{cat.name}</strong>
                  <span>Shop deals →</span>
                </div>
              </button>
            ))}
          </div>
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
                {categories.slice(0, 10).map((category) => (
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
                      <DealTile key={deal.id} product={deal} />
                    ))}
                  </div>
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
