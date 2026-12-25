"use client";

import "./wishlist.css";
import { useEffect, useState, useMemo } from "react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";

function formatCurrency(amount: number): string {
  const value = Number.isFinite(amount) ? amount : 0;
  return `GH₵${value.toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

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
  const [addedCartId, setAddedCartId] = useState<string | null>(null);
  const [savingRecommendation, setSavingRecommendation] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (message: string) => setToastMessage(message);

  async function loadWishlistAndCatalog() {
    try {
      setIsLoading(true);
      const [wishlistRes, productsRes] = await Promise.all([
        apiFetch("/api/wishlist"),
        apiFetch("/api/products?limit=100&sortBy=rating"),
      ]);

      if (wishlistRes.ok) {
        const data = await wishlistRes.json();
        setItems(Array.isArray(data) ? data : data.items || []);
      }

      if (productsRes.ok) {
        const data = await productsRes.json();
        const products: any[] = data.products || [];
        const map: Record<string, any> = {};
        products.forEach((product) => {
          map[product.id] = product;
        });
        setProductMeta(map);
        setRecommendations(products);
      }
    } catch (err) {
      console.error("Failed to load wishlist:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    document.title = "My Wishlist | AfriCart";
    loadWishlistAndCatalog();
  }, []);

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
            categoryName: meta.categoryName || item.product?.categoryName || "Saved Product",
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
      if (cat && cat !== "Saved Product") set.add(cat);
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

  const handleRemove = async (itemId: string) => {
    try {
      const res = await apiFetch(`/api/wishlist/${itemId}`, { method: "DELETE" });
      if (res.ok) {
        setItems(await res.json());
        showToast("Removed from wishlist");
      } else {
        showToast("Could not remove item");
      }
    } catch {
      showToast("Could not remove item");
    }
  };

  const handleAddToCart = async (productId: string) => {
    try {
      const res = await apiFetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      if (res.status === 401) {
        router.push("/auth/login");
        return;
      }
      if (res.ok) {
        window.dispatchEvent(new Event("cart:updated"));
        setAddedCartId(productId);
        showToast("Added to cart");
        setTimeout(() => setAddedCartId(null), 1500);
      } else {
        showToast("Could not add item to cart");
      }
    } catch {
      showToast("Could not add item to cart");
    }
  };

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

  const handleAddRecommendation = async (productId: string) => {
    if (savingRecommendation) return;
    try {
      setSavingRecommendation(productId);
      const res = await apiFetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (res.status === 401) {
        router.push("/auth/login");
        return;
      }
      if (res.ok) {
        setItems(await res.json());
        showToast("Added to your wishlist");
      } else {
        showToast("Could not add to wishlist");
      }
    } catch {
      showToast("Could not add to wishlist");
    } finally {
      setSavingRecommendation(null);
    }
  };

  return (
    <div className="ac-wishlist-page min-h-screen flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 pb-16">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <span>My Wishlist</span>
          </nav>

          <section className="wishlist-heading">
            <div className="heading-left">
              <h1>My Wishlist <span style={{ color: "var(--terracotta)" }}>♡</span></h1>
              <p>Keep track of the products you love and want to buy later.</p>
            </div>
            <div className="heading-actions">
              <button type="button" className="share-btn" onClick={handleShareWishlist}>
                ↗ Share Wishlist
              </button>
              <Link href="/products" className="continue-btn">
                Continue Shopping →
              </Link>
            </div>
          </section>

          {isLoading ? (
            <div className="skeleton-grid">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton-card" />
              ))}
            </div>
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
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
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
                  {visibleItems.map((item: any) => {
                    const product = item.product || {};
                    const imgUrl =
                      extractCoverImage(product.images || product.image, product.name) ||
                      getCategoryFallbackImage(product.name);
                    const discount = Number(product.discountPercent || 0);
                    const hasDiscount = product.isDiscounted && discount > 0;
                    const inStock = product.stock === undefined || product.stock > 0;

                    return (
                      <article key={item.id} className="wishlist-card">
                        <div className="product-image-wrap">
                          <Link href={`/product/${product.id}`}>
                            <img
                              className="product-image"
                              src={imgUrl}
                              alt={product.name}
                              loading="lazy"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = getCategoryFallbackImage(product.name);
                              }}
                            />
                          </Link>
                          {hasDiscount && <span className="discount-badge">{Math.round(discount)}% OFF</span>}
                          <span className={`availability-badge${inStock ? "" : " out-of-stock"}`}>
                            {inStock ? "In Stock" : "Out of Stock"}
                          </span>
                          <button
                            type="button"
                            className="remove-wishlist"
                            title="Remove from wishlist"
                            aria-label={`Remove ${product.name} from wishlist`}
                            onClick={() => handleRemove(item.id)}
                          >
                            ♥
                          </button>
                        </div>
                        <div className="product-info">
                          <p className="product-category">{product.categoryName || "Saved Product"}</p>
                          <h3 className="product-title">
                            <Link href={`/product/${product.id}`}>{product.name}</Link>
                          </h3>
                          <p className="seller-name">
                            Sold by <strong>{product.storeName || "AfriCart"}</strong>
                          </p>
                          <div className="price-line">
                            <span className="current-price">{formatCurrency(Number(product.price))}</span>
                            {hasDiscount && Number(product.originalPrice) > Number(product.price) && (
                              <span className="old-price">{formatCurrency(Number(product.originalPrice))}</span>
                            )}
                          </div>
                          <p className={`price-alert${hasDiscount ? "" : " neutral"}`}>
                            {hasDiscount ? "↓ Price reduced recently" : "Price unchanged"}
                          </p>
                          <div className="card-actions">
                            <button
                              type="button"
                              className="add-cart"
                              disabled={!inStock || addedCartId === product.id}
                              onClick={() => handleAddToCart(product.id)}
                            >
                              {addedCartId === product.id ? "Added to Cart" : "Add to Cart"}
                            </button>
                            <Link href={`/product/${product.id}`} className="view-product" title="View product">
                              ↗
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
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

          {recommendedProducts.length > 0 && (
            <section className="recommendations">
              <div className="section-heading">
                <h2>Recommended For You</h2>
                <Link href="/products">Explore More →</Link>
              </div>
              <div className="recommendation-grid">
                {recommendedProducts.map((product: any) => {
                  const imgUrl =
                    extractCoverImage(product.images || product.image, product.name) ||
                    getCategoryFallbackImage(product.name);
                  return (
                    <article key={product.id} className="recommendation-card">
                      <Link href={`/product/${product.id}`}>
                        <img src={imgUrl} alt={product.name} loading="lazy" />
                      </Link>
                      <div className="recommendation-info">
                        <h3>
                          <Link href={`/product/${product.id}`}>{product.name}</Link>
                        </h3>
                        <p>{formatCurrency(Number(product.price))}</p>
                        <button
                          type="button"
                          disabled={savingRecommendation === product.id}
                          onClick={() => handleAddRecommendation(product.id)}
                        >
                          {savingRecommendation === product.id ? "Saving..." : "♡ Add to Wishlist"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
      <div className={`toast${toastMessage ? " show" : ""}`} role="status" aria-live="polite">
        {toastMessage}
      </div>
    </div>
  );
}
