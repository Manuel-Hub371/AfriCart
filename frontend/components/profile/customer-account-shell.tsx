"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useAuth } from "@/lib/auth/context";
import { apiFetch } from "@/lib/api/client";
import "./../../app/profile/profile-dashboard.css";

type Props = {
  title: string;
  subtitle?: string;
  breadcrumb?: string;
  headerAction?: React.ReactNode;
  pageClassName?: string;
  children: React.ReactNode;
};

export default function CustomerAccountShell({ title, subtitle, breadcrumb = "My Account", headerAction, pageClassName, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => { setSidebarOpen(false); }, [pathname]);

  useEffect(() => {
    let active = true;
    const loadUnread = async () => {
      try {
        const res = await apiFetch("/api/notifications");
        if (!res.ok || !active) return;
        const data = await res.json();
        const items = Array.isArray(data) ? data : data.notifications || [];
        setUnreadCount(items.filter((item: any) => !item.isRead).length);
      } catch {
        setUnreadCount(0);
      }
    };
    loadUnread();
    const onUpdated = () => loadUnread();
    window.addEventListener("notifications:updated", onUpdated);
    return () => {
      active = false;
      window.removeEventListener("notifications:updated", onUpdated);
    };
  }, []);

  const handleLogout = async () => {
    try { setIsLoggingOut(true); await logout(); }
    catch (e) { console.error("Logout failed:", e); setIsLoggingOut(false); }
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
    { href: "/profile", icon: "▦", label: "Dashboard" },
    { href: "/profile/orders", icon: "▤", label: "My Orders" },
    { href: "/profile/wishlist", icon: "♡", label: "Wishlist" },
    { href: "/profile/messages", icon: "✉", label: "Messages" },
    { href: "/profile/reviews", icon: "☆", label: "My Reviews" },
  ];
  const navSettings = [
    { href: "/profile/addresses", icon: "⌖", label: "Addresses" },
    { href: "/profile/payments", icon: "▣", label: "Payment Methods" },
    { href: "/profile/notifications", icon: <Bell size={16} />, label: "Notifications" },
    { href: "/profile/settings", icon: "⚙", label: "Settings" },
    ...(isNonVendor ? [{ href: "/profile/become-vendor", icon: "🏪", label: "Become a Vendor" }] : []),
  ];

  const isActive = (href: string) => pathname === href || (href !== "/profile" && !!pathname?.startsWith(href + "/"));

  return (
    <div className={`ac-customer-dashboard${pageClassName ? ` ${pageClassName}` : ""}`}>
      <div className={sidebarOpen ? "sidebar-overlay open" : "sidebar-overlay"} onClick={() => setSidebarOpen(false)} />
      <aside className={sidebarOpen ? "sidebar open" : "sidebar"}>
        <Link href="/" className="logo"><div className="logo-mark">A</div><div className="logo-name">Afri<span>Cart</span></div></Link>
        <div className="profile">
          <div className="avatar">{user?.avatar ? <img src={user.avatar} alt={displayName} /> : initials}</div>
          <div style={{ minWidth: 0 }}>
            <div className="profile-name">{displayName}</div>
            <div className="profile-email">{user?.email || "customer@africart.com"}</div>
          </div>
        </div>
        <div className="nav-heading">My Account</div>
        <nav className="navigation">
          {navMain.map((item) => (
            <Link key={item.href} href={item.href} className={isActive(item.href) ? "nav-link active" : "nav-link"} onClick={() => setSidebarOpen(false)}>
              <span className="nav-icon">{item.icon}</span> {item.label}
            </Link>
          ))}
        </nav>
        <div className="nav-heading">Account Settings</div>
        <nav className="navigation">
          {navSettings.map((item) => (
            <Link key={item.href} href={item.href} className={isActive(item.href) ? "nav-link active" : "nav-link"} onClick={() => setSidebarOpen(false)}>
              <span className="nav-icon">{item.icon}</span> {item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button type="button" className="nav-link signout" onClick={handleLogout} disabled={isLoggingOut}>
            <span className="nav-icon">⇥</span> {isLoggingOut ? "Signing Out..." : "Sign Out"}
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="mobile-topbar">
          <button type="button" className="menu-btn" aria-label="Open menu" onClick={() => setSidebarOpen(true)}>☰</button>
          <div className="breadcrumb">Home / <span>{breadcrumb}</span></div>
          <Link href="/profile/notifications" className="header-btn" aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}>
            <Bell size={16} />
            {unreadCount > 0 && <span className="notification-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>}
          </Link>
        </div>
        <header className="header">
          <div className="breadcrumb">Home / <span>{breadcrumb}</span></div>
          <div className="header-right">
            <form className="search" onSubmit={onSearch}>
              <span aria-hidden="true">⌕</span>
              <input type="search" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
            </form>
            <Link href="/profile/messages" className="header-btn" aria-label="Messages">✉</Link>
            <Link href="/profile/notifications" className="header-btn" aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}>
              <Bell size={16} />
              {unreadCount > 0 && <span className="notification-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>}
            </Link>
            <Link href="/profile/settings" className="header-btn" aria-label="Account settings">◉</Link>
          </div>
        </header>

        <section className="page-intro">
          <div>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {headerAction}
        </section>
        {children}
      </main>
    </div>
  );
}
