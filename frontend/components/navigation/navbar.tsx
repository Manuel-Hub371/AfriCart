"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Package, Store, User, Heart, X, Menu, ShoppingCart, UserRound } from "lucide-react";
import { useAuth } from "@/lib/auth/context";
import { apiFetch } from "@/lib/api/client";

const navLinks = [
  { label: "Browse Products", href: "/products", primary: true },
  { label: "Browse Shops", href: "/stores" },
  { label: "Categories", href: "/#categories" },
  { label: "Deals & Offers", href: "/deals" },
];

export function Navbar() {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { logout, user, isAuthenticated } = useAuth();

  const [cartItemCount, setCartItemCount] = useState<number>(0);
  const [wishlistItemCount, setWishlistItemCount] = useState<number>(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);

  const fetchCartAndNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItemCount(0);
      setWishlistItemCount(0);
      setNotifications([]);
      setUnreadNotifications(0);
      return;
    }

    try {
      const [cartRes, wishlistRes, notifRes] = await Promise.all([
        apiFetch("/api/cart"),
        apiFetch("/api/wishlist"),
        apiFetch("/api/notifications"),
      ]);

      if (cartRes.ok) {
        const cartData = await cartRes.json();
        const totalItems = (cartData?.items || []).reduce(
          (acc: number, item: any) => acc + (item.quantity || 1),
          0
        );
        setCartItemCount(totalItems);
      } else {
        setCartItemCount(0);
      }

      if (wishlistRes.ok) {
        const wishlistData = await wishlistRes.json();
        const list = Array.isArray(wishlistData) ? wishlistData : wishlistData.items || wishlistData.wishlist || [];
        setWishlistItemCount(list.length);
      } else {
        setWishlistItemCount(0);
      }

      if (notifRes.ok) {
        const notifData = await notifRes.json();
        const list = Array.isArray(notifData) ? notifData : notifData.notifications || [];
        setNotifications(list);
        const unread = list.filter((n: any) => !n.isRead && !n.read).length;
        setUnreadNotifications(unread);
      }
    } catch (err) {
      console.error("Failed to fetch navbar badges:", err);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCartAndNotifications();

    const handleCartUpdate = () => fetchCartAndNotifications();
    const handleNotifUpdate = () => fetchCartAndNotifications();
    const handleWishlistUpdate = () => fetchCartAndNotifications();

    window.addEventListener("cart:updated", handleCartUpdate);
    window.addEventListener("notifications:updated", handleNotifUpdate);
    window.addEventListener("wishlist:updated", handleWishlistUpdate);

    return () => {
      window.removeEventListener("cart:updated", handleCartUpdate);
      window.removeEventListener("notifications:updated", handleNotifUpdate);
      window.removeEventListener("wishlist:updated", handleWishlistUpdate);
    };
  }, [fetchCartAndNotifications]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      setProfileOpen(false);
      setMobileMenuOpen(false);
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/products?query=${encodeURIComponent(searchQuery.trim())}`);
    setMobileMenuOpen(false);
  };

  return (
    <header className="relative z-50 ac-main-header">
      <div className="bg-africart-green text-white text-[11px] sm:text-xs">
        <div className="ac-container min-h-[36px] py-1.5 flex items-center justify-center gap-[18px] text-center">
          <span>Discover great finds from trusted independent sellers across the marketplace.</span>
          <Link href="/products" className="font-bold border-b border-white/50 hidden sm:inline-block">
            Start exploring ↗
          </Link>
        </div>
      </div>

      <div className="bg-africart-ivory/95">
        <div className="ac-container h-[84px] hidden md:flex items-center gap-[28px] max-[1100px]:gap-[18px]">
          <Link href="/" className="flex items-center gap-[9px] font-heading font-extrabold text-[22px] tracking-[-1px] whitespace-nowrap shrink-0">
            <span className="w-[35px] h-[35px] grid place-items-center bg-africart-green text-white rounded-[11px_11px_11px_3px] -rotate-[4deg] text-[19px]">
              A
            </span>
            <span>africart<em className="not-italic text-africart-terra">.</em></span>
          </Link>

          <form onSubmit={handleSearchSubmit} role="search" className="h-[46px] max-w-[600px] flex-1 flex items-center gap-[10px] pl-[14px] pr-[5px] bg-white border border-africart-line rounded-[7px] focus-within:border-africart-green">
            <span aria-hidden="true" className="text-africart-green text-[23px] leading-none">⌕</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, categories and shops"
              aria-label="Search products, categories and shops"
              className="min-w-0 flex-1 border-0 outline-0 bg-transparent text-[13px] text-africart-ink placeholder:text-africart-muted"
            />
            <button type="submit" className="h-full px-[17px] border-0 rounded-[5px] bg-africart-green text-white text-[12px] font-bold hover:bg-africart-green-dark transition-colors">
              Search
            </button>
          </form>

          <nav className="flex items-center gap-[18px] ml-auto max-[1100px]:gap-[11px]" aria-label="Customer shortcuts">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => { setProfileOpen(!profileOpen); setNotificationsOpen(false); }}
                  className="flex flex-col items-center text-africart-green"
                  aria-label="Account"
                >
                  <UserRound className="h-[21px] w-[21px]" strokeWidth={1.8} />
                  <small className="text-[11px] text-africart-muted">Account</small>
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-3 w-60 bg-white rounded-[8px] shadow-afri border border-africart-line overflow-hidden z-50">
                    <div className="px-5 py-4 border-b bg-africart-soft">
                      <p className="text-[13px] font-bold text-africart-ink">
                        {user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User Account" : "User Account"}
                      </p>
                      <p className="text-[12px] text-africart-muted mt-0.5 truncate">{user ? user.email : ""}</p>
                    </div>
                    <div className="py-1">
                      {[
                        { label: "My Profile", href: "/profile", icon: User },
                        ...(user?.roles?.includes("VENDOR") ? [{ label: "Vendor Dashboard", href: "/vendor", icon: Store }] : []),
                        { label: "My Orders", href: "/profile/orders", icon: Package },
                        { label: "Wishlist", href: "/profile/wishlist", icon: Heart },
                      ].map(({ label, href, icon: Icon }) => (
                        <Link
                          key={href}
                          href={href}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-5 py-2.5 text-[13px] text-africart-ink hover:bg-africart-soft transition-colors"
                        >
                          <Icon className="h-4 w-4 text-africart-green" />
                          {label}
                        </Link>
                      ))}
                    </div>
                    <div className="border-t border-africart-line">
                      <button
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="w-full text-left px-5 py-3 text-[13px] font-semibold text-africart-terra hover:bg-africart-soft transition-colors disabled:opacity-50"
                      >
                        {isLoggingOut ? "Logging out..." : "Logout"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/auth/login" className="flex flex-col items-center text-africart-green">
                <UserRound className="h-[21px] w-[21px]" strokeWidth={1.8} />
                <small className="text-[11px] text-africart-muted">Account</small>
              </Link>
            )}

            <Link href="/profile/wishlist" className="flex flex-col items-center text-africart-green">
              <Heart className="h-[21px] w-[21px]" strokeWidth={1.8} />
              <small className="text-[11px] text-africart-muted">Wishlist</small>
            </Link>

            <Link href="/cart" className="relative flex flex-col items-center text-africart-green">
              <ShoppingCart className="h-[21px] w-[21px]" strokeWidth={1.8} />
              <small className="text-[11px] text-africart-muted">Cart</small>
              {cartItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-1 grid place-items-center rounded-full bg-africart-terra text-white text-[8px] font-bold">
                  {cartItemCount > 99 ? "99+" : cartItemCount}
                </span>
              )}
            </Link>

            <div className="relative">
              <button
                onClick={() => { setNotificationsOpen(!notificationsOpen); setProfileOpen(false); }}
                className="relative flex flex-col items-center text-africart-green"
                aria-label="Notifications"
              >
                <Bell className="h-[19px] w-[19px]" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 grid place-items-center rounded-full bg-africart-terra text-white text-[8px] font-bold">
                    {unreadNotifications > 99 ? "99+" : unreadNotifications}
                  </span>
                )}
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-[8px] shadow-afri border border-africart-line overflow-hidden z-50">
                  <div className="px-4 py-3 border-b bg-africart-soft flex items-center justify-between">
                    <h3 className="font-heading font-bold text-[14px] text-africart-ink">Notifications</h3>
                    {unreadNotifications > 0 && (
                      <span className="text-[11px] bg-africart-green/10 text-africart-green font-bold px-2 py-0.5 rounded-full">
                        {unreadNotifications} new
                      </span>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-africart-line">
                    {notifications.length > 0 ? (
                      notifications.slice(0, 5).map((n: any) => (
                        <div key={n.id} className={`px-4 py-3 ${!n.isRead && !n.read ? "bg-africart-soft/60" : ""}`}>
                          <p className="text-[13px] font-semibold text-africart-ink">{n.title || "Notification"}</p>
                          <p className="text-[12px] text-africart-muted mt-0.5 line-clamp-2">{n.message || n.content || ""}</p>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center text-[12px] text-africart-muted">No notifications yet</div>
                    )}
                  </div>
                  <div className="px-4 py-2.5 border-t bg-africart-soft text-center">
                    <Link
                      href="/profile/notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-[12px] font-bold text-africart-green"
                    >
                      View all notifications →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>

        <nav className="border-y border-africart-line hidden md:block" aria-label="Main navigation">
          <div className="ac-container h-[46px] flex items-center gap-[22px] text-[12px] font-semibold text-africart-muted max-[1100px]:gap-[14px] max-[1100px]:text-[11px]">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`hover:text-africart-green transition-colors whitespace-nowrap ${
                  item.primary ? "text-africart-green font-extrabold" : ""
                }`}
              >
                {item.primary && "▦ "}
                {item.label}
              </Link>
            ))}
            <Link href="/auth/vendor-registration" className="ml-auto text-africart-terra font-bold whitespace-nowrap">
              Become a Vendor ↗
            </Link>
          </div>
        </nav>

        <div className="ac-container md:hidden grid grid-cols-[1fr_auto] items-center gap-y-[10px] py-3">
          <Link href="/" className="flex items-center gap-[9px] font-heading font-extrabold text-[22px] tracking-[-1px]">
            <span className="w-[35px] h-[35px] grid place-items-center bg-africart-green text-white rounded-[11px_11px_11px_3px] -rotate-[4deg] text-[19px]">
              A
            </span>
            <span>africart<em className="not-italic text-africart-terra">.</em></span>
          </Link>
          <div className="flex items-center gap-[14px]">
            <Link href="/cart" aria-label="Cart" className="relative text-africart-green leading-none">
              <ShoppingCart className="h-[22px] w-[22px]" strokeWidth={1.8} />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-2 min-w-[16px] h-[16px] px-1 grid place-items-center rounded-full bg-africart-terra text-white text-[8px] font-bold">
                  {cartItemCount > 99 ? "99+" : cartItemCount}
                </span>
              )}
            </Link>
            <Link
              href={isAuthenticated ? "/profile/wishlist" : "/auth/login"}
              aria-label="Wishlist"
              className="relative text-africart-green leading-none"
            >
              <Heart className="h-[22px] w-[22px]" />
              {wishlistItemCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 grid place-items-center rounded-full bg-africart-terra text-white text-[8px] font-bold">
                  {wishlistItemCount > 99 ? "99+" : wishlistItemCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="border-0 bg-transparent text-africart-green leading-none"
            >
              {mobileMenuOpen ? <X className="h-[22px] w-[22px]" /> : <Menu className="h-[22px] w-[22px]" />}
            </button>
          </div>
          <form onSubmit={handleSearchSubmit} role="search" className="col-span-2 h-[44px] flex items-center gap-[10px] pl-[14px] pr-[5px] bg-white border border-africart-line rounded-[7px] focus-within:border-africart-green">
            <span aria-hidden="true" className="text-africart-green text-[21px] leading-none">⌕</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, categories and shops"
              aria-label="Search products"
              className="min-w-0 flex-1 border-0 outline-0 bg-transparent text-[13px] text-africart-ink placeholder:text-africart-muted"
            />
            <button type="submit" className="h-full px-[15px] border-0 rounded-[5px] bg-africart-green text-white text-[12px] font-bold">
              Search
            </button>
          </form>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[60] bg-black/40" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="bg-africart-ivory h-full w-[82%] max-w-[320px] p-5 overflow-y-auto shadow-afri"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-africart-line">
              <span className="font-heading font-extrabold text-[18px] text-africart-ink">Menu</span>
              <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu" className="text-africart-green text-[22px]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`py-3 text-[14px] font-semibold border-b border-africart-line/60 ${
                    item.primary ? "text-africart-green font-extrabold" : "text-africart-ink"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/auth/vendor-registration"
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 text-[14px] font-bold text-africart-terra"
              >
                Become a Vendor ↗
              </Link>
              <Link href="/profile" onClick={() => setMobileMenuOpen(false)} className="py-3 text-[14px] font-semibold text-africart-ink">
                My Account
              </Link>
              <Link href="/profile/notifications" onClick={() => setMobileMenuOpen(false)} className="py-3 text-[14px] font-semibold text-africart-ink">
                Notifications
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
