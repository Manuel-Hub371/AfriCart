"use client";

import "./storefront.css";
import { useEffect, useState, use, useMemo, useRef, Suspense } from "react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";
import { BadgeCheck, Building2, CalendarDays, Globe2, Link2, Loader2, Mail, MapPin, MessageCircle, Package, Phone, Share2, ShoppingCart, SlidersHorizontal, Star, Store as StoreIcon, UserCheck, UserPlus } from "lucide-react";
import { MarkdownDocument } from "@/components/vendor/markdown-policy-editor";

function formatPrice(value: any): string {
  const amount = Number(value);
  return `GHâ‚µ ${Number.isFinite(amount) ? amount.toFixed(2) : "0.00"}`;
}

function getProductTag(product: any): string | null {
  if (product.isBestSeller) return "Bestseller";
  if (product.campaignBadge) return product.campaignBadge;
  if (product.campaignName) return product.campaignName;
  if (product.isFeatured) return "Featured";
  if (product.isDiscounted && Number(product.discountPercent) > 0) return `-${product.discountPercent}%`;
  return null;
}

function safeWebsiteUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const url = value.trim();
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function safeSocialUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const url = value.trim();
  return /^https?:\/\//i.test(url) ? url : null;
}

function StoreProductCard({ product, onToast }: { product: any; onToast: (message: string) => void }) {
  const router = useRouter();
  const primaryImage =
    extractCoverImage(product.images, product.name, product.brand) ||
    getCategoryFallbackImage(product.name, product.brand);
  const [imgSrc, setImgSrc] = useState(primaryImage);
  const [wishlisted, setWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setImgSrc(primaryImage);
  }, [primaryImage]);

  const inStock = product.stock === undefined || product.stock > 0;
  const tag = getProductTag(product);
  const stars = "â˜…".repeat(Math.max(0, Math.min(5, Math.round(Number(product.rating) || 0))));

  const handleWishlist = async () => {
    try {
      const res = wishlisted
        ? await apiFetch(`/api/wishlist/${product.id}`, { method: "DELETE" })
        : await apiFetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId: product.id }),
          });
      if (res.status === 401) {
        router.push("/auth/login");
        return;
      }
      if (res.ok) {
        setWishlisted(!wishlisted);
        onToast(wishlisted ? "Removed from wishlist" : "Saved to wishlist");
      } else {
        onToast("Could not update wishlist");
      }
    } catch {
      onToast("Could not update wishlist");
    }
  };

  const handleAddToCart = async () => {
    if (!inStock || adding) return;
    try {
      setAdding(true);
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
        window.dispatchEvent(new Event("cart:updated"));
        onToast(`${product.name} added to cart`);
      } else {
        onToast("Unable to add item to cart");
      }
    } catch {
      onToast("Unable to add item to cart");
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="product-card">
      <div className="product-image">
        <Link href={`/product/${product.id}`} aria-label={product.name}>
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={product.name}
              loading="lazy"
              onError={() => setImgSrc(getCategoryFallbackImage(product.name, product.brand))}
            />
          ) : null}
        </Link>
        {tag && <span className="product-tag">{tag}</span>}
        <button
          type="button"
          className={`wishlist${wishlisted ? " selected" : ""}`}
          onClick={handleWishlist}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        >
          {wishlisted ? "â™¥" : "â™¡"}
        </button>
      </div>
      <div className="product-info">
        <div className="product-category">{product.category || product.categoryName || "AfriCart"}</div>
        <h3>
          <Link href={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="rating">
          {stars || "New"}<span> ({product.numReviews || 0})</span>
        </div>
        <div className="product-bottom">
          <span className="price">{formatPrice(product.price)}</span>
          <button
            type="button"
            className="add-cart"
            onClick={handleAddToCart}
            disabled={!inStock || adding}
            aria-label={inStock ? `Add ${product.name} to cart` : `${product.name} is out of stock`}
          >
            <ShoppingCart aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

type StorefrontTab = "products" | "about" | "reviews" | "policies";
const STOREFRONT_TABS: StorefrontTab[] = ["products", "about", "reviews", "policies"];

function getTabFromHash(hash: string): StorefrontTab | null {
  const normalized = hash.replace("#", "").trim().toLowerCase();
  return STOREFRONT_TABS.includes(normalized as StorefrontTab) ? (normalized as StorefrontTab) : null;
}

function AboutStoreSection({ store, panelClass, hidden }: { store: any; panelClass: string; hidden: boolean }) {
  const location = store.businessAddress || [store.city, store.region, store.country].filter(Boolean).join(", ");
  const socialLinks = (store.socialLinks && typeof store.socialLinks === "object" ? store.socialLinks : {}) as Record<string, unknown>;
  const hasContactDetails = Boolean(store.contactEmail || store.contactPhone || location || store.website || Object.values(socialLinks).some((value) => safeSocialUrl(value)));
  const joinedDate = store.createdAt ? new Date(store.createdAt) : null;
  const joinedLabel = joinedDate && !Number.isNaN(joinedDate.getTime())
    ? joinedDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : null;

  return (
    <section id="about" className={`information-section store-tab-panel ${panelClass}`} role="tabpanel" aria-labelledby="store-tab-about" aria-hidden={hidden}>
      <div className="about-store-layout">
        <article className="about-store-card about-store-description">
          <div className="about-section-heading">
            <div className="eyebrow">The store story</div>
            <h2>About This Store</h2>
            <p>Learn more about the business, its products and the people behind this AfriCart store.</p>
          </div>
          <div className="about-description-content">
            {store.fullDescription ? <MarkdownDocument content={store.fullDescription} /> : <p className="about-empty">This store has not added an About description yet.</p>}
          </div>
        </article>

        <div className="about-store-sidebar">
          <section className="about-store-card about-info-card">
            <div className="about-card-heading"><h3>Contact Information</h3><p>Reach this store using the contact details they have provided.</p></div>
            <div className="about-info-list">
              {store.contactEmail && <div className="about-info-row"><span className="about-info-icon"><Mail size={15} /></span><div><span className="about-info-label">Email</span><a className="about-info-value" href={`mailto:${store.contactEmail}`}>{store.contactEmail}</a></div></div>}
              {store.contactPhone && <div className="about-info-row"><span className="about-info-icon"><Phone size={15} /></span><div><span className="about-info-label">Phone</span><a className="about-info-value" href={`tel:${store.contactPhone}`}>{store.contactPhone}</a></div></div>}
              {location && <div className="about-info-row"><span className="about-info-icon"><MapPin size={15} /></span><div><span className="about-info-label">Location</span><span className="about-info-value">{location}</span></div></div>}
              {safeWebsiteUrl(store.website) && <div className="about-info-row"><span className="about-info-icon"><Globe2 size={15} /></span><div><span className="about-info-label">Website</span><a className="about-info-value" href={safeWebsiteUrl(store.website)!} target="_blank" rel="noreferrer">{store.website}</a></div></div>}
              {Object.entries(socialLinks).map(([network, value]) => {
                const url = safeSocialUrl(value);
                if (!url) return null;
                return <div className="about-info-row" key={network}><span className="about-info-icon"><Link2 size={15} /></span><div><span className="about-info-label">{network}</span><a className="about-info-value" href={url} target="_blank" rel="noreferrer">Open {network}</a></div></div>;
              })}
              {!hasContactDetails && <p className="about-empty">No public contact details have been added yet.</p>}
            </div>
          </section>

          <section className="about-store-card about-info-card">
            <div className="about-card-heading"><h3>Business Information</h3><p>Public profile information shared by this store.</p></div>
            <div className="about-info-list">
              {store.businessName && <div className="about-info-row"><span className="about-info-icon"><Building2 size={15} /></span><div><span className="about-info-label">Business name</span><span className="about-info-value">{store.businessName}</span></div></div>}
              {store.businessType && <div className="about-info-row"><span className="about-info-icon"><StoreIcon size={15} /></span><div><span className="about-info-label">Business type</span><span className="about-info-value">{store.businessType}</span></div></div>}
              {store.category && <div className="about-info-row"><span className="about-info-icon"><Package size={15} /></span><div><span className="about-info-label">Category</span><span className="about-info-value">{store.category}</span></div></div>}
              {!store.businessName && !store.businessType && !store.category && <p className="about-empty">No public business information has been added yet.</p>}
            </div>
          </section>

          <section className="about-store-card about-info-card about-joined-card">
            <div className="about-info-row"><span className="about-info-icon"><CalendarDays size={15} /></span><div><span className="about-info-label">On AfriCart Since</span><span className="about-info-value">{joinedLabel || "Date unavailable"}</span></div></div>
          </section>
        </div>
      </div>
    </section>
  );
}

function StoreDetailsContent({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const storeId = resolvedParams.id;
  const router = useRouter();
  const searchParams = useSearchParams();

  const [store, setStore] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [isStartingChat, setIsStartingChat] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);
  const [toastMessage, setToastMessage] = useState("");
  const [activeTab, setActiveTab] = useState<StorefrontTab>("products");
  const [selectedPolicyKey, setSelectedPolicyKey] = useState("store");
  const lastHandledHashRef = useRef<string>("");

  useEffect(() => {
    async function fetchStore() {
      try {
        setIsLoading(true);
        const res = await apiFetch(`/api/stores/${storeId}`);
        if (!res.ok) throw new Error("Store not found");
        const data = await res.json();
        setStore(data);
        setFollowersCount(data.followerCount ?? 0);
        setIsFollowing(Boolean(data.isFollowing));
      } catch (err: any) {
        setError(err.message || "Failed to load store details");
      } finally {
        setIsLoading(false);
      }
    }
    fetchStore();
  }, [storeId]);

  useEffect(() => {
    if (store?.name) {
      document.title = `${store.name} | AfriCart`;
    }
  }, [store?.name]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(""), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const syncTabFromLocation = () => {
      const hashTab = getTabFromHash(window.location.hash);
      if (hashTab) {
        setActiveTab(hashTab);
        return;
      }
      const tabParam = searchParams?.get("tab");
      setActiveTab(getTabFromHash(tabParam ? `#${tabParam}` : "") || "products");
    };

    syncTabFromLocation();
    window.addEventListener("hashchange", syncTabFromLocation);
    window.addEventListener("popstate", syncTabFromLocation);
    return () => {
      window.removeEventListener("hashchange", syncTabFromLocation);
      window.removeEventListener("popstate", syncTabFromLocation);
    };
  }, [searchParams]);

  useEffect(() => {
    if (!store) return;
    const hashTab = getTabFromHash(window.location.hash);
    const tabParam = searchParams?.get("tab");
    const paramTab = getTabFromHash(tabParam ? `#${tabParam}` : "");
    const requestedTab = hashTab || paramTab;
    if (!requestedTab) return;
    const marker = `${window.location.pathname}${window.location.search}#${requestedTab}`;
    if (lastHandledHashRef.current === marker) return;
    lastHandledHashRef.current = marker;
    const timer = window.setTimeout(() => {
      const target = document.getElementById(requestedTab);
      if (target && window.matchMedia("(max-width: 760px)").matches) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [activeTab, searchParams, store]);

  const handleTabSelect = (tab: StorefrontTab) => {
    setActiveTab(tab);
    if (typeof window === "undefined") return;
    const nextUrl = `${window.location.pathname}${window.location.search}#${tab}`;
    window.history.pushState(null, "", nextUrl);
    lastHandledHashRef.current = nextUrl;
  };

  useEffect(() => {
    setVisibleCount(6);
  }, [searchQuery, selectedCategory, sortBy, minPrice, maxPrice, inStockOnly, onSaleOnly, storeId]);

  useEffect(() => {
    setSelectedPolicyKey("store");
  }, [storeId]);

  const showToast = (message: string) => setToastMessage(message);

  const handleFollowToggle = async () => {
    if (!store?.id) return;
    try {
      const res = await apiFetch(`/api/stores/${store.id}/follow`, { method: "POST" });
      if (res.status === 401) {
        router.push("/auth/login");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setIsFollowing(data.isFollowing);
        setFollowersCount(data.followerCount);
        showToast(data.isFollowing ? `Following ${store.name}` : `Unfollowed ${store.name}`);
      } else {
        showToast("Could not update follow status");
      }
    } catch {
      showToast("Could not update follow status");
    }
  };

  const handleMessageStore = async () => {
    if (!store?.id) return;
    try {
      setIsStartingChat(true);
      const res = await apiFetch("/api/messaging/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId: store.id }),
      });
      if (res.ok) {
        const conv = await res.json();
        router.push(`/profile/messages?conversationId=${conv.id}`);
      } else {
        router.push("/auth/login");
      }
    } catch {
      showToast("Could not start conversation");
    } finally {
      setIsStartingChat(false);
    }
  };

  const handleShareStore = async () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Store link copied to clipboard");
        return;
      } catch {
        showToast(window.location.href);
        return;
      }
    }
    showToast(window.location.href);
  };

  const products = useMemo(() => (Array.isArray(store?.products) ? store.products : []), [store]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach((p: any) => {
      const cat = p.category || p.categoryName;
      if (cat) counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [products]);

  const categories = useMemo(() => Object.keys(categoryCounts).sort(), [categoryCounts]);

  const minPriceNumber = minPrice === "" ? null : Number(minPrice);
  const maxPriceNumber = maxPrice === "" ? null : Number(maxPrice);
  const invalidPriceRange =
    (minPriceNumber !== null && !Number.isFinite(minPriceNumber)) ||
    (maxPriceNumber !== null && !Number.isFinite(maxPriceNumber)) ||
    (minPriceNumber !== null && maxPriceNumber !== null && minPriceNumber > maxPriceNumber);

  const clearProductFilters = () => {
    setSelectedCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setOnSaleOnly(false);
  };

  const activeFilterCount = [
    selectedCategory !== "all",
    minPrice !== "",
    maxPrice !== "",
    inStockOnly,
    onSaleOnly,
  ].filter(Boolean).length;

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products
      .filter((p: any) => {
        if (query) {
          const matchName = p.name?.toLowerCase().includes(query);
          const matchDesc = p.description?.toLowerCase().includes(query);
          if (!matchName && !matchDesc) return false;
        }
        if (selectedCategory !== "all" && p.category !== selectedCategory && p.categoryName !== selectedCategory) {
          return false;
        }
        const price = Number(p.price);
        if (minPriceNumber !== null && (!Number.isFinite(price) || price < minPriceNumber)) return false;
        if (maxPriceNumber !== null && (!Number.isFinite(price) || price > maxPriceNumber)) return false;
        if (inStockOnly && !(p.stock === undefined || Number(p.stock) > 0)) return false;
        if (onSaleOnly && !(p.isDiscounted || Number(p.discountPercent) > 0)) return false;
        return true;
      })
      .sort((a: any, b: any) => {
        if (sortBy === "price_low") return Number(a.price) - Number(b.price);
        if (sortBy === "price_high") return Number(b.price) - Number(a.price);
        if (sortBy === "name") return String(a.name).localeCompare(String(b.name));
        return (
          Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) ||
          Number(b.rating || 0) - Number(a.rating || 0)
        );
      });
  }, [products, searchQuery, selectedCategory, sortBy, minPriceNumber, maxPriceNumber, inStockOnly, onSaleOnly]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  if (isLoading) {
    return (
      <div className="ac-storefront min-h-screen flex flex-col justify-between">
        <Navbar />
        <div className="state-box flex-1 flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin" />
          <h2>Loading Storefront...</h2>
          <p>Fetching products and vendor details</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="ac-storefront min-h-screen flex flex-col justify-between">
        <Navbar />
        <div className="state-box flex-1 flex flex-col items-center justify-center">
          <StoreIcon className="w-12 h-12 opacity-40" />
          <h2>Store Not Found</h2>
          <p>The requested store profile does not exist or has been removed from the marketplace.</p>
          <Link href="/products">Browse Marketplace</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isBannerUrl = Boolean(
    store.banner &&
      (store.banner.startsWith("http") || store.banner.startsWith("/") || store.banner.startsWith("data:image/"))
  );
  const isLogoUrl = Boolean(
    store.logo &&
      (store.logo.startsWith("http") || store.logo.startsWith("/") || store.logo.startsWith("data:image/"))
  );

  const joinedYear = store.createdAt ? new Date(store.createdAt).getFullYear() : new Date().getFullYear();
  const shippingPolicy = store.activeShippingPolicy || null;
  const returnPolicy = store.activeReturnPolicy || null;
  const refundPolicy = store.activeRefundPolicy || null;
  const warrantyPolicy = store.activeWarrantyPolicy || null;
  const assignedStorePolicy = store.currentStorePolicy || store.assignedStorePolicy || null;
  const privacyPolicy = store.currentPrivacyPolicy || store.assignedPrivacyPolicy || null;
  const supportEmail = store.supportEmail || store.contactEmail || null;
  const supportPhone = store.supportPhone || store.contactPhone || null;

  const policyItems = [
    {
      title: "Delivery Information",
      text: shippingPolicy?.deliveryTime
        ? [shippingPolicy.shippingMethod, shippingPolicy.deliveryTime, shippingPolicy.processingTime && `Processing: ${shippingPolicy.processingTime}`]
            .filter(Boolean)
            .join(" Â· ")
        : store.shippingPolicy || "Delivery options and fees are confirmed at checkout.",
    },
    {
      title: "Returns and Exchanges",
      text: returnPolicy?.returnWindow
        ? `Returns accepted within ${returnPolicy.returnWindow}. ${returnPolicy.returnConditions || ""}`.trim()
        : store.returnPolicy || "Returns and exchanges are subject to the seller's published policy.",
    },
    {
      title: "Product Availability",
      text: "All items are subject to availability. Stock levels are updated as orders are placed.",
    },
    {
      title: "Customer Support",
      text:
        supportEmail || supportPhone
          ? `Contact ${supportEmail || supportPhone} or use the message button above for order enquiries.`
          : "Message this shop directly from the storefront for order and product enquiries.",
    },
    ...(refundPolicy || store.refundPolicy
      ? [
          {
            title: refundPolicy?.name || "Refund Policy",
            text: refundPolicy?.eligibilityPeriod
              ? `Eligible within ${refundPolicy.eligibilityPeriod}. ${refundPolicy.description || ""}`.trim()
              : store.refundPolicy || "",
          },
        ]
      : []),
    ...(warrantyPolicy
      ? [
          {
            title: warrantyPolicy.name || "Warranty Policy",
            text: [warrantyPolicy.warrantyType, warrantyPolicy.warrantyDuration && `Duration: ${warrantyPolicy.warrantyDuration}`, warrantyPolicy.coverage]
              .filter(Boolean)
              .join(" Â· "),
          },
        ]
      : []),
    ...(privacyPolicy || store.privacyPolicy
      ? [{ title: "Privacy", text: privacyPolicy?.description || store.privacyPolicy || "" }]
      : []),
  ].filter((item) => Boolean(item.text));

  const policyDocuments = [
    {
      key: "store",
      title: "Store Policy",
      content: assignedStorePolicy?.content || null,
      legacyItems: assignedStorePolicy ? [] : policyItems.filter((item) => !["Refund Policy", "Warranty Policy", "Privacy"].includes(item.title)),
    },
    {
      key: "privacy",
      title: "Privacy Policy",
      content: privacyPolicy?.content || null,
      legacyItems: privacyPolicy?.content ? [] : policyItems.filter((item) => item.title === "Privacy"),
    },
    {
      key: "refund",
      title: "Refund Policy",
      content: refundPolicy?.content || null,
      legacyItems: refundPolicy?.content ? [] : policyItems.filter((item) => item.title === "Refund Policy" || item.title === refundPolicy?.name),
    },
    {
      key: "warranty",
      title: "Warranty Policy",
      content: warrantyPolicy?.content || null,
      legacyItems: warrantyPolicy?.content ? [] : policyItems.filter((item) => item.title === "Warranty Policy" || item.title === warrantyPolicy?.name),
    },
    {
      key: "return",
      title: "Return Policy",
      content: returnPolicy?.content || null,
      legacyItems: returnPolicy?.content ? [] : policyItems.filter((item) => item.title === "Returns and Exchanges"),
    },
  ];
  const selectedPolicy = policyDocuments.find((policy) => policy.key === selectedPolicyKey) || policyDocuments[0];

  const storeRating = store.numReviews > 0 ? Number(store.rating).toFixed(1) : "0.0";
  const productCount = store.productCount ?? products.length;
  const reviews = Array.isArray(store.reviews) ? store.reviews : [];
  const panelState = (tab: StorefrontTab) => (activeTab === tab ? "active" : "inactive");
  const panelHidden = (tab: StorefrontTab) => activeTab !== tab;
  const tabId = (tab: StorefrontTab) => `store-tab-${tab}`;
  const panelId = (tab: StorefrontTab) => `store-panel-${tab}`;

  return (
    <div className={`ac-storefront tab-${activeTab} min-h-screen flex flex-col justify-between`}>
      <Navbar />

      <main className="flex-1 pb-16">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <Link href="/stores">Shops</Link> / <span>{store.name}</span>
          </nav>

          <div className="store-cover">
            {isBannerUrl ? (
              <img
                src={store.banner}
                alt={`${store.name} cover`}
                style={{ objectPosition: store.bannerPosition || "center" }}
              />
            ) : null}
          </div>
        </div>

        <div className="container">
          <div className="store-profile">
            <div className="store-identity">
            <div className="store-avatar">
              {isLogoUrl ? <img src={store.logo} alt={`${store.name} logo`} /> : store.name?.[0] || "S"}
            </div>
            <div className="store-details">
              <div className="store-name-row">
                <h1>{store.name}</h1>
                {store.verified && (
                  <span className="verified verified-icon" title="Verified Seller" aria-label="Verified Seller">
                    <BadgeCheck aria-hidden="true" />
                  </span>
                )}
              </div>
              <p className="store-description store-description-desktop">
                {store.shortDescription || store.description || "Thoughtfully selected goods, delivered across Ghana with care."}
              </p>
              <div className="store-mobile-rating" aria-label={`Rated ${storeRating} out of 5`}>
                <Star aria-hidden="true" />
                <strong>{storeRating}</strong>
                <span>({store.numReviews || 0} reviews)</span>
              </div>
              <p className="store-description store-description-mobile">
                {store.shortDescription || store.description || "Thoughtfully selected goods, delivered across Ghana with care."}
              </p>
              <div className="store-mobile-meta" aria-label="Store information">
                <span className="store-mobile-location"><MapPin aria-hidden="true" /><strong>{store.location || "Accra, Ghana"}</strong></span>
                <span><Package aria-hidden="true" /><strong>{productCount}</strong> Products</span>
                <span><CalendarDays aria-hidden="true" /><strong>{joinedYear}</strong></span>
              </div>
              <div className="store-meta legacy-meta">
                <span>âŒ– <strong>{store.location || "Accra, Ghana"}</strong></span>
                <span>â˜… <strong>{storeRating}</strong> ({store.numReviews || 0} reviews)</span>
                <span><strong>{productCount}</strong> Products</span>
                <span>On AfriCart since <strong>{joinedYear}</strong></span>
              </div>
              <div className="store-meta store-meta-modern" aria-label="Store information">
                {store.location && <span><MapPin aria-hidden="true" /><strong>{store.location}</strong></span>}
                {store.numReviews > 0 && <span><Star aria-hidden="true" /><strong>{storeRating}</strong> <em>({store.numReviews} reviews)</em></span>}
                {productCount !== undefined && <span><Package aria-hidden="true" /><strong>{productCount}</strong> <em>Products</em></span>}
                {joinedYear && <span><CalendarDays aria-hidden="true" /><em>Member since</em> <strong>{joinedYear}</strong></span>}
              </div>
            </div>
            </div>
            <div className="store-actions">
              <button type="button" className="btn btn-primary" onClick={handleFollowToggle}>
                {isFollowing ? <UserCheck aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
                {isFollowing ? "âœ“ Following" : "+ Follow Shop"}
              </button>
              <button type="button" className="btn btn-outline" onClick={handleShareStore}>
                <Share2 aria-hidden="true" />
                â†— Share
              </button>
              <button type="button" className="btn btn-outline" onClick={handleMessageStore} disabled={isStartingChat}>
                <MessageCircle aria-hidden="true" />
                Message
              </button>
            </div>
          </div>

          <nav className="store-nav" aria-label="Store sections">
            <div className="store-nav-inner" role="tablist" aria-label="Storefront sections">
              <a
                id={tabId("products")}
                href="#products"
                role="tab"
                aria-selected={activeTab === "products"}
                aria-controls={panelId("products")}
                tabIndex={activeTab === "products" ? 0 : -1}
                className={activeTab === "products" ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  handleTabSelect("products");
                }}
              >
                All Products
              </a>
              <a
                id={tabId("about")}
                href="#about"
                role="tab"
                aria-selected={activeTab === "about"}
                aria-controls={panelId("about")}
                tabIndex={activeTab === "about" ? 0 : -1}
                className={activeTab === "about" ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  handleTabSelect("about");
                }}
              >
                About Shop
              </a>
              <a
                id={tabId("reviews")}
                href="#reviews"
                role="tab"
                aria-selected={activeTab === "reviews"}
                aria-controls={panelId("reviews")}
                tabIndex={activeTab === "reviews" ? 0 : -1}
                className={activeTab === "reviews" ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  handleTabSelect("reviews");
                }}
              >
                Reviews ({store.numReviews || 0})
              </a>
              <a
                id={tabId("policies")}
                href="#policies"
                role="tab"
                aria-selected={activeTab === "policies"}
                aria-controls={panelId("policies")}
                tabIndex={activeTab === "policies" ? 0 : -1}
                className={activeTab === "policies" ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  handleTabSelect("policies");
                }}
              >
                Store Policies
              </a>
            </div>
          </nav>

          <section
            id="products"
            className={`store-tab-panel ${panelState("products")}`}
            role="tabpanel"
            aria-labelledby={tabId("products")}
            aria-hidden={panelHidden("products")}
          >
            <div className="store-content">
              <aside className={`sidebar filter-sidebar ac-sticky-filter-sidebar${mobileFiltersOpen ? " is-open" : ""}`} aria-label="Filter Products">
                <div className="filter-sidebar-header">
                  <h3>Filter Products</h3>
                  <button type="button" className="filter-close" onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">×</button>
                </div>

                <div className="filter-group">
                  <div className="filter-group-title">Category</div>
                  <div className="filter-category-list">
                    <button type="button" className={selectedCategory === "all" ? "active" : ""} onClick={() => setSelectedCategory("all")}>
                      <span>All Products</span><small>{products.length}</small>
                    </button>
                    {categories.map((cat) => (
                      <button key={cat} type="button" className={selectedCategory === cat ? "active" : ""} onClick={() => setSelectedCategory(cat)}>
                        <span>{cat}</span><small>{categoryCounts[cat]}</small>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="filter-group">
                  <div className="filter-group-title">Price range</div>
                  <div className="price-filter-fields">
                    <label><span>Minimum</span><input type="number" min="0" inputMode="decimal" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="GH₵ 0" aria-label="Minimum price" /></label>
                    <label><span>Maximum</span><input type="number" min="0" inputMode="decimal" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="GH₵ 999" aria-label="Maximum price" /></label>
                  </div>
                  {invalidPriceRange && <p className="filter-error">Enter a valid minimum and maximum price.</p>}
                </div>

                <div className="filter-group">
                  <div className="filter-group-title">Availability</div>
                  <label className="filter-check"><input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} /><span>In Stock</span></label>
                </div>

                <div className="filter-group">
                  <div className="filter-group-title">Offers</div>
                  <label className="filter-check"><input type="checkbox" checked={onSaleOnly} onChange={(e) => setOnSaleOnly(e.target.checked)} /><span>On Sale</span></label>
                </div>

                <div className="filter-sidebar-actions">
                  <button type="button" className="filter-clear" onClick={clearProductFilters}>Clear All</button>
                  <button type="button" className="filter-apply" onClick={() => setMobileFiltersOpen(false)}>Apply Filters</button>
                </div>
              </aside>

              <div>
                <div className="mobile-category-tabs">
                  <button
                    type="button"
                    className={selectedCategory === "all" ? "active" : ""}
                    onClick={() => setSelectedCategory("all")}
                  >
                    All Products
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={selectedCategory === cat ? "active" : ""}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="catalogue-header">
                  <div>
                    <div className="eyebrow">The {store.name} collection</div>
                    <h2>Shop all products</h2>
                    <p>Discover the latest pieces from this store.</p>
                  </div>
                  <div className="catalogue-controls">
                    <button type="button" className="mobile-filter-button" onClick={() => setMobileFiltersOpen(true)} aria-label="Filter products">
                      <SlidersHorizontal aria-hidden="true" />
                      Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                    </button>
                    <input
                      type="text"
                      placeholder="Search this shop..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Search this shop"
                    />
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort products">
                      <option value="featured">Featured</option>
                      <option value="price_low">Price: Low to High</option>
                      <option value="price_high">Price: High to Low</option>
                      <option value="name">Name: A-Z</option>
                    </select>
                  </div>
                </div>

                {visibleProducts.length > 0 ? (
                  <div className="products">
                    {visibleProducts.map((product: any) => (
                      <StoreProductCard key={product.id} product={product} onToast={showToast} />
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    No products match your search in this shop. Try another keyword or category.
                  </div>
                )}

                {visibleCount < filteredProducts.length && (
                  <button
                    type="button"
                    className="btn btn-outline load-more"
                    onClick={() => setVisibleCount((count) => count + 6)}
                  >
                    Load More Products
                  </button>
                )}
              </div>
            </div>
          </section>

          <AboutStoreSection store={store} panelClass={panelState("about")} hidden={panelHidden("about")} />

          <section
            id="about-legacy"
            className={`information-section store-tab-panel ${panelState("about")}`}
            role="tabpanel"
            aria-labelledby={tabId("about")}
            aria-hidden="true"
            style={{ display: "none" }}
          >
            <div className="information-grid single-column">
              <div>
                <div className="eyebrow">Our story</div>
                <h2>About {store.name}</h2>
                <div>
                  <MarkdownDocument content={store.fullDescription || store.description || "Welcome to our storefront on AfriCart. We offer carefully selected products and dependable delivery across Ghana."} />
                </div>
                {store.businessName && (
                  <p><strong>Business:</strong> {store.businessName}{store.businessType ? ` ï¿½ï¿½ ${store.businessType}` : ""}</p>
                )}
                {store.businessAddress && (
                  <p><strong>Location:</strong> {store.businessAddress}</p>
                )}
                <p><strong>Location:</strong> {store.location || "Accra, Ghana"}</p>
                <p><strong>Seller status:</strong> {store.verified ? "Verified Seller" : "Independent Seller"}</p>
                <p><strong>Response time:</strong> {store.responseTime || "Usually within 24 hours"}</p>
                <p><strong>Member since:</strong> {joinedYear}</p>
              </div>
            </div>
          </section>

          <section
            id="policies"
            className={`information-section store-tab-panel ${panelState("policies")}`}
            role="tabpanel"
            aria-labelledby={tabId("policies")}
            aria-hidden={panelHidden("policies")}
          >
            <div className="policy-page-heading">
              <div className="eyebrow">Shopping with confidence</div>
              <h2>Store Policies</h2>
              <p>Important information about shopping with this store.</p>
            </div>

            <div className="policy-layout">
              <aside className="policy-sidebar" aria-label="Policy Documents">
                <h3>Policy Documents</h3>
                <nav className="policy-sidebar-nav">
                  {policyDocuments.map((policy) => (
                    <button
                      key={policy.key}
                      type="button"
                      className={selectedPolicy?.key === policy.key ? "active" : ""}
                      onClick={() => setSelectedPolicyKey(policy.key)}
                      aria-current={selectedPolicy?.key === policy.key ? "page" : undefined}
                    >
                      {policy.title}
                    </button>
                  ))}
                </nav>
              </aside>

              <article className="policy-document-shell" aria-live="polite">
                <header className="policy-document-header">
                  <div className="policy-document-label">{store.name} · Store Documentation</div>
                  <h2>{selectedPolicy.title}</h2>
                </header>

                <div className="policy-document-content">
                  {selectedPolicy.content ? (
                    <MarkdownDocument content={selectedPolicy.content} />
                  ) : selectedPolicy.legacyItems.length > 0 ? (
                    selectedPolicy.legacyItems.map((item, index) => (
                      <section key={`${item.title}-${index}`} className="policy-legacy-section">
                        <h3>{item.title}</h3>
                        <MarkdownDocument content={item.text} />
                      </section>
                    ))
                  ) : (
                    <div className="policy-empty-state">This store has not published a {selectedPolicy.title.toLowerCase()} yet.</div>
                  )}
                </div>
              </article>
            </div>
          </section>

          <section
            id="reviews"
            className={`information-section store-tab-panel ${panelState("reviews")}`}
            role="tabpanel"
            aria-labelledby={tabId("reviews")}
            aria-hidden={panelHidden("reviews")}
          >
            <div className="eyebrow">Customer feedback</div>
            <h2>Reviews from {store.name} customers</h2>
            <div className="review-summary">
              <div className="review-score">{storeRating}</div>
              <div>
                <div className="rating">{"ï¿½~.".repeat(Math.max(0, Math.min(5, Math.round(Number(store.rating) || 0))))}</div>
                <p>Based on {store.numReviews || 0} customer reviews</p>
              </div>
            </div>
            {reviews.length > 0 ? (
              reviews.map((rev: any) => (
                <article key={rev.id} className="review-card">
                  <strong>{rev.customerName || "Customer"}</strong>
                  <div className="rating">{"ï¿½~.".repeat(Math.max(0, Math.min(5, Math.round(Number(rev.rating) || 0))))}</div>
                  <p>{rev.comment}</p>
                  <p>{rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ""}</p>
                </article>
              ))
            ) : (
              <div className="empty-state">No customer reviews yet. Be the first to shop and leave a review.</div>
            )}
          </section>
        </div>
      </main>

      <Footer />
      <div className={`toast${toastMessage ? " show" : ""}`} role="status" aria-live="polite">
        {toastMessage}
      </div>
    </div>
  );
}

export default function StoreDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-500 font-bold">Loading Store Details...</div>}>
      <StoreDetailsContent params={params} />
    </Suspense>
  );
}


