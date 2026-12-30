"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Package, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import { ReviewSection } from "@/components/product/review-section";
import type { VariantItem } from "@/components/product/product-variants";
import { apiFetch } from "@/lib/api/client";
import { ProductCard } from "@/components/products/product-card";
import { MarkdownDocument } from "@/components/vendor/markdown-policy-editor";
import { extractCoverImage, normalizeImages } from "@/lib/image-utils";
import "./product-detail-view.css";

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

function cleanSpecText(value: any): string {
  if (Array.isArray(value)) return value.map((item) => cleanSpecText(item)).filter(Boolean).join(", ");
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return "";
  return String(value).trim();
}

function formatSpecLabel(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return "";
  if (/\s/.test(trimmed)) return trimmed;
  const words = trimmed
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(" ")
    .filter(Boolean);
  return words
    .map((word) => (word === word.toUpperCase() ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(" ");
}

function formatOptionLabel(value: any): string {
  if (!value) return "";
  return String(value)
    .trim()
    .split(/[_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function formatList(value: any): string {
  if (Array.isArray(value)) return value.map((item) => String(item ?? "").trim()).filter(Boolean).join(", ");
  if (typeof value === "string") return value.trim();
  return "";
}

function summarizePaymentOptions(options: any): string {
  const methods = Array.isArray(options?.methods) ? options.methods : [];
  return methods
    .flatMap((method: any) => {
      const label = typeof method?.label === "string" ? method.label.trim() : "";
      const providers = Array.isArray(method?.providers)
        ? method.providers
            .map((provider: any) => String(provider?.shortLabel || provider?.label || provider?.value || "").trim())
            .filter(Boolean)
        : [];
      if (label && providers.length > 0) return [`${label} (${providers.join(", ")})`];
      if (label) return [label];
      return providers;
    })
    .join(" · ");
}

function shippingSummary(policy: any): string {
  const parts: string[] = [];
  if (policy?.deliveryTime) parts.push(String(policy.deliveryTime));
  if (policy?.shippingCost !== undefined && policy?.shippingCost !== null) {
    const cost = Number(policy.shippingCost);
    parts.push(Number.isFinite(cost) && cost === 0 ? "Free delivery" : formatPrice(cost));
  }
  const regions = formatList(policy?.deliveryRegions);
  if (regions) parts.push(regions);
  const countries = formatList(policy?.supportedCountries);
  if (countries) parts.push(countries);
  return parts.join(" · ") || (policy?.description ? String(policy.description) : "");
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
  const [relatedItems, setRelatedItems] = useState<any[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(true);
  const [relatedError, setRelatedError] = useState("");
  const [paymentOptions, setPaymentOptions] = useState<any>(null);
  const [paymentLoading, setPaymentLoading] = useState(true);
  const [paymentError, setPaymentError] = useState("");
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
    return Array.from(new Set([...variantImages, ...productImages])).filter(Boolean);
  }, [product?.images, selectedVariant?.images]);

  useEffect(() => {
    setActiveImage(0);
    setQuantity(1);
  }, [product?.id]);

  const hasVariantSelection = variants.length > 0 && attributeKeys.length > 0;
  const needsVariantSelection = hasVariantSelection && !selectedVariant;
  const activePrice =
    selectedVariant?.price !== null && selectedVariant?.price !== undefined
      ? Number(selectedVariant.price)
      : Number(product?.price || 0);
  const activeStock = selectedVariant
    ? Number(selectedVariant.stock ?? 0)
    : hasVariantSelection
    ? 0
    : Number(product?.stock ?? 0);
  const activeSku = cleanSpecText(selectedVariant?.sku) || cleanSpecText(product?.sku) || null;
  const inStock = activeStock > 0 && !needsVariantSelection;
  const maxQuantity = Math.min(20, Math.max(1, activeStock || 1));
  const discountPercent = Number(product?.discountPercent) || 0;
  const showOriginalPrice = Number(product?.originalPrice) > Number(activePrice) ? product.originalPrice : null;
  const storeInfo = product?.store || {};
  const storeName = typeof storeInfo.name === "string" ? storeInfo.name.trim() : "";
  const storeHref = storeInfo.id || storeInfo.slug ? `/stores/${storeInfo.id || storeInfo.slug}` : null;
  const storeVerified = Boolean(storeInfo.verified);
  const storeLocation = typeof storeInfo.location === "string" ? storeInfo.location.trim() : "";
  const rating = Number(product?.averageRating ?? product?.rating ?? 0);
  const reviewCount = Number(product?.reviewCount ?? product?.numReviews ?? 0);
  const shippingPolicies = Array.isArray(product?.shippingPolicies) ? product.shippingPolicies : [];
  const returnPolicy = product?.returnPolicy && typeof product.returnPolicy === "object" ? product.returnPolicy : null;
  const refundPolicy = product?.refundPolicy && typeof product.refundPolicy === "object" ? product.refundPolicy : null;
  const warrantyPolicy = product?.warrantyPolicy && typeof product.warrantyPolicy === "object" ? product.warrantyPolicy : null;

  useEffect(() => {
    setQuantity((q) => Math.min(Math.max(1, q), maxQuantity));
  }, [maxQuantity]);

  useEffect(() => {
    let cancelled = false;
    async function loadPaymentOptions() {
      setPaymentLoading(true);
      setPaymentError("");
      try {
        const res = await apiFetch("/api/payments/options");
        if (!res.ok) throw new Error("Payment options request failed");
        const data = await res.json();
        if (!cancelled) setPaymentOptions(data);
      } catch (err) {
        console.error("Failed to load payment options:", err);
        if (!cancelled) {
          setPaymentOptions(null);
          setPaymentError("Payment options could not be loaded right now.");
        }
      } finally {
        if (!cancelled) setPaymentLoading(false);
      }
    }
    loadPaymentOptions();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!product?.id) {
      setRelatedLoading(false);
      return;
    }
    let cancelled = false;

    async function loadRelated() {
      setRelatedLoading(true);
      setRelatedError("");
      const seen = new Set<string>([product.id]);
      const collected: any[] = [];

      const appendProducts = (items: any[]) => {
        for (const item of items) {
          if (!item?.id || seen.has(item.id)) continue;
          seen.add(item.id);
          collected.push(item);
          if (collected.length >= 5) break;
        }
      };

      try {
        let categoryFailed = false;
        if (product.category) {
          const categoryParams = new URLSearchParams({
            category: String(product.category),
            excludeId: String(product.id),
            limit: "5",
            sortBy: "newest",
          });
          const categoryRes = await apiFetch(`/api/products?${categoryParams.toString()}`);
          if (categoryRes.ok) {
            const data = await categoryRes.json();
            appendProducts(Array.isArray(data.products) ? data.products : []);
          } else {
            categoryFailed = true;
          }
        }

        if (collected.length < 5) {
          const generalParams = new URLSearchParams({
            excludeId: String(product.id),
            limit: "10",
            sortBy: "newest",
          });
          const generalRes = await apiFetch(`/api/products?${generalParams.toString()}`);
          if (generalRes.ok) {
            const data = await generalRes.json();
            appendProducts(Array.isArray(data.products) ? data.products : []);
          } else if (!product.category || categoryFailed) {
            throw new Error("Related products request failed");
          }
        }

        if (!cancelled) setRelatedItems(collected.slice(0, 5));
      } catch (err) {
        console.error("Failed to load related products:", err);
        if (!cancelled) {
          setRelatedItems([]);
          setRelatedError("Related products could not be loaded right now.");
        }
      } finally {
        if (!cancelled) setRelatedLoading(false);
      }
    }

    loadRelated();
    return () => {
      cancelled = true;
    };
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
        <main className="ac-container state-box">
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
        <main className="ac-container state-box">
          <Package size={44} color="#a65d42" />
          <h2>Listing Unavailable</h2>
          <p>This product listing has been hidden or archived by the merchant.</p>
          <Link href="/products">Browse Active Products</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const shortDescription = typeof product.shortDescription === "string" ? product.shortDescription.trim() : "";
  const longDescription = typeof product.description === "string" ? product.description.trim() : "";

  const specificationsData: Record<string, string> = {};
  const pushSpec = (label: string, value: any) => {
    const text = cleanSpecText(value);
    const normalizedLabel = label.trim();
    if (!text || !normalizedLabel) return;
    const existing = Object.keys(specificationsData).find(
      (key) => key.toLowerCase() === normalizedLabel.toLowerCase()
    );
    if (existing) return;
    specificationsData[normalizedLabel] = text;
  };
  pushSpec("Brand", product.brand);
  pushSpec("Category", product.category);
  if (activeSku) pushSpec("SKU", activeSku);
  if (product.weight !== null && product.weight !== undefined && Number(product.weight) > 0) {
    pushSpec("Weight", `${Number(product.weight)} kg`);
  }
  if (product.dimensions && typeof product.dimensions === "object" && !Array.isArray(product.dimensions)) {
    const dims = product.dimensions as Record<string, any>;
    const dimParts: string[] = [];
    if (Number(dims.length) > 0) dimParts.push(`Length ${Number(dims.length)} cm`);
    if (Number(dims.width) > 0) dimParts.push(`Width ${Number(dims.width)} cm`);
    if (Number(dims.height) > 0) dimParts.push(`Height ${Number(dims.height)} cm`);
    if (dimParts.length > 0) pushSpec("Dimensions", dimParts.join(" · "));
  }
  if (product.specifications && typeof product.specifications === "object" && !Array.isArray(product.specifications)) {
    Object.entries(product.specifications as Record<string, any>).forEach(([key, value]) => {
      if (key === "shortDescription") return;
      pushSpec(formatSpecLabel(key), value);
    });
  }

  const imageBadge =
    product.campaignBadge ||
    (product.isBestSeller
      ? "BESTSELLER"
      : product.isFeatured
      ? "FEATURED"
      : discountPercent > 0
      ? `${discountPercent}% OFF`
      : null);

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    ...(product.category
      ? [{ label: product.category, href: `/products?category=${encodeURIComponent(product.category)}` }]
      : []),
    ...(storeHref && storeName ? [{ label: storeName, href: storeHref }] : []),
    { label: product.name, href: "" },
  ];

  const relatedCards = relatedItems;
  const policyDocuments = [returnPolicy, refundPolicy, warrantyPolicy].filter(Boolean);
  const paymentMethods = Array.isArray(paymentOptions?.methods) ? paymentOptions.methods : [];
  const paymentSecurityMessage =
    typeof paymentOptions?.security?.message === "string" ? paymentOptions.security.message.trim() : "";
  const paymentSummaryText = summarizePaymentOptions(paymentOptions);

  return (
    <div className="ac-pdp">
      <Navbar />

      <main>
        <div className="ac-container">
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
                {images[activeImage] ? (
                  <img
                    key={images[activeImage]}
                    className="main-image"
                    src={images[activeImage]}
                    alt={product.name}
                  />
                ) : (
                  <div className="main-image-empty" role="img" aria-label="No product images available">
                    <Package size={38} />
                    <span>No product images</span>
                  </div>
                )}
                {imageBadge && <span className="image-badge">{imageBadge}</span>}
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
              {images.length > 0 && (
                <>
                  <div className="thumbnail-list" aria-label="Product images">
                    {images.slice(0, 4).map((img, index) => (
                      <button
                        type="button"
                        key={`${img}-${index}`}
                        onClick={() => setImage(index)}
                        className={activeImage === index ? "thumbnail active" : "thumbnail"}
                        aria-label={`Show product image ${index + 1}`}
                      >
                        <img src={img} alt="" />
                      </button>
                    ))}
                  </div>
                  <div className="gallery-caption">
                    <span>{images.length} product {images.length === 1 ? "image" : "images"}</span>
                    <span>◇ &nbsp;View details</span>
                  </div>
                </>
              )}
            </div>

            <div className="pdp-product-info">
              {storeName && (
                <div className="seller-line">
                  Sold by {storeHref ? <Link href={storeHref}>{storeName}</Link> : <span>{storeName}</span>}
                  {storeVerified && (
                    <span className="verified">
                      <span className="verified-mark">✓</span> Verified seller
                    </span>
                  )}
                </div>
              )}
              <h1 id="productTitle">{product.name}</h1>
              <div className="rating-row">
                <span className="stars" aria-label={`${rating} out of 5 stars`}>
                  {"★".repeat(Math.max(0, Math.min(5, Math.round(rating))))}
                </span>
                <strong>{rating.toFixed(1)}</strong>
                <button type="button" onClick={() => setActiveTab("reviews")}>
                  {reviewCount} customer {reviewCount === 1 ? "review" : "reviews"}
                </button>
                {activeSku && (
                  <>
                    <span className="rating-meta">·</span>
                    <span className="rating-meta">SKU: {activeSku}</span>
                  </>
                )}
              </div>

              <div className="pdp-price-row">
                <span className="pdp-price">{formatPrice(activePrice)}</span>
                {showOriginalPrice && <span className="pdp-old-price">{formatPrice(showOriginalPrice)}</span>}
                {discountPercent > 0 && <span className="pdp-discount">{discountPercent}% OFF</span>}
              </div>
              <div className="tax-note">Price includes applicable product taxes. Delivery calculated at checkout.</div>

              {shortDescription && <p className="short-description">{shortDescription}</p>}

              {attributeKeys.length > 0 &&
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
                })}

              <div className={inStock ? "stock" : "stock out"}>
                <span className="stock-dot" />
                {needsVariantSelection
                  ? "Select a variant to check availability"
                  : inStock
                  ? `In stock — ready to order (${activeStock} available)`
                  : "Out of stock"}
              </div>

              <div className="purchase-controls">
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
                    <Heart size={19} strokeWidth={1.9} fill={wishlisted ? "currentColor" : "none"} />
                  </button>
                </div>
                <button className="buy-now" type="button" onClick={() => handleAddToCart(true)} disabled={!inStock || adding}>
                  Buy Now
                </button>
              </div>

              <div className="delivery-card">
                {shippingPolicies.map((policy: any) => {
                  const summary = shippingSummary(policy);
                  return (
                    <div className="delivery-item" key={`ship-${policy.id}`}>
                      <span className="delivery-icon"><Truck size={14} strokeWidth={1.8} /></span>
                      <span>
                        <strong>{policy.name || formatOptionLabel(policy.shippingMethod) || "Delivery"}</strong>
                        {summary && <small>{summary}</small>}
                      </span>
                    </div>
                  );
                })}
                {returnPolicy && (
                  <div className="delivery-item">
                    <span className="delivery-icon"><RotateCcw size={14} strokeWidth={1.8} /></span>
                    <span>
                      <strong>{returnPolicy.name || "Returns"}</strong>
                      <small>
                        {[returnPolicy.returnWindow, returnPolicy.returnConditions].filter(Boolean).join(" · ") ||
                          "Return policy details are available in the Delivery & returns section."}
                      </small>
                    </span>
                  </div>
                )}
                {shippingPolicies.length === 0 && !returnPolicy && (
                  <div className="delivery-item">
                    <span className="delivery-icon"><Truck size={14} strokeWidth={1.8} /></span>
                    <span>
                      <strong>Delivery &amp; returns</strong>
                      <small>The seller has not provided delivery or return information for this product yet.</small>
                    </span>
                  </div>
                )}
                <div className="delivery-item" aria-live="polite">
                  <span className="delivery-icon"><ShieldCheck size={14} strokeWidth={1.8} /></span>
                  <span>
                    <strong>Secure checkout</strong>
                    {paymentLoading && <small>Loading payment options…</small>}
                    {!paymentLoading && paymentError && <small>{paymentError}</small>}
                    {!paymentLoading && !paymentError && paymentSummaryText && <small>{paymentSummaryText}</small>}
                    {!paymentLoading && !paymentError && !paymentSummaryText && (
                      <small>No payment options are currently available.</small>
                    )}
                    {!paymentLoading && !paymentError && paymentSecurityMessage && (
                      <small>{paymentSecurityMessage}</small>
                    )}
                  </span>
                </div>
              </div>

              {storeName && (
                <div className="seller-card">
                  <div className="seller-avatar">
                    {extractCoverImage(storeInfo.logo) ? (
                      <img src={extractCoverImage(storeInfo.logo)} alt={storeName} />
                    ) : (
                      storeName.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="seller-details">
                    <strong>
                      {storeName} {storeVerified && <span className="verified-mark">✓</span>}
                    </strong>
                    {[product.category, storeLocation].filter(Boolean).length > 0 && (
                      <small>{[product.category, storeLocation].filter(Boolean).join(" · ")}</small>
                    )}
                  </div>
                  {storeHref && <Link className="seller-link" href={storeHref}>Visit store →</Link>}
                </div>
              )}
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
              {longDescription ? (
                <MarkdownDocument content={longDescription} className="product-description-markdown" />
              ) : (
                <p className="tab-empty-state">No detailed description has been provided for this product.</p>
              )}
            </div>

            <div className="tab-panel" id="panel-specifications" role="tabpanel" aria-labelledby="tab-specifications" hidden={activeTab !== "specifications"}>
              {Object.keys(specificationsData).length > 0 ? (
                <table className="spec-table">
                  <tbody>
                    {Object.entries(specificationsData).map(([key, value]) => (
                      <tr key={key}>
                        <td>{key}</td>
                        <td>{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="tab-empty-state">No specifications have been provided for this product.</p>
              )}
            </div>

            <div className="tab-panel" id="panel-delivery" role="tabpanel" aria-labelledby="tab-delivery" hidden={activeTab !== "delivery"}>
              <h3>Delivery information</h3>
              {shippingPolicies.length > 0 ? (
                <div className="policy-list">
                  {shippingPolicies.map((policy: any) => {
                    const regions = formatList(policy.deliveryRegions);
                    const countries = formatList(policy.supportedCountries);
                    const cost = Number(policy.shippingCost);
                    return (
                      <div className="policy-card" key={policy.id}>
                        <strong>{policy.name || formatOptionLabel(policy.shippingMethod) || "Shipping policy"}</strong>
                        <ul className="policy-details">
                          {policy.shippingMethod && (
                            <li><span>Method</span><span>{formatOptionLabel(policy.shippingMethod)}</span></li>
                          )}
                          {policy.deliveryTime && (
                            <li><span>Delivery time</span><span>{policy.deliveryTime}</span></li>
                          )}
                          {policy.shippingCost !== undefined && policy.shippingCost !== null && (
                            <li>
                              <span>Shipping cost</span>
                              <span>{Number.isFinite(cost) && cost === 0 ? "Free" : formatPrice(policy.shippingCost)}</span>
                            </li>
                          )}
                          {policy.freeShippingThreshold ? (
                            <li><span>Free delivery from</span><span>{formatPrice(policy.freeShippingThreshold)}</span></li>
                          ) : null}
                          {policy.processingTime && (
                            <li><span>Processing time</span><span>{policy.processingTime}</span></li>
                          )}
                          {regions && (
                            <li><span>Delivery regions</span><span>{regions}</span></li>
                          )}
                          {countries && (
                            <li><span>Countries served</span><span>{countries}</span></li>
                          )}
                          {policy.localPickup && (
                            <li><span>Local pickup</span><span>Available</span></li>
                          )}
                          {policy.cashOnDelivery && (
                            <li><span>Cash on delivery</span><span>Available</span></li>
                          )}
                          <li>
                            <span>Order tracking</span>
                            <span>{policy.trackingSupported ? "Supported" : "Not supported"}</span>
                          </li>
                        </ul>
                        {policy.description && <p className="policy-description">{policy.description}</p>}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="tab-empty-state">No delivery information has been provided by the seller.</p>
              )}

              <h3>Returns &amp; refunds</h3>
              {policyDocuments.length > 0 ? (
                <div className="policy-list">
                  {policyDocuments.map((policy: any) => (
                    <div className="policy-card policy-markdown-card" key={policy.id}>
                      {policy.content ? (
                        <MarkdownDocument content={policy.content} />
                      ) : (
                        <>
                          <strong>{policy.name}</strong>
                          <p>
                            {policy.description ||
                              policy.returnConditions ||
                              policy.conditions ||
                              policy.coverage ||
                              "Policy details have not been provided."}
                          </p>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="tab-empty-state">No return, refund, or warranty information has been provided by the seller.</p>
              )}

              <h3>Checkout &amp; payment</h3>
              {paymentLoading ? (
                <p className="tab-empty-state">Loading payment options…</p>
              ) : paymentError ? (
                <p className="tab-empty-state">{paymentError}</p>
              ) : paymentMethods.length > 0 ? (
                <div className="policy-list">
                  {paymentMethods.map((method: any, index: number) => {
                    const providers = Array.isArray(method?.providers)
                      ? method.providers
                          .map((provider: any) => String(provider?.shortLabel || provider?.label || provider?.value || "").trim())
                          .filter(Boolean)
                      : [];
                    return (
                      <div className="policy-card" key={method?.id || index}>
                        <strong>{method?.label || "Payment method"}</strong>
                        <ul className="policy-details">
                          {providers.length > 0 && (
                            <li><span>Supported providers</span><span>{providers.join(", ")}</span></li>
                          )}
                        </ul>
                        {paymentSecurityMessage && <p className="policy-description">{paymentSecurityMessage}</p>}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="tab-empty-state">No payment options are currently available.</p>
              )}
            </div>

            <div className="tab-panel" id="panel-reviews" role="tabpanel" aria-labelledby="tab-reviews" hidden={activeTab !== "reviews"}>
              <div className="review-wrap">
                <ReviewSection productId={product.id} />
              </div>
            </div>
          </section>
        </div>

        <section className="related-section" id="related" aria-labelledby="related-heading">
          <div className="ac-container">
            <div className="section-top">
              <div>
                <span className="eyebrow">Keep exploring</span>
                <h2 id="related-heading">You may also like</h2>
                <p>More discoveries from AfriCart sellers.</p>
              </div>
              <Link className="view-all" href="/products">View all products →</Link>
            </div>
            {relatedLoading ? (
              <div className="related-track" role="status" aria-label="Loading related products" aria-busy="true">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div className="related-skeleton" key={index} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                ))}
              </div>
            ) : relatedError ? (
              <p className="related-message" role="status">{relatedError}</p>
            ) : relatedCards.length > 0 ? (
              <div className="related-track" role="list" aria-label="Related products">
                {relatedCards.map((item) => (
                  <div className="related-slide" role="listitem" key={item.id}>
                    <ProductCard product={item} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="related-message" role="status">No related products are available right now.</p>
            )}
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
