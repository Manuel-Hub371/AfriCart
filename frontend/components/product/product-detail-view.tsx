"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Package } from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import { ReviewSection } from "@/components/product/review-section";
import type { VariantItem } from "@/components/product/product-variants";
import { apiFetch } from "@/lib/api/client";
import { extractCoverImage, getCategoryFallbackImage, normalizeImages } from "@/lib/image-utils";
import "./product-detail-view.css";

const FALLBACK_RELATED = [
  {
    id: "fallback-1",
    name: "Minimal Classic Watch",
    storeName: "Morrow Goods",
    price: 350,
    tag: "Featured",
    images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80"],
  },
  {
    id: "fallback-2",
    name: "Wireless Studio Headphones",
    storeName: "Sound District",
    price: 685,
    tag: "Top pick",
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80"],
  },
  {
    id: "fallback-3",
    name: "Everyday Statement Heels",
    storeName: "Studio Naya",
    price: 295,
    images: ["https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=700&q=80"],
  },
  {
    id: "fallback-4",
    name: "Contemporary Everyday Look",
    storeName: "Naya Lifestyle",
    price: 390,
    images: ["https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=80"],
  },
];

const DEMO_COLORS = [
  { label: "Tan brown", swatch: "#704b36" },
  { label: "Black", swatch: "#242424" },
  { label: "Sand", swatch: "#c8b69a" },
];

const DEMO_SIZES = ["Small", "Medium", "Large"];

function formatPrice(value: any): string {
  return `GH₵ ${Number(value || 0).toFixed(2)}`;
}

function colorSwatch(label: string): string {
  const key = label.toLowerCase();
  if (key.includes("brown") || key.includes("tan")) return "#704b36";
  if (key.includes("black")) return "#242424";
  if (key.includes("sand") || key.includes("beige")) return "#c8b69a";
  if (key.includes("white") || key.includes("cream")) return "#f0ece4";
  if (key.includes("red")) return "#b84a42";
  if (key.includes("blue")) return "#3f648b";
  if (key.includes("green")) return "#315c45";
  return "#b9a68e";
}

export function ProductDetailView({ product }: { product: any }) {
  const router = useRouter();
  const [selectedVariant, setSelectedVariant] = useState<VariantItem | null>(null);
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  const [demoColor, setDemoColor] = useState(DEMO_COLORS[0].label);
  const [demoSize, setDemoSize] = useState("Medium");
  const [relatedItems, setRelatedItems] = useState<any[]>([]);
  const [toastMessage, setToastMessage] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(""), 2600);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const variants: VariantItem[] = useMemo(() => {
    return Array.isArray(product?.variants) ? product.variants : [];
  }, [product?.variants]);

  const attributeKeys = useMemo(() => {
    return Array.from(new Set(variants.flatMap((v) => Object.keys(v.attributes || {}))));
  }, [variants]);

  const attributeOptions = useMemo(() => {
    const options: Record<string, string[]> = {};
    attributeKeys.forEach((key) => {
      options[key] = Array.from(new Set(variants.map((v) => v.attributes?.[key]).filter(Boolean)));
    });
    return options;
  }, [attributeKeys, variants]);

  useEffect(() => {
    if (variants.length > 0 && Object.keys(selectedAttributes).length === 0) {
      const first = variants[0];
      if (first?.attributes) {
        setSelectedAttributes(first.attributes);
        setSelectedVariant(first);
      }
    }
  }, [variants, selectedAttributes]);

  const images = useMemo(() => {
    const productImages = normalizeImages(product?.images);
    const variantImages = selectedVariant?.images ? normalizeImages(selectedVariant.images) : [];
    const unique = Array.from(new Set([...variantImages, ...productImages]));
    if (unique.length > 0) return unique;
    return product?.name ? [getCategoryFallbackImage(product.name, product.category)] : [];
  }, [product?.images, product?.name, product?.category, selectedVariant?.images]);

  useEffect(() => {
    setActiveImage(0);
  }, [product?.id]);

  const activePrice = selectedVariant?.price ?? product?.price ?? 0;
  const activeStock = selectedVariant?.stock ?? product?.stock ?? 0;
  const activeSku =
    selectedVariant?.sku ||
    product?.sku ||
    product?.slug ||
    (product?.id ? String(product.id).slice(0, 8).toUpperCase() : "");
  const inStock = Number(activeStock) > 0;
  const maxQuantity = Math.min(20, Math.max(1, Number(activeStock) || 1));
  const discountPercent = Number(product?.discountPercent) || 0;
  const showOriginalPrice = Number(product?.originalPrice) > Number(activePrice) ? product.originalPrice : null;
  const storeInfo = product?.store || {};
  const storeName = storeInfo.name || "AfriCart Store";
  const storeHref = storeInfo.id || storeInfo.slug ? `/stores/${storeInfo.id || storeInfo.slug}` : "/stores";
  const rating = Number(product?.rating) || 0;
  const reviewCount = Number(product?.numReviews) || 0;
  const shippingPolicies = Array.isArray(product?.shippingPolicies) ? product.shippingPolicies : [];
  const returnPolicy = product?.returnPolicy;
  const refundPolicy = product?.refundPolicy;
  const warrantyPolicy = product?.warrantyPolicy;

  useEffect(() => {
    setQuantity((q) => Math.min(Math.max(1, q), maxQuantity));
  }, [maxQuantity]);

  useEffect(() => {
    if (!product?.id) return;
    async function loadRelated() {
      try {
        const res = await apiFetch(`/api/products?category=${encodeURIComponent(product.category || "")}&limit=8`);
        if (!res.ok) return;
        const data = await res.json();
        const list = (data.products || []).filter((p: any) => p.id !== product.id).slice(0, 4);
        if (list.length > 0) setRelatedItems(list);
      } catch (err) {
        console.error("Failed to load related products:", err);
      }
    }
    loadRelated();
  }, [product?.id, product?.category]);

  const handleVariantOption = (key: string, value: string) => {
    const updated = { ...selectedAttributes, [key]: value };
    setSelectedAttributes(updated);
    const matched = variants.find((v) =>
      Object.entries(updated).every(([k, val]) => v.attributes?.[k] === val)
    );
    setSelectedVariant(matched || null);
  };

  const setImage = (index: number) => {
    if (images.length === 0) return;
    setActiveImage((index + images.length) % images.length);
  };

  const getQuantity = () => {
    const value = Number.parseInt(String(quantity), 10);
    return Number.isFinite(value) ? Math.min(maxQuantity, Math.max(1, value)) : 1;
  };

  const handleAddToCart = async (goToCheckout = false) => {
    if (!product?.id || !inStock || adding) return;
    try {
      setAdding(true);
      const variantInfo = selectedVariant
        ? { variantId: selectedVariant.id, ...selectedVariant.attributes }
        : attributeKeys.length === 0
        ? { color: demoColor, size: demoSize }
        : undefined;

      const res = await apiFetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: getQuantity(), variantInfo }),
      });
      if (res.ok) {
        window.dispatchEvent(new Event("cart:updated"));
        if (goToCheckout) {
          router.push("/checkout");
        } else {
          showToast(`${getQuantity()} × ${product.name} added to your cart.`);
        }
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data?.message || data?.error || "Could not add to cart. Please try again.");
      }
    } catch (err) {
      console.error("Failed to add to cart:", err);
      showToast("Could not add to cart. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!product?.id) return;
    try {
      if (!wishlisted) {
        const res = await apiFetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id }),
        });
        if (res.status === 401) {
          showToast("Sign in to save items to your wishlist.");
          return;
        }
        if (!res.ok) {
          showToast("Could not save to your wishlist.");
          return;
        }
        setWishlisted(true);
        showToast("Product added to your wishlist.");
      } else {
        const res = await apiFetch(`/api/wishlist/${product.id}`, { method: "DELETE" });
        if (res.ok) {
          setWishlisted(false);
          showToast("Product removed from your wishlist.");
        }
      }
    } catch (err) {
      console.error("Failed to toggle wishlist:", err);
    }
  };

  if (!product) {
    return (
      <div className="ac-pdp">
        <Navbar />
        <main className="container state-box">
          <Package size={44} color="#315c45" />
          <h2>Product Not Found</h2>
          <p>The requested product does not exist or has been removed from the marketplace.</p>
          <Link href="/products">Explore Marketplace Catalog</Link>
        </main>
        <Footer />
      </div>
    );
  }

  if (["ARCHIVED", "HIDDEN"].includes(product.status)) {
    return (
      <div className="ac-pdp">
        <Navbar />
        <main className="container state-box">
          <Package size={44} color="#a65d42" />
          <h2>Listing Unavailable</h2>
          <p>This product listing has been hidden or archived by the merchant.</p>
          <Link href="/products">Browse Active Products</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const specificationsData: Record<string, string> = {
    ...(product.brand && { Brand: product.brand }),
    ...(product.category && { Category: product.category }),
    ...(activeSku && { SKU: activeSku }),
    ...(product.weight && { Weight: `${product.weight} kg` }),
    ...(product.dimensions &&
      (product.dimensions.length || product.dimensions.width || product.dimensions.height) && {
        Dimensions: `${product.dimensions.length || 0} x ${product.dimensions.width || 0} x ${product.dimensions.height || 0} cm`,
      }),
    "Dispatched By": storeName,
    Condition: "New",
    ...(product.specifications || {}),
  };

  const imageBadge =
    product.campaignBadge ||
    (product.isBestSeller ? "BESTSELLER" : product.isFeatured ? "FEATURED" : discountPercent ? `${discountPercent}% OFF` : "FEATURED");

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    ...(product.category
      ? [{ label: product.category, href: `/products?category=${encodeURIComponent(product.category)}` }]
      : []),
    ...(storeInfo.id || storeInfo.slug ? [{ label: storeName, href: storeHref }] : []),
    { label: product.name, href: "" },
  ];

  const relatedCards = relatedItems.length > 0 ? relatedItems : FALLBACK_RELATED;

  return (
    <div className="ac-pdp">
      <Navbar />

      <main>
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} style={{ display: "inline-flex", gap: 9, alignItems: "center" }}>
                {index > 0 && <span className="crumb-separator">/</span>}
                {crumb.href ? (
                  <Link href={crumb.href}>{crumb.label}</Link>
                ) : (
                  <span className="current" aria-current="page">
                    {crumb.label}
                  </span>
                )}
              </span>
            ))}
          </nav>

          <section className="product-layout" aria-labelledby="productTitle">
            <div className="gallery">
              <div className="main-image-wrap">
                {images[activeImage] && (
                  <img
                    key={images[activeImage]}
                    className="main-image"
                    src={images[activeImage]}
                    alt={product.name}
                    onError={(e) => {
                      if (e.currentTarget.dataset.fallback === "1") return;
                      e.currentTarget.dataset.fallback = "1";
                      e.currentTarget.src = getCategoryFallbackImage(product.name, product.category);
                    }}
                  />
                )}
                <span className="image-badge">{imageBadge}</span>
                {images.length > 1 && (
                  <>
                    <button className="gallery-arrow prev" type="button" aria-label="Previous product image" onClick={() => setImage(activeImage - 1)}>
                      ‹
                    </button>
                    <button className="gallery-arrow next" type="button" aria-label="Next product image" onClick={() => setImage(activeImage + 1)}>
                      ›
                    </button>
                  </>
                )}
              </div>
              <div className="thumbnail-list" aria-label="Product images">
                {images.slice(0, 4).map((img, index) => (
                  <button
                    type="button"
                    key={`${img}-${index}`}
                    onClick={() => setImage(index)}
                    className={activeImage === index ? "thumbnail active" : "thumbnail"}
                    aria-label={`Show product image ${index + 1}`}
                  >
                    <img
                      src={img}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.src = getCategoryFallbackImage(product.name, product.category);
                      }}
                    />
                  </button>
                ))}
              </div>
              <div className="gallery-caption">
                <span>{images.length} product {images.length === 1 ? "image" : "images"}</span>
                <span>◇ &nbsp;View details</span>
              </div>
            </div>

            <div className="product-info">
              <div className="seller-line">
                Sold by <Link href={storeHref}>{storeName}</Link>
                <span className="verified">
                  <span className="verified-mark">✓</span> Verified seller
                </span>
              </div>
              <h1 id="productTitle">{product.name}</h1>
              <div className="rating-row">
                <span className="stars" aria-label={`${rating} out of 5 stars`}>
                  {"★".repeat(Math.max(0, Math.min(5, Math.round(rating))))}
                </span>
                <strong>{rating.toFixed(1)}</strong>
                <button type="button" onClick={() => setActiveTab("reviews")}>
                  {reviewCount} customer {reviewCount === 1 ? "review" : "reviews"}
                </button>
                <span className="rating-meta">·</span>
                <span className="rating-meta">SKU: {activeSku}</span>
              </div>

              <div className="price-row">
                <span className="price">{formatPrice(activePrice)}</span>
                {showOriginalPrice && <span className="old-price">{formatPrice(showOriginalPrice)}</span>}
                {discountPercent > 0 && <span className="discount">{discountPercent}% OFF</span>}
              </div>
              <div className="tax-note">Price includes applicable product taxes. Delivery calculated at checkout.</div>

              {product.description && <p className="short-description">{product.description}</p>}

              {attributeKeys.length > 0 ? (
                attributeKeys.map((key) => {
                  const isColor = /colou?r/i.test(key);
                  const options = attributeOptions[key] || [];
                  return (
                    <div className="option-block" key={key}>
                      <div className="option-heading">
                        <strong>{key}</strong>
                        <span>{selectedAttributes[key] || "Select option"}</span>
                      </div>
                      {isColor ? (
                        <div className="color-options" role="group" aria-label={`Choose product ${key.toLowerCase()}`}>
                          {options.map((option) => (
                            <button
                              type="button"
                              key={option}
                              className="color-choice"
                              aria-label={option}
                              title={option}
                              aria-pressed={selectedAttributes[key] === option}
                              style={{ background: colorSwatch(option) }}
                              onClick={() => handleVariantOption(key, option)}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="size-options" role="group" aria-label={`Choose product ${key.toLowerCase()}`}>
                          {options.map((option) => (
                            <button
                              type="button"
                              key={option}
                              className="size-choice"
                              aria-pressed={selectedAttributes[key] === option}
                              onClick={() => handleVariantOption(key, option)}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <>
                  <div className="option-block">
                    <div className="option-heading"><strong>Colour</strong><span>{demoColor}</span></div>
                    <div className="color-options" role="group" aria-label="Choose product colour">
                      {DEMO_COLORS.map((c) => (
                        <button
                          type="button"
                          key={c.label}
                          className="color-choice"
                          aria-label={c.label}
                          title={c.label}
                          aria-pressed={demoColor === c.label}
                          style={{ background: c.swatch }}
                          onClick={() => setDemoColor(c.label)}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="option-block">
                    <div className="option-heading"><strong>Size</strong><span>{demoSize}</span></div>
                    <div className="size-options" role="group" aria-label="Choose product size">
                      {DEMO_SIZES.map((size) => (
                        <button
                          type="button"
                          key={size}
                          className="size-choice"
                          aria-pressed={demoSize === size}
                          onClick={() => setDemoSize(size)}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className={inStock ? "stock" : "stock out"}>
                <span className="stock-dot" />
                {inStock ? `In stock — ready to order (${activeStock} available)` : "Out of stock"}
              </div>

              <div className="purchase-row">
                <div className="quantity" aria-label="Quantity selector">
                  <button type="button" onClick={() => setQuantity((q) => Math.max(1, getQuantity() - 1))} disabled={quantity <= 1 || !inStock} aria-label="Decrease quantity">
                    −
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    min={1}
                    max={maxQuantity}
                    inputMode="numeric"
                    aria-label="Quantity"
                    onChange={(e) => setQuantity(Math.min(maxQuantity, Math.max(1, Number.parseInt(e.target.value, 10) || 1)))}
                  />
                  <button type="button" onClick={() => setQuantity((q) => Math.min(maxQuantity, getQuantity() + 1))} disabled={quantity >= maxQuantity || !inStock} aria-label="Increase quantity">
                    +
                  </button>
                </div>
                <button className="add-cart" type="button" onClick={() => handleAddToCart(false)} disabled={!inStock || adding}>
                  {adding ? "Adding..." : "Add to Cart"}
                </button>
                <button
                  className="wishlist"
                  type="button"
                  aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  aria-pressed={wishlisted}
                  onClick={handleToggleWishlist}
                >
                  {wishlisted ? "♥" : "♡"}
                </button>
              </div>
              <button className="buy-now" type="button" onClick={() => handleAddToCart(true)} disabled={!inStock || adding}>
                Buy Now
              </button>

              <div className="delivery-card">
                <div className="delivery-item">
                  <span className="delivery-icon">↗</span>
                  <span>
                    <strong>Delivery across Ghana</strong>
                    <small>
                      {shippingPolicies[0]?.deliveryTime
                        ? `${shippingPolicies[0].name || "Standard delivery"} · ${shippingPolicies[0].deliveryTime}`
                        : "Delivery options and fees are confirmed at checkout."}
                    </small>
                  </span>
                </div>
                <div className="delivery-item">
                  <span className="delivery-icon">◇</span>
                  <span>
                    <strong>Secure checkout</strong>
                    <small>Payment options are handled securely through your payment provider.</small>
                  </span>
                </div>
                <div className="delivery-item">
                  <span className="delivery-icon">↺</span>
                  <span>
                    <strong>Returns &amp; support</strong>
                    <small>
                      {returnPolicy?.returnWindow
                        ? `Returns accepted within ${returnPolicy.returnWindow}.`
                        : "Review the seller's return policy before placing your order."}
                    </small>
                  </span>
                </div>
              </div>

              <div className="seller-card">
                <div className="seller-avatar">
                  {extractCoverImage(storeInfo.logo) ? (
                    <img src={extractCoverImage(storeInfo.logo)} alt={storeName} />
                  ) : (
                    storeName.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="seller-details">
                  <strong>{storeName} <span className="verified-mark">✓</span></strong>
                  <small>{product.category || "Marketplace"} · {storeInfo.location || "Ghana"}</small>
                </div>
                <Link className="seller-link" href={storeHref}>Visit store →</Link>
              </div>
            </div>
          </section>

          <section className="details-section" id="productDetails">
            <div className="section-heading">
              <span className="eyebrow">Know what you&apos;re buying</span>
              <h2>Product information</h2>
              <p>Explore the details before making your purchase.</p>
            </div>
            <div className="tabs" role="tablist" aria-label="Product information tabs">
              {[
                { id: "description", label: "Description" },
                { id: "specifications", label: "Specifications" },
                { id: "delivery", label: "Delivery & returns" },
                { id: "reviews", label: `Reviews (${reviewCount})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  className="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="tab-panel" id="panel-description" role="tabpanel" aria-labelledby="tab-description" hidden={activeTab !== "description"}>
              <h3>Made for everyday use</h3>
              <p>{product.description || "No detailed description provided for this product."}</p>
              <h3>What you&apos;ll receive</h3>
              <p>One {product.name} from {storeName}, carefully packed and dispatched by the seller.</p>
            </div>

            <div className="tab-panel" id="panel-specifications" role="tabpanel" aria-labelledby="tab-specifications" hidden={activeTab !== "specifications"}>
              <h3>Product specifications</h3>
              <table className="spec-table">
                <tbody>
                  {Object.entries(specificationsData).map(([key, value]) => (
                    <tr key={key}>
                      <td>{key}</td>
                      <td>{String(value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="tab-panel" id="panel-delivery" role="tabpanel" aria-labelledby="tab-delivery" hidden={activeTab !== "delivery"}>
              <h3>Delivery information</h3>
              {shippingPolicies.length > 0 ? (
                shippingPolicies.map((policy: any) => (
                  <p key={policy.id}>
                    <strong>{policy.name}</strong> · {policy.deliveryTime} ·{" "}
                    {policy.shippingCost === 0 ? "Free delivery" : formatPrice(policy.shippingCost)}
                    {policy.deliveryRegions ? ` · ${policy.deliveryRegions}` : ""}
                  </p>
                ))
              ) : (
                <p>Delivery fees and estimated delivery dates are calculated at checkout using your address and the seller&apos;s fulfilment configuration.</p>
              )}
              <h3>Returns &amp; refunds</h3>
              <p>
                {returnPolicy?.description ||
                  "Return eligibility and refund conditions are supplied by the seller. Contact the seller or AfriCart support for assistance."}
              </p>
              {refundPolicy?.description && <p><strong>Refund policy:</strong> {refundPolicy.description}</p>}
              {warrantyPolicy?.name && <p><strong>Warranty:</strong> {warrantyPolicy.name} {warrantyPolicy.warrantyDuration || ""}</p>}
            </div>

            <div className="tab-panel" id="panel-reviews" role="tabpanel" aria-labelledby="tab-reviews" hidden={activeTab !== "reviews"}>
              <div className="review-wrap">
                <ReviewSection productId={product.id} />
              </div>
            </div>
          </section>
        </div>

        <section className="related-section" id="related">
          <div className="container">
            <div className="section-top">
              <div>
                <span className="eyebrow">Keep exploring</span>
                <h2>You may also like</h2>
                <p>More discoveries from AfriCart sellers.</p>
              </div>
              <Link className="view-all" href="/products">View all products →</Link>
            </div>
            <div className="product-grid">
              {relatedCards.map((item) => {
                const isFallback = String(item.id).startsWith("fallback-");
                const href = isFallback ? "/products" : `/product/${item.id}`;
                const image =
                  extractCoverImage(item.images, item.name, item.category) ||
                  getCategoryFallbackImage(item.name, item.category);
                const tag = isFallback
                  ? item.tag
                  : item.campaignBadge || (item.isBestSeller ? "Bestseller" : item.isFeatured ? "Featured" : null);
                return (
                  <article className="product-card" key={item.id}>
                    <Link href={href} className="product-card-image">
                      <img src={image} alt={item.name} loading="lazy" />
                      {tag && <span className="card-tag">{tag}</span>}
                    </Link>
                    <div className="card-info">
                      <span className="card-store">{item.store?.name || item.storeName || "AfriCart Store"}</span>
                      <h3><Link href={href}>{item.name}</Link></h3>
                      <div className="card-price">{formatPrice(item.price)}</div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <div className={toastMessage ? "toast show" : "toast"} role="status" aria-live="polite">
        {toastMessage}
      </div>
    </div>
  );
}
