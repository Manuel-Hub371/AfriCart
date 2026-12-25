"use client";

import { useState, useEffect, Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Mail, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import { MobileFilterSheet } from "@/components/products/mobile-filter-sheet";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";
import { apiFetch } from "@/lib/api/client";
import "./products.css";

function ProductTile({ product }: { product: any }) {
  const name = product.name || "Product";
  const brand = product.brand;
  const primaryImage = extractCoverImage(product.images, name, brand) || getCategoryFallbackImage(name, brand);

  const [imgSrc, setImgSrc] = useState<string>(primaryImage);
  const [wishlisted, setWishlisted] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setImgSrc(extractCoverImage(product.images, name, brand) || getCategoryFallbackImage(name, brand));
  }, [product.images, name, brand]);

  const inStock = (product.stock ?? 1) > 0;
  const rating = Number(product.rating) || 0;
  const filledStars = Math.max(0, Math.min(5, Math.round(rating)));

  let tag: { text: string; gold?: boolean } | null = null;
  if (product.campaignBadge) {
    tag = { text: product.campaignBadge, gold: true };
  } else if (product.isBestSeller) {
    tag = { text: "Bestseller", gold: true };
  } else if (product.isFeatured) {
    tag = { text: "Featured" };
  } else if (product.isDiscounted && product.discountPercent > 0) {
    tag = { text: `-${product.discountPercent}%`, gold: true };
  }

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

  const handleAddToCart = async () => {
    if (!inStock || added) return;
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
        {tag && <span className={tag.gold ? "tag gold" : "tag"}>{tag.text}</span>}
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
          <span className="price">GH₵ {Number(product.price).toFixed(2)}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="old-price">GH₵ {Number(product.originalPrice).toFixed(2)}</span>
          )}
        </div>
        <div className="meta">
          {[product.category, !inStock ? "Currently unavailable" : null].filter(Boolean).join(" · ")}
        </div>
        <button
          type="button"
          className="quick-add"
          disabled={!inStock}
          onClick={handleAddToCart}
        >
          {!inStock ? "Out of stock" : added ? "Added ✓" : "＋ Add to cart"}
        </button>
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

  const [minInput, setMinInput] = useState(minPrice !== undefined ? String(minPrice) : "");
  const [maxInput, setMaxInput] = useState(maxPrice !== undefined ? String(maxPrice) : "");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [productsData, setProductsData] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribeStatus, setSubscribeStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [subscribeMessage, setSubscribeMessage] = useState("");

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
  }, [query, rawCategoryParam, selectedRating, minPrice, maxPrice, sortBy, page]);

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

  const updateQueryParams = (updates: Record<string, string | null>) => {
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

  const handleCategoryToggle = (catSlug: string) => {
    const nextCategories = selectedCategories.includes(catSlug)
      ? selectedCategories.filter((c) => c !== catSlug)
      : [...selectedCategories, catSlug];
    updateQueryParams({ category: nextCategories.length > 0 ? nextCategories.join(",") : null });
  };

  const handlePillCategorySelect = (catSlug: string) => {
    updateQueryParams({ category: catSlug || null });
  };

  const handleRatingSelect = (r?: number) => {
    updateQueryParams({ rating: r !== undefined ? r.toString() : null });
  };

  const handlePriceChange = (min?: number, max?: number) => {
    updateQueryParams({
      minPrice: min !== undefined ? min.toString() : null,
      maxPrice: max !== undefined ? max.toString() : null,
    });
  };

  const handleApplyPrice = () => {
    const min = minInput.trim() !== "" ? parseFloat(minInput) : undefined;
    const max = maxInput.trim() !== "" ? parseFloat(maxInput) : undefined;
    handlePriceChange(Number.isNaN(min) ? undefined : min, Number.isNaN(max) ? undefined : max);
  };

  const handleSortChange = (newSort: string) => {
    updateQueryParams({ sortBy: newSort });
  };

  const handlePageChange = (newPage: number) => {
    updateQueryParams({ page: newPage.toString() });
  };

  const handleClearAll = () => {
    setMinInput("");
    setMaxInput("");
    setInStockOnly(false);
    router.push("/products");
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

  const quickCategories = categories.slice(0, 6);
  const activeFiltersCount =
    (query ? 1 : 0) +
    selectedCategories.length +
    (selectedRating ? 1 : 0) +
    (minPrice !== undefined || maxPrice !== undefined ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const lastCategory = selectedCategories.length === 1
    ? categoryNamesMap[selectedCategories[0]] || selectedCategories[0]
    : "Products";

  return (
    <div className="ac-products-page min-h-screen flex flex-col">
      <Navbar />

      <main className="container flex-1">
        <div className="breadcrumb">
          <Link href="/">Home</Link>
          {"  ›  "}
          <Link href="/products">Marketplace</Link>
          {"  ›  "}
          <strong>{lastCategory}</strong>
        </div>

        <section className="page-intro">
          <div>
            <span className="eyebrow">The AfriCart marketplace</span>
            <h1>Find your next favourite.</h1>
            <p>
              Explore products from independent sellers, discover new brands and shop everything you need in one place.
            </p>
          </div>
          <div className="result-note">
            <span>{resultCount}</span> products to explore
          </div>
        </section>

        <section className="catalog" id="products">
          <aside className="sidebar" aria-label="Product filters">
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
              <div className="chips">
                <button
                  type="button"
                  className={selectedCategories.length === 0 ? "chip active" : "chip"}
                  onClick={() => handlePillCategorySelect("")}
                >
                  All products
                </button>
                {quickCategories.map((cat) => {
                  const catSlug = cat.slug || cat.id || cat.name.toLowerCase();
                  const isActive = selectedCategories.length === 1 && selectedCategories[0] === catSlug;
                  return (
                    <button
                      type="button"
                      key={cat.id || catSlug}
                      className={isActive ? "chip active" : "chip"}
                      onClick={() => handlePillCategorySelect(catSlug)}
                    >
                      {cat.name}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="chip mobile-filter-btn"
                  onClick={() => setMobileFilterOpen(true)}
                >
                  Filters{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}
                </button>
              </div>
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

        <section className="newsletter">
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
