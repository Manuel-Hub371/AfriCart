"use client";

import "./cart.css";
import { useEffect, useState, useMemo } from "react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";

const FREE_DELIVERY_THRESHOLD = 2500;
const STANDARD_DELIVERY_FEE = 50;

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
  const [addingRecommendation, setAddingRecommendation] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (message: string) => setToastMessage(message);

  async function loadCart() {
    try {
      setIsLoading(true);
      const res = await apiFetch("/api/cart");
      if (res.ok) {
        const data = await res.json();
        setCartData(data);
      }
    } catch (err) {
      console.error("Failed to load cart:", err);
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
    async function loadRecommendations() {
      try {
        const res = await apiFetch("/api/products?limit=8&sortBy=featured");
        if (!res.ok) return;
        const data = await res.json();
        setRecommendations((data.products || []).slice(0, 4));
      } catch (err) {
        console.error("Failed to load recommendations:", err);
      }
    }
    loadRecommendations();
  }, []);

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

  const deliveryFee =
    selectedSubtotal >= FREE_DELIVERY_THRESHOLD || selectedSubtotal === 0 ? 0 : STANDARD_DELIVERY_FEE;
  const total = Math.max(0, selectedSubtotal - couponDiscount + deliveryFee);
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - selectedSubtotal);
  const progressPercent = Math.min(100, (selectedSubtotal / FREE_DELIVERY_THRESHOLD) * 100);
  const allSelected = items.length > 0 && selectedItems.length === items.length;

  const sellerGroups = useMemo(() => {
    const map = new Map<string, any[]>();
    items.forEach((item: any) => {
      const name = item.product?.storeName || item.storeName || "AfriCart Seller";
      if (!map.has(name)) map.set(name, []);
      map.get(name)!.push(item);
    });
    return Array.from(map.entries()).map(([name, groupItems]) => ({ name, items: groupItems }));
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

  const handleAddRecommendation = async (product: any) => {
    if (addingRecommendation) return;
    try {
      setAddingRecommendation(product.id);
      const res = await apiFetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      if (res.status === 401) {
        router.push("/auth/login");
        return;
      }
      if (res.ok) {
        applyCartResponse(await res.json());
        showToast(`${product.name} added to cart`);
      } else {
        showToast("Could not add item to cart");
      }
    } catch {
      showToast("Could not add item to cart");
    } finally {
      setAddingRecommendation(null);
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
          ) : items.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-icon">🛒</div>
              <h2>Your cart is empty</h2>
              <p>You haven&apos;t added any products to your cart yet.</p>
              <Link href="/products">Start Shopping</Link>
              <div className="empty-categories">
                <h3>Popular Categories</h3>
                <div>
                  {["Electronics", "Fashion", "Home & Living", "Beauty"].map((category) => (
                    <Link key={category} href={`/products?category=${category.toLowerCase()}`}>
                      {category}
                    </Link>
                  ))}
                </div>
              </div>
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
                                <p className="product-category">{product.categoryName || "AfriCart"}</p>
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

                  <div className="delivery-progress">
                    <p>
                      {selectedSubtotal >= FREE_DELIVERY_THRESHOLD ? (
                        <strong>You&apos;ve qualified for free delivery!</strong>
                      ) : selectedSubtotal === 0 ? (
                        "Select products to calculate your free delivery progress."
                      ) : (
                        <>
                          Add <strong>{formatCurrency(remaining)}</strong> more to qualify for free delivery.
                        </>
                      )}
                    </p>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
                    </div>
                    <div className="progress-caption">
                      <span>GH₵0</span>
                      <span>Free delivery at GH₵2,500</span>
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

                  <div className="summary-row">
                    <span>Delivery fee</span>
                    <strong>{deliveryFee === 0 ? "Free" : formatCurrency(deliveryFee)}</strong>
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

                  <div className="payment-methods">
                    <p>Available payment methods</p>
                    <div className="payment-icons">
                      <span>Mobile Money</span>
                      <span>Visa</span>
                      <span>Mastercard</span>
                      <span>Bank Transfer</span>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}

          {recommendations.length > 0 && (
            <section className="recommendations">
              <div className="section-heading">
                <h2>You May Also Like</h2>
                <Link href="/products">View all products →</Link>
              </div>

              <div className="product-grid">
                {recommendations.map((product: any) => {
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
                        <p className="recommendation-price">{formatCurrency(Number(product.price))}</p>
                        <button
                          type="button"
                          className="add-to-cart"
                          disabled={addingRecommendation === product.id}
                          onClick={() => handleAddRecommendation(product)}
                        >
                          + Add to Cart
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
