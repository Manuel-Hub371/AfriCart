"use client";

import "./cart.css";
import { useEffect, useState, useMemo } from "react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import { ProductCard } from "@/components/products/product-card";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";

function formatCurrency(amount: number): string {
  const value = Number.isFinite(amount) ? amount : 0;
  return `GH₵${value.toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatVariant(variantInfo: any): string {
  if (!variantInfo) return "";
  if (typeof variantInfo === "string") return variantInfo;
  if (Array.isArray(variantInfo)) {
    return variantInfo
      .map((entry) =>
        typeof entry === "string"
          ? entry
          : `${entry.name || entry.label || ""}: ${entry.value || ""}`.trim()
      )
      .filter(Boolean)
      .join(" · ");
  }
  if (typeof variantInfo === "object") {
    return Object.entries(variantInfo)
      .map(([key, value]) => `${key.charAt(0).toUpperCase() + key.slice(1)}: ${value}`)
      .join(" · ");
  }
  return "";
}

export default function CartPage() {
  const router = useRouter();
  const [cartData, setCartData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState<{ text: string; error?: boolean }>({ text: "" });
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(true);
  const [recommendationsError, setRecommendationsError] = useState<string | null>(null);
  const [recommendationsRetryKey, setRecommendationsRetryKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (message: string) => setToastMessage(message);

  async function loadCart() {
    try {
      setIsLoading(true);
      setError(null);
      const res = await apiFetch("/api/cart");
      if (!res.ok) {
        throw new Error(res.status === 401 ? "Please sign in to view your cart." : "Unable to load your cart right now.");
      }
      const data = await res.json();
      setCartData(data);
    } catch (err: any) {
      console.error("Failed to load cart:", err);
      setCartData(null);
      setError(err?.message || "Unable to load your cart right now.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    document.title = "Shopping Cart | AfriCart";
    loadCart();
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(""), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    let cancelled = false;
    async function loadRecommendations() {
      try {
        setRecommendationsLoading(true);
        setRecommendationsError(null);
        const res = await apiFetch("/api/products?limit=8&sortBy=featured");
        if (!res.ok) throw new Error("Unable to load product recommendations.");
        const data = await res.json();
        if (cancelled) return;
        setRecommendations((data.products || []).slice(0, 4));
      } catch (err: any) {
        if (cancelled) return;
        console.error("Failed to load recommendations:", err);
        setRecommendations([]);
        setRecommendationsError(err?.message || "Unable to load product recommendations.");
      } finally {
        if (!cancelled) setRecommendationsLoading(false);
      }
    }
    loadRecommendations();
    return () => {
      cancelled = true;
    };
  }, [recommendationsRetryKey]);

  useEffect(() => {
    setSelectedIds((prev) => {
      const next: Record<string, boolean> = {};
      (cartData?.items || []).forEach((item: any) => {
        next[item.id] = prev[item.id] !== undefined ? prev[item.id] : true;
      });
      return next;
    });
  }, [cartData]);

  const items = useMemo(() => (Array.isArray(cartData?.items) ? cartData.items : []), [cartData]);

  const selectedItems = useMemo(
    () => items.filter((item: any) => selectedIds[item.id]),
    [items, selectedIds]
  );

  const selectedSubtotal = useMemo(
    () => selectedItems.reduce((sum: number, item: any) => sum + Number(item.product?.price || 0) * item.quantity, 0),
    [selectedItems]
  );

  const selectedItemCount = useMemo(
    () => selectedItems.reduce((sum: number, item: any) => sum + item.quantity, 0),
    [selectedItems]
  );

  useEffect(() => {
    if (!couponCode) return;
    if (selectedSubtotal <= 0) {
      setCouponDiscount(0);
      return;
    }
    let cancelled = false;
    async function revalidateCoupon() {
      try {
        const res = await apiFetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: couponCode, subtotal: selectedSubtotal }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        if (!data.valid) {
          setCouponCode("");
          setCouponDiscount(0);
          setCouponMessage({ text: data.error || "Coupon is no longer valid.", error: true });
        } else {
          setCouponDiscount(data.discount || 0);
        }
      } catch {
        return;
      }
    }
    revalidateCoupon();
    return () => {
      cancelled = true;
    };
  }, [couponCode, selectedSubtotal]);

  const total = Math.max(0, selectedSubtotal - couponDiscount);
  const allSelected = items.length > 0 && selectedItems.length === items.length;

  const sellerGroups = useMemo(() => {
    const map = new Map<string, { name: string; items: any[] }>();
    items.forEach((item: any) => {
      const storeId = item.product?.storeId || item.storeId || "__unknown_store__";
      const name = item.product?.storeName || item.storeName || "Seller information unavailable";
      if (!map.has(storeId)) map.set(storeId, { name, items: [] });
      map.get(storeId)!.items.push(item);
    });
    return Array.from(map.values());
  }, [items]);

  const applyCartResponse = (data: any) => {
    setCartData(data);
    window.dispatchEvent(new Event("cart:updated"));
  };

  const handleQuantityChange = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      const res = await apiFetch(`/api/cart/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQuantity }),
      });
      if (res.ok) {
        applyCartResponse(await res.json());
      } else {
        showToast("Could not update quantity");
      }
    } catch {
      showToast("Could not update quantity");
    }
  };

  const handleRemove = async (itemId: string) => {
    try {
      const res = await apiFetch(`/api/cart/${itemId}`, { method: "DELETE" });
      if (res.ok) {
        applyCartResponse(await res.json());
        showToast("Item removed from cart");
      } else {
        showToast("Could not remove item");
      }
    } catch {
      showToast("Could not remove item");
    }
  };

  const handleSaveForLater = async (item: any) => {
    try {
      const wishlistRes = await apiFetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: item.productId || item.product?.id }),
      });
      if (wishlistRes.status === 401) {
        router.push("/auth/login");
        return;
      }
      if (!wishlistRes.ok) {
        showToast("Could not save item for later");
        return;
      }
      const removeRes = await apiFetch(`/api/cart/${item.id}`, { method: "DELETE" });
      if (removeRes.ok) {
        applyCartResponse(await removeRes.json());
        showToast("Saved to your wishlist");
      }
    } catch {
      showToast("Could not save item for later");
    }
  };

  const handleClear = async () => {
    try {
      const res = await apiFetch("/api/cart", { method: "DELETE" });
      if (res.ok) {
        applyCartResponse(await res.json());
        showToast("Cart cleared");
      } else {
        showToast("Could not clear cart");
      }
    } catch {
      showToast("Could not clear cart");
    }
  };

  const toggleSelectAll = () => {
    const next = !allSelected;
    const updated: Record<string, boolean> = {};
    items.forEach((item: any) => {
      updated[item.id] = next;
    });
    setSelectedIds(updated);
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponMessage({ text: "Enter a promo code first.", error: true });
      return;
    }
    try {
      const res = await apiFetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: selectedSubtotal }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setCouponCode("");
        setCouponDiscount(0);
        setCouponMessage({ text: data.error || "This coupon code is invalid.", error: true });
        return;
      }
      setCouponCode(data.code);
      setCouponDiscount(data.discount || 0);
      setCouponMessage({ text: `Coupon ${data.code} applied successfully.` });
    } catch {
      setCouponMessage({ text: "Could not validate coupon.", error: true });
    }
  };

  return (
    <div className="ac-cart-page min-h-screen flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 pb-16">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <span>Shopping Cart</span>
          </nav>

          {isLoading ? (
            <div className="state-box">
              <div className="spinner" />
              <p>Loading cart...</p>
            </div>
          ) : error ? (
            <div className="state-box">
              <h2>Unable to load your cart</h2>
              <p>{error}</p>
              <button type="button" className="checkout-btn" onClick={() => loadCart()}>
                Try again
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-icon">🛒</div>
              <h2>Your cart is empty</h2>
              <p>You haven&apos;t added any products to your cart yet.</p>
              <Link href="/products">Start Shopping</Link>
            </div>
          ) : (
            <>
              <div className="page-heading">
                <div>
                  <h1>Shopping Cart</h1>
                  <p id="cartItemDescription">
                    {items.length} products in your cart · {selectedItemCount} selected units
                  </p>
                </div>
                <Link href="/products" className="continue-shopping">
                  ← Continue Shopping
                </Link>
              </div>

              <div className="cart-layout">
                <section className="cart-content">
                  <div className="cart-panel">
                    <div className="cart-panel-header">
                      <h2>Your Items</h2>
                      <div className="cart-header-actions">
                        <button type="button" className="clear-cart" onClick={handleClear}>
                          Clear Cart
                        </button>
                        <button type="button" className="select-all" onClick={toggleSelectAll}>
                          {allSelected ? "Deselect all" : "Select all"}
                        </button>
                      </div>
                    </div>

                    {sellerGroups.map((group) => (
                      <div key={group.name} className="seller-section">
                        <div className="seller-header">
                          <div className="seller-avatar">{group.name.charAt(0).toUpperCase()}</div>
                          <span className="seller-name">{group.name}</span>
                          <span className="seller-badge">Seller</span>
                        </div>

                        {group.items.map((item: any) => {
                          const product = item.product || {};
                          const imgUrl =
                            extractCoverImage(product.image, product.name, product.categoryName) ||
                            getCategoryFallbackImage(product.name, product.categoryName);
                          const variant = formatVariant(item.variantInfo);
                          const isDiscounted =
                            product.isDiscounted && Number(product.originalPrice) > Number(product.price);

                          return (
                            <div key={item.id} className="cart-item">
                              <input
                                type="checkbox"
                                className="item-checkbox"
                                checked={Boolean(selectedIds[item.id])}
                                onChange={() =>
                                  setSelectedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                                }
                                aria-label={`Select ${product.name}`}
                              />

                              <Link href={`/product/${product.id}`}>
                                <img
                                  className="product-image"
                                  src={imgUrl}
                                  alt={product.name}
                                  onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).src = getCategoryFallbackImage(
                                      product.name,
                                      product.categoryName
                                    );
                                  }}
                                />
                              </Link>

                              <div className="product-info">
                                <p className="product-category">{product.categoryName || "Uncategorized"}</p>
                                <h3 className="product-title">
                                  <Link href={`/product/${product.id}`}>{product.name}</Link>
                                </h3>
                                {variant && <p className="product-variant">{variant}</p>}
                                <div className="item-actions">
                                  <button
                                    type="button"
                                    className="item-action save-item"
                                    onClick={() => handleSaveForLater(item)}
                                  >
                                    ♡ Save for later
                                  </button>
                                  <button
                                    type="button"
                                    className="item-action remove remove-item"
                                    onClick={() => handleRemove(item.id)}
                                  >
                                    Remove
                                  </button>
                                </div>
                              </div>

                              <div className="product-price">
                                <div>
                                  <p className="current-price">{formatCurrency(Number(product.price) * item.quantity)}</p>
                                  {isDiscounted && (
                                    <p className="old-price">
                                      {formatCurrency(Number(product.originalPrice) * item.quantity)}
                                    </p>
                                  )}
                                </div>
                                <div className="quantity-control">
                                  <button
                                    type="button"
                                    onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                                    disabled={item.quantity <= 1}
                                    aria-label={`Decrease quantity of ${product.name}`}
                                  >
                                    −
                                  </button>
                                  <span>{item.quantity}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                                    disabled={product.stock !== undefined && item.quantity >= product.stock}
                                    aria-label={`Increase quantity of ${product.name}`}
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}

                    <div style={{ padding: "0 22px" }}>
                      <div className="delivery-note">
                        <span>✓</span>
                        <span>Items are supplied by independent sellers and may arrive in separate deliveries.</span>
                      </div>
                    </div>
                  </div>

                </section>

                <aside className="summary">
                  <h2>Order Summary</h2>

                  <div className="coupon-box">
                    <p className="coupon-title">Have a promo code?</p>
                    <div className="coupon-input">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter code"
                        aria-label="Promo code"
                      />
                      <button type="button" onClick={handleApplyCoupon}>
                        Apply
                      </button>
                    </div>
                    {couponMessage.text && (
                      <p className={`coupon-message${couponMessage.error ? " error" : ""}`}>
                        {couponMessage.text}
                      </p>
                    )}
                  </div>

                  <div className="summary-row">
                    <span>Subtotal (<span>{selectedItemCount}</span> items)</span>
                    <strong>{formatCurrency(selectedSubtotal)}</strong>
                  </div>

                  <div className="summary-row discount">
                    <span>Discount</span>
                    <strong>− {formatCurrency(couponDiscount)}</strong>
                  </div>

                  <hr className="summary-divider" />

                  <div className="total-row">
                    <span>Total</span>
                    <span className="total-price">{formatCurrency(total)}</span>
                  </div>

                  <p className="tax-note">
                    Final delivery charges and applicable taxes are confirmed at checkout.
                  </p>

                  <button
                    type="button"
                    className="checkout-btn"
                    disabled={selectedItemCount === 0}
                    onClick={() => {
                      if (selectedItemCount > 0) router.push("/checkout");
                    }}
                  >
                    Proceed to Checkout →
                  </button>

                  <p className="secure-note">♙ Secure checkout · Your information is protected</p>

                  <p className="secure-note">Payment options are loaded from your account at checkout.</p>
                </aside>
              </div>
            </>
          )}

          {(recommendationsLoading || recommendationsError || recommendations.length > 0) && (
            <section className="recommendations">
              <div className="section-heading">
                <h2>You May Also Like</h2>
                <Link href="/products">View all products →</Link>
              </div>

              {recommendationsLoading ? (
                <p className="state-box">Loading recommendations...</p>
              ) : recommendationsError ? (
                <div className="state-box">
                  <p>{recommendationsError}</p>
                  <button type="button" className="checkout-btn" onClick={() => setRecommendationsRetryKey((k) => k + 1)}>
                    Try again
                  </button>
                </div>
              ) : (
                <div className="product-grid">
                  {recommendations.map((product: any) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToCartSuccess={() => {
                        loadCart();
                        showToast(`${product.name} added to cart`);
                      }}
                      onUnauthorized={() => router.push("/auth/login")}
                    />
                  ))}
                </div>
              )}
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
