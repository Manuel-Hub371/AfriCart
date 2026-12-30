"use client";

import "./wishlist.css";
import { useEffect, useState, useMemo } from "react";
import CustomerAccountShell from "@/components/profile/customer-account-shell";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import { ProductCard } from "@/components/products/product-card";

export default function WishlistPage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [productMeta, setProductMeta] = useState<Record<string, any>>({});
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [sortBy, setSortBy] = useState("recent");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [toastMessage, setToastMessage] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const showToast = (message: string) => setToastMessage(message);

  async function loadWishlist(options?: { silent?: boolean }) {
    if (!options?.silent) {
      setIsLoading(true);
      setLoadError(null);
      setItems([]);
    }
    try {
      const wishlistRes = await apiFetch("/api/wishlist");
      if (!wishlistRes.ok) {
        const d = await wishlistRes.json().catch(() => ({}));
        throw new Error(d.error || "Failed to load your wishlist");
      }
      const data = await wishlistRes.json();
      setItems(Array.isArray(data) ? data : data.items || []);
      setLoadError(null);
    } catch (err: any) {
      if (!options?.silent) {
        setItems([]);
        setLoadError(err.message || "Failed to load your wishlist");
      }
    } finally {
      if (!options?.silent) setIsLoading(false);
    }
  }

  async function loadCatalog() {
    setCatalogError(null);
    try {
      const productsRes = await apiFetch("/api/products?limit=100&sortBy=rating");
      if (!productsRes.ok) throw new Error("Failed to load recommendations");
      const data = await productsRes.json();
      const products: any[] = data.products || [];
      const map: Record<string, any> = {};
      products.forEach((product) => {
        map[product.id] = product;
      });
      setProductMeta(map);
      setRecommendations(products);
    } catch (err: any) {
      setProductMeta({});
      setRecommendations([]);
      setCatalogError(err.message || "Failed to load recommendations");
    }
  }

  useEffect(() => {
    document.title = "My Wishlist | AfriCart";
    loadWishlist();
    loadCatalog();
  }, [retryKey]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(""), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const enrichedItems = useMemo(
    () =>
      items.map((item: any) => {
        const meta = productMeta[item.product?.id] || {};
        return {
          ...item,
          product: {
            ...item.product,
            categoryName: meta.categoryName || item.product?.categoryName || "",
            originalPrice: meta.originalPrice ?? item.product?.originalPrice,
            discountPercent: meta.discountPercent ?? item.product?.discountPercent ?? 0,
            isDiscounted: meta.isDiscounted ?? item.product?.isDiscounted ?? false,
            images: meta.images || item.product?.image,
          },
        };
      }),
    [items, productMeta]
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    enrichedItems.forEach((item: any) => {
      const cat = item.product?.categoryName;
      if (cat) set.add(cat);
    });
    return Array.from(set).sort();
  }, [enrichedItems]);

  const visibleItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return enrichedItems
      .filter((item: any) => {
        const product = item.product || {};
        if (activeCategory !== "all" && product.categoryName !== activeCategory) return false;
        if (query) {
          return (
            product.name?.toLowerCase().includes(query) ||
            product.storeName?.toLowerCase().includes(query) ||
            product.categoryName?.toLowerCase().includes(query)
          );
        }
        return true;
      })
      .sort((a: any, b: any) => {
        const pa = a.product || {};
        const pb = b.product || {};
        if (sortBy === "price_low") return Number(pa.price) - Number(pb.price);
        if (sortBy === "price_high") return Number(pb.price) - Number(pa.price);
        if (sortBy === "discount") return Number(pb.discountPercent || 0) - Number(pa.discountPercent || 0);
        if (sortBy === "name") return String(pa.name).localeCompare(String(pb.name));
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [enrichedItems, activeCategory, searchQuery, sortBy]);

  const wishlistedProductIds = useMemo(
    () => new Set(items.map((item: any) => item.productId || item.product?.id)),
    [items]
  );

  const recommendedProducts = useMemo(
    () => recommendations.filter((product: any) => !wishlistedProductIds.has(product.id)).slice(0, 4),
    [recommendations, wishlistedProductIds]
  );

  const handleShareWishlist = async () => {
    const shareUrl = window.location.href;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "My AfriCart Wishlist",
          text: "Check out the products I've saved on AfriCart.",
          url: shareUrl,
        });
        return;
      } catch (err: any) {
        if (err?.name === "AbortError") return;
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast("Wishlist link copied");
        return;
      } catch {
        showToast(shareUrl);
        return;
      }
    }
    showToast(shareUrl);
  };

  return (
    <CustomerAccountShell title="My Wishlist" subtitle="Keep track of the products you love and want to buy later." breadcrumb="My Wishlist"
      headerAction={<div style={{display:"flex",gap:10,flexWrap:"wrap"}}><button type="button" className="btn-secondary" onClick={handleShareWishlist}>Share Wishlist</button><Link href="/products" className="btn-primary">Continue Shopping</Link></div>}>
        <div className="ac-wishlist-page"><div className="container">
          {isLoading ? (
            <div className="skeleton-grid">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton-card" />
              ))}
            </div>
          ) : loadError ? (
            <section className="empty-state">
              <h2>Could not load your wishlist</h2>
              <p>{loadError}</p>
              <button type="button" onClick={() => setRetryKey((k) => k + 1)} style={{ padding: "13px 22px", background: "var(--green)", color: "white", border: "none", borderRadius: "6px", fontSize: "12px", fontWeight: 700 }}>Try again</button>
            </section>
          ) : items.length === 0 ? (
            <section className="empty-state">
              <div className="empty-icon">♡</div>
              <h2>Your wishlist is empty</h2>
              <p>Start exploring AfriCart and save products you would love to buy.</p>
              <Link href="/products">Explore Products</Link>
            </section>
          ) : (
            <>
              <div className="wishlist-toolbar">
                <div className="toolbar-left">
                  <p className="wishlist-count">
                    <span>{items.length}</span> Saved Products
                  </p>
                  <select
                    className="filter-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Sort wishlist"
                  >
                    <option value="recent">Recently Added</option>
                    <option value="price_low">Price: Low to High</option>
                    <option value="price_high">Price: High to Low</option>
                    <option value="discount">Biggest Discount</option>
                    <option value="name">Name: A to Z</option>
                  </select>
                </div>
                <div className="toolbar-right">
                  <input
                    type="search"
                    className="wishlist-search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search saved products..."
                    aria-label="Search saved products"
                  />
                  <div className="view-toggle">
                    <button
                      type="button"
                      className={viewMode === "grid" ? "active" : ""}
                      onClick={() => setViewMode("grid")}
                      title="Grid view"
                    >
                      ▦
                    </button>
                    <button
                      type="button"
                      className={viewMode === "list" ? "active" : ""}
                      onClick={() => setViewMode("list")}
                      title="List view"
                    >
                      ☰
                    </button>
                  </div>
                </div>
              </div>

              {categories.length > 0 && (
                <div className="category-filters">
                  <button
                    type="button"
                    className={`category-filter${activeCategory === "all" ? " active" : ""}`}
                    onClick={() => setActiveCategory("all")}
                  >
                    All Products
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      className={`category-filter${activeCategory === category ? " active" : ""}`}
                      onClick={() => setActiveCategory(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              )}

              {visibleItems.length > 0 ? (
                <section className={`wishlist-grid${viewMode === "list" ? " list-view" : ""}`}>
                  {visibleItems.map((item: any) => (
                    <ProductCard
                      key={item.id}
                      product={item.product || {}}
                      initialWishlisted
                      onWishlistChange={(saved) => {
                        if (!saved) {
                          setItems((prev: any[]) => prev.filter((entry) => entry.id !== item.id));
                          showToast("Removed from wishlist");
                        }
                      }}
                      onAddToCartSuccess={() => showToast("Added to cart")}
                      onUnauthorized={() => router.push("/auth/login")}
                    />
                  ))}
                </section>
              ) : (
                <section className="empty-state">
                  <div className="empty-icon">♡</div>
                  <h2>No matching saved products</h2>
                  <p>Try another keyword or category to find what you&apos;re looking for.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveCategory("all");
                    }}
                    style={{
                      padding: "13px 22px",
                      background: "var(--green)",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      fontSize: "12px",
                      fontWeight: 700,
                    }}
                  >
                    Clear Filters
                  </button>
                </section>
              )}
            </>
          )}

          <section className="wishlist-benefits">
            <div className="benefit-card">
              <div className="benefit-icon">♡</div>
              <div>
                <h3>Save Your Favourites</h3>
                <p>Keep your preferred products in one convenient place.</p>
              </div>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">↓</div>
              <div>
                <h3>Watch Product Prices</h3>
                <p>Stay informed when saved products become more affordable.</p>
              </div>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">↗</div>
              <div>
                <h3>Share Your Wishlist</h3>
                <p>Share your saved products with friends and family.</p>
              </div>
            </div>
          </section>

          {catalogError && (
            <section className="empty-state">
              <p>{catalogError}</p>
              <button type="button" onClick={loadCatalog} style={{ padding: "13px 22px", background: "var(--green)", color: "white", border: "none", borderRadius: "6px", fontSize: "12px", fontWeight: 700 }}>Try again</button>
            </section>
          )}
          {recommendedProducts.length > 0 && (
            <section className="recommendations">
              <div className="section-heading">
                <h2>Recommended For You</h2>
                <Link href="/products">Explore More →</Link>
              </div>
              <div className="recommendation-grid">
                {recommendedProducts.map((product: any) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onWishlistChange={(saved) => {
                      if (saved) {
                        showToast("Added to your wishlist");
                        loadWishlist({ silent: true });
                      }
                    }}
                    onAddToCartSuccess={() => showToast("Added to cart")}
                    onUnauthorized={() => router.push("/auth/login")}
                  />
                ))}
              </div>
            </section>
          )}
        </div></div>
        {toastMessage && <div className="ac-wishlist-page"><div className={`toast show`} role="status" aria-live="polite">{toastMessage}</div></div>}
    </CustomerAccountShell>
  );
}
