"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/context";
import { apiFetch } from "@/lib/api/client";
import { Bell } from "lucide-react";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";
import "./profile-dashboard.css";

interface DashboardData {
  stats: {
    totalOrders: number;
    wishlistCount: number;
    reviewCount: number;
    totalSpend: number;
  };
  recentOrders: any[];
  featuredProducts: {
    id: string;
    name: string;
    price: number;
    rating: number;
    image: string;
    stock: number;
  }[];
}

function formatMoney(amount: number) {
  return `GH?${Number(amount || 0).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatCompactMoney(amount: number) {
  return `GH?${Number(amount || 0).toLocaleString("en-GH", { maximumFractionDigits: 0 })}`;
}

function statusLabel(status: string) {
  const s = String(status || "").toUpperCase();
  if (s === "DELIVERED") return { text: "Delivered", cls: "delivered" };
  if (s === "SHIPPED") return { text: "In Transit", cls: "transit" };
  if (s === "CANCELLED") return { text: "Cancelled", cls: "cancelled" };
  return { text: "Processing", cls: "processing" };
}

function ratingStars(rating: number) {
  const full = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return "?????".slice(0, full) + "?????".slice(0, 5 - full);
}

export default function DashboardPage() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [data, setData] = useState<DashboardData | null>(null);
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, wishlistRes, notifRes] = await Promise.all([
        apiFetch("/api/profile/dashboard"),
        apiFetch("/api/wishlist"),
        apiFetch("/api/notifications"),
      ]);
      if (!dashRes.ok) {
        const d = await dashRes.json().catch(() => ({}));
        throw new Error(d.error ?? "Failed to load dashboard");
      }
      setData(await dashRes.json());
      if (wishlistRes.ok) {
        const w = await wishlistRes.json().catch(() => []);
        setWishlistItems(Array.isArray(w) ? w : []);
      } else {
        setWishlistItems([]);
      }
      if (notifRes.ok) {
        const n = await notifRes.json().catch(() => []);
        const items = Array.isArray(n) ? n : n.notifications || [];
        setUnreadCount(items.filter((item: any) => !item.isRead).length);
      } else {
        setUnreadCount(0);
      }
    } catch (e: any) {
      setError(e.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
      setIsLoggingOut(false);
    }
  };

  const handleAddToCart = async (productId: string) => {
    setAddingToCart(productId);
    try {
      await apiFetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      window.dispatchEvent(new CustomEvent("cart:updated"));
    } catch {
      // silently fail
    } finally {
      setAddingToCart(null);
    }
  };

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/products?query=${encodeURIComponent(q)}` : "/products");
  };

  const displayName = user?.firstName ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}` : "Customer";
  const initials = `${user?.firstName?.[0] || "C"}${user?.lastName?.[0] || ""}`.toUpperCase();
  const isNonVendor = !!user && !user.roles?.includes("VENDOR") && !user.roles?.includes("ADMIN");

  const navMain = [
    { href: "/profile", icon: "?", label: "Dashboard" },
    { href: "/profile/orders", icon: "?", label: "My Orders" },
    { href: "/profile/wishlist", icon: "?", label: "Wishlist" },
    { href: "/profile/messages", icon: "?", label: "Messages" },
    { href: "/profile/reviews", icon: "?", label: "My Reviews" },
  ];
  const navSettings = [
    { href: "/profile/addresses", icon: "?", label: "Addresses" },
    { href: "/profile/payments", icon: "?", label: "Payment Methods" },
    { href: "/profile/notifications", icon: <Bell size={16} />, label: "Notifications" },
    { href: "/profile/settings", icon: "?", label: "Settings" },
    ...(isNonVendor ? [{ href: "/profile/become-vendor", icon: "??", label: "Become a Vendor" }] : []),
  ];

  const recentOrders = (data?.recentOrders || []).slice(0, 3);
  const recommended = (data?.featuredProducts || []).slice(0, 4);
  const wishlistPreview = wishlistItems.slice(0, 2);

  return (
    <div className="ac-customer-dashboard">
      <div className={sidebarOpen ? "sidebar-overlay open" : "sidebar-overlay"} onClick={() => setSidebarOpen(false)} />

      <aside className={sidebarOpen ? "sidebar open" : "sidebar"}>
        <Link href="/" className="logo" onClick={() => setSidebarOpen(false)}>
          <div className="logo-mark">A</div>
          <div className="logo-name">Afri<span>Cart</span></div>
        </Link>

        <div className="profile">
          <div className="avatar">
            {user?.avatar ? <img src={user.avatar} alt={displayName} /> : initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="profile-name">{displayName}</div>
            <div className="profile-email">{user?.email || "customer@africart.com"}</div>
          </div>
        </div>

        <div className="nav-heading">My Account</div>
        <nav className="navigation">
          {navMain.map((item) => (
            <Link key={item.href} href={item.href} className={pathname === item.href ? "nav-link active" : "nav-link"} onClick={() => setSidebarOpen(false)}>
              <span className="nav-icon">{item.icon}</span> {item.label}
            </Link>
          ))}
        </nav>

        <div className="nav-heading">Account Settings</div>
        <nav className="navigation">
          {navSettings.map((item) => (
            <Link key={item.href} href={item.href} className={pathname === item.href ? "nav-link active" : "nav-link"} onClick={() => setSidebarOpen(false)}>
              <span className="nav-icon">{item.icon}</span> {item.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button type="button" className="nav-link signout" onClick={handleLogout} disabled={isLoggingOut}>
            <span className="nav-icon">?</span> {isLoggingOut ? "Signing Out..." : "Sign Out"}
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="mobile-topbar">
          <button type="button" className="menu-btn" aria-label="Open menu" onClick={() => setSidebarOpen(true)}>?</button>
          <div className="breadcrumb">Home / <span>My Account</span></div>
          <Link href="/profile/notifications" className="header-btn" aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}>
            <Bell size={16} />
            {unreadCount > 0 && <span className="notification-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>}
          </Link>
        </div>

        <header className="header">
          <div className="breadcrumb">Home / <span>My Account</span></div>
          <div className="header-right">
            <form className="search" onSubmit={onSearch}>
              <span aria-hidden="true">?</span>
              <input type="search" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
            </form>
            <Link href="/profile/messages" className="header-btn" aria-label="Messages">?</Link>
            <Link href="/profile/notifications" className="header-btn" aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}>
              <Bell size={16} />
              {unreadCount > 0 && <span className="notification-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>}
            </Link>
            <Link href="/profile/settings" className="header-btn" aria-label="Account settings">?</Link>
          </div>
        </header>

        <section className="page-intro">
          <div>
            <h1>My Account</h1>
            <p>Welcome back, {user?.firstName || "there"}. Here&apos;s an overview of your account.</p>
          </div>
          <Link href="/profile/settings" className="edit-profile">Edit Profile</Link>
        </section>

        {error && <div className="empty-note" style={{ marginBottom: 20 }}>{error} <button type="button" className="text-link" onClick={fetchDashboard} style={{ background: "none", border: 0, cursor: "pointer" }}>Retry</button></div>}

        <section className="summary-grid">
          <div className="summary-card">
            <div className="summary-top"><span className="summary-label">Total Orders</span><span className="summary-icon">?</span></div>
            <div className="summary-value">{loading ? "?" : (data?.stats.totalOrders ?? 0)}</div>
            <div className="summary-description">All your purchases</div>
          </div>
          <div className="summary-card">
            <div className="summary-top"><span className="summary-label">Wishlist</span><span className="summary-icon">?</span></div>
            <div className="summary-value">{loading ? "?" : (data?.stats.wishlistCount ?? wishlistItems.length ?? 0)}</div>
            <div className="summary-description">Saved products</div>
          </div>
          <div className="summary-card">
            <div className="summary-top"><span className="summary-label">Reviews</span><span className="summary-icon">?</span></div>
            <div className="summary-value">{loading ? "?" : (data?.stats.reviewCount ?? 0)}</div>
            <div className="summary-description">Reviews submitted</div>
          </div>
          <div className="summary-card">
            <div className="summary-top"><span className="summary-label">Total Spent</span><span className="summary-icon">?</span></div>
            <div className="summary-value">{loading ? "?" : formatCompactMoney(data?.stats.totalSpend ?? 0)}</div>
            <div className="summary-description">Lifetime purchases</div>
          </div>
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <h2>Recent Orders</h2>
              <p>Keep track of your recent purchases.</p>
            </div>
            <Link href="/profile/orders" className="text-link">View all orders ?</Link>
          </div>

          {loading ? (
            <div className="empty-note">Loading your orders...</div>
          ) : recentOrders.length === 0 ? (
            <div className="empty-note">No orders yet. <Link href="/products" className="text-link">Start shopping</Link></div>
          ) : (
            <div className="table-container">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>ORDER</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order: any) => {
                    const st = statusLabel(order.status);
                    return (
                      <tr key={order.fullId || order.orderId}>
                        <td>
                          <div className="order-id">#{String(order.orderId || "").toUpperCase()}</div>
                          <div className="order-date">Order reference</div>
                        </td>
                        <td>{order.date}</td>
                        <td><strong>{formatMoney(Number(order.total || 0))}</strong></td>
                        <td><span className={`status ${st.cls}`}>{st.text}</span></td>
                        <td><Link href={`/profile/orders/${order.fullId || order.orderId}`} className="order-details">{st.cls === "transit" ? "Track ?" : "Details ?"}</Link></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <h2>Recommended for You</h2>
              <p>Products you might be interested in.</p>
            </div>
            <Link href="/products" className="text-link">Explore products ?</Link>
          </div>

          {loading ? (
            <div className="empty-note">Loading recommendations...</div>
          ) : recommended.length === 0 ? (
            <div className="empty-note">No recommendations available right now.</div>
          ) : (
            <div className="product-grid">
              {recommended.map((product) => {
                const image = extractCoverImage(product.image, product.name) || getCategoryFallbackImage(product.name);
                return (
                  <article className="product-card" key={product.id}>
                    <div className="product-image">
                      <Link href={`/product/${product.id}`}>
                        <img src={image} alt={product.name} loading="lazy" onError={(e) => { const t = e.currentTarget; const fb = getCategoryFallbackImage(product.name); if (t.src !== fb) t.src = fb; }} />
                      </Link>
                      <button className="favorite" type="button" aria-label="Save to wishlist" onClick={() => router.push(`/product/${product.id}`)}>?</button>
                    </div>
                    <div className="product-info">
                      <div className="store-name">AfriCart Marketplace</div>
                      <Link href={`/product/${product.id}`} className="product-name">{product.name}</Link>
                      <div className="rating">{product.rating > 0 ? `${ratingStars(product.rating)} ${Number(product.rating).toFixed(1)}` : "No reviews yet"}</div>
                      <div className="product-footer">
                        <div className="price">{formatMoney(product.price)}</div>
                        <button className="add-cart" type="button" disabled={product.stock <= 0 || addingToCart === product.id} onClick={() => handleAddToCart(product.id)}>
                          {product.stock <= 0 ? "Out of Stock" : addingToCart === product.id ? "Adding..." : "Add to Cart"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="bottom-grid">
          <div className="content-panel">
            <div className="section-heading">
              <h2>My Wishlist</h2>
              <Link href="/profile/wishlist" className="text-link">View all ?</Link>
            </div>

            {loading ? (
              <div className="empty-note" style={{ border: 0, padding: "12px 0" }}>Loading wishlist...</div>
            ) : wishlistPreview.length === 0 ? (
              <div className="empty-note" style={{ border: 0, padding: "12px 0" }}>No saved items yet.</div>
            ) : (
              wishlistPreview.map((item: any) => {
                const product = item.product || {};
                const image = extractCoverImage(product.images || product.image, product.name) || getCategoryFallbackImage(product.name || product.category || "Wishlist item");
                const name = product.name || "Saved product";
                const store = product.store?.name || product.vendor?.name || "AfriCart seller";
                return (
                  <Link href={product.id ? `/product/${product.id}` : "/profile/wishlist"} className="wishlist-row" key={item.id || product.id || name}>
                    <img src={image} alt={name} loading="lazy" onError={(e) => { const t = e.currentTarget; const fb = getCategoryFallbackImage(name); if (t.src !== fb) t.src = fb; }} />
                    <div className="wishlist-description">
                      <strong>{name}</strong>
                      <small>{store}</small>
                    </div>
                    <div className="wishlist-price">{formatMoney(Number(product.price || 0))}</div>
                  </Link>
                );
              })
            )}
          </div>

          <div className="content-panel">
            <div className="panel-title">Account Information</div>
            <Link href="/profile/settings" className="account-link"><span>Personal Information</span><span>?</span></Link>
            <Link href="/profile/addresses" className="account-link"><span>Delivery Addresses</span><span>?</span></Link>
            <Link href="/profile/payments" className="account-link"><span>Payment Methods</span><span>?</span></Link>
            <Link href="/profile/settings" className="account-link"><span>Account Settings</span><span>?</span></Link>
          </div>
        </section>
      </main>
    </div>
  );
}
