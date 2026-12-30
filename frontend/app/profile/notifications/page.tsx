"use client";

import "./notifications.css";
import { useEffect, useMemo, useState } from "react";
import CustomerAccountShell from "@/components/profile/customer-account-shell";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";
import {
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  CreditCard,
  Heart,
  Inbox,
  Mail,
  MoreVertical,
  Package,
  RotateCcw,
  Search,
  Tag,
  Truck,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const FILTERS: { key: string; label: string; tabLabel: string }[] = [
  { key: "all", label: "All Notifications", tabLabel: "All" },
  { key: "unread", label: "Unread Notifications", tabLabel: "Unread" },
  { key: "orders", label: "Order Notifications", tabLabel: "Orders" },
  { key: "delivery", label: "Delivery Notifications", tabLabel: "Delivery" },
  { key: "payments", label: "Payment Notifications", tabLabel: "Payments" },
  { key: "promotions", label: "Promotional Notifications", tabLabel: "Promotions" },
  { key: "wishlist", label: "Wishlist Alerts", tabLabel: "Wishlist" },
  { key: "account", label: "Account Notifications", tabLabel: "Account" },
];

const TYPE_OPTIONS = [
  "orders",
  "delivery",
  "payments",
  "promotions",
  "wishlist",
  "account",
];

const CATEGORY_META: Record<string, { icon: LucideIcon; className: string; badge: string }> = {
  orders: { icon: Package, className: "order", badge: "Order Update" },
  delivery: { icon: Truck, className: "order", badge: "Delivery" },
  payments: { icon: CreditCard, className: "payment", badge: "Payment" },
  promotions: { icon: Tag, className: "promo", badge: "Promotion" },
  wishlist: { icon: Heart, className: "promo", badge: "Wishlist" },
  account: { icon: UserRound, className: "system", badge: "Account" },
};

const DEFAULT_PREFERENCES: Record<string, boolean> = {
  orderConfirmations: true,
  deliveryUpdates: true,
  paymentUpdates: true,
  wishlistAlerts: true,
  promotions: true,
  reviewReminders: true,
  inApp: true,
  email: true,
  push: true,
};

const SIDE_PREFERENCES = [
  { key: "orderConfirmations", label: "Order updates" },
  { key: "promotions", label: "Promotions" },
  { key: "inApp", label: "Account activity" },
  { key: "reviewReminders", label: "Review reminders" },
];

const PREFERENCE_GROUPS = [
  {
    title: "Order & Delivery Updates",
    description: "Important information about your purchases and deliveries.",
    rows: [
      { key: "orderConfirmations", title: "Order confirmations", description: "Receive updates when orders are placed and confirmed." },
      { key: "deliveryUpdates", title: "Delivery updates", description: "Receive dispatch, tracking and delivery notifications." },
      { key: "paymentUpdates", title: "Payment notifications", description: "Receive payment confirmations and refund updates." },
    ],
  },
  {
    title: "Shopping & Promotions",
    description: "Updates about products, sellers and marketplace offers.",
    rows: [
      { key: "wishlistAlerts", title: "Wishlist price alerts", description: "Know when saved products have price reductions." },
      { key: "promotions", title: "Deals and promotions", description: "Receive information about campaigns and special offers." },
      { key: "reviewReminders", title: "Review reminders", description: "Get reminded to share feedback on completed purchases." },
    ],
  },
  {
    title: "Notification Channels",
    description: "Choose where you want to receive notifications.",
    rows: [
      { key: "inApp", title: "In-app notifications", description: "Display updates in your AfriCart notification centre." },
      { key: "email", title: "Email notifications", description: "Receive supported updates in your registered email." },
      { key: "push", title: "Push notifications", description: "Receive browser or device notifications where permitted." },
    ],
  },
];

function deriveCategory(notification: any): string {
  const type = String(notification.type || "INFO").toUpperCase();
  const text = `${notification.title || ""} ${notification.message || ""}`.toLowerCase();

  if (text.includes("wishlist")) return "wishlist";
  if (/payment|refund|receipt|paid/.test(text)) return "payments";
  if (/deliver|dispatch|tracking|shipped|on its way/.test(text)) return "delivery";
  if (type === "ORDER" || text.includes("order")) return "orders";
  if (type === "PROMOTION" || /deal|promo|sale|offer|discount|campaign/.test(text)) return "promotions";
  return "account";
}

function getDateGroup(createdAt: string): "Today" | "Yesterday" | "Earlier" {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "Earlier";

  const now = new Date();
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);

  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return "Earlier";
}

function formatNotificationTime(createdAt: string): string {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "Recently";

  const now = new Date();
  const diffMinutes = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 60000));
  const group = getDateGroup(createdAt);

  if (group === "Today") {
    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? "" : "s"} ago`;
    const hours = Math.floor(diffMinutes / 60);
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const time = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (group === "Yesterday") return `Yesterday, ${time}`;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState<Record<string, boolean>>(DEFAULT_PREFERENCES);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const showToast = (message: string) => setToastMessage(message);

  useEffect(() => {
    document.title = "Notifications | AfriCart";
    try {
      const saved = JSON.parse(localStorage.getItem("africart-notification-preferences") || "{}");
      if (saved && typeof saved === "object") {
        setPreferences({ ...DEFAULT_PREFERENCES, ...saved });
      }
    } catch {
      setPreferences(DEFAULT_PREFERENCES);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [retryKey]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(""), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!openMenuId) return;
    const closeMenu = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".notification-menu-wrap")) setOpenMenuId(null);
    };
    document.addEventListener("mousedown", closeMenu);
    return () => document.removeEventListener("mousedown", closeMenu);
  }, [openMenuId]);

  async function loadNotifications() {
    try {
      setIsLoading(true);
      setLoadError(null);
      setNotifications([]);
      const res = await apiFetch("/api/notifications");
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || "Failed to load notifications"); }
      const data = await res.json();
      setNotifications(Array.isArray(data) ? data : data.notifications || []);
    } catch (err: any) {
      setNotifications([]);
      setLoadError(err.message || "Failed to load notifications");
    } finally {
      setIsLoading(false);
    }
  }

  const enriched = useMemo(
    () =>
      notifications.map((item) => ({
        ...item,
        category: deriveCategory(item),
        group: getDateGroup(item.createdAt),
        timeLabel: formatNotificationTime(item.createdAt),
      })),
    [notifications]
  );

  const totalCount = enriched.length;
  const unreadCount = enriched.filter((item) => !item.isRead).length;
  const readCount = totalCount - unreadCount;

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    enriched.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [enriched]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return enriched.filter((item) => {
      if (activeFilter === "unread" && item.isRead) return false;
      if (activeFilter !== "all" && activeFilter !== "unread" && item.category !== activeFilter) return false;
      if (query) {
        return (
          String(item.title || "").toLowerCase().includes(query) ||
          String(item.message || "").toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [enriched, activeFilter, searchQuery]);

  const grouped = useMemo(() => {
    const order: Array<"Today" | "Yesterday" | "Earlier"> = ["Today", "Yesterday", "Earlier"];
    return order
      .map((group) => ({ group, items: filtered.filter((item) => item.group === group) }))
      .filter((entry) => entry.items.length > 0);
  }, [filtered]);

  const hasActiveFilters = activeFilter !== "all" || typeFilter !== "all" || searchQuery.trim() !== "";
  const activeTitle = FILTERS.find((filter) => filter.key === activeFilter)?.label || "All Notifications";

  const notifyNavbar = () => window.dispatchEvent(new Event("notifications:updated"));

  const clearFilters = () => {
    setActiveFilter("all");
    setTypeFilter("all");
    setSearchQuery("");
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    try {
      const res = await apiFetch("/api/notifications/read-all", { method: "POST" });
      if (res.ok) {
        setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
        notifyNavbar();
        showToast("All notifications marked as read");
      } else {
        showToast("Could not update notifications");
      }
    } catch {
      showToast("Could not update notifications");
    }
  };

  const handleToggleRead = async (notification: any) => {
    const nextRead = !notification.isRead;
    try {
      const res = await apiFetch(`/api/notifications/${notification.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: nextRead }),
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((item) => (item.id === notification.id ? { ...item, isRead: nextRead } : item))
        );
        notifyNavbar();
        showToast(nextRead ? "Marked as read" : "Marked as unread");
      } else {
        showToast("Could not update notification");
      }
    } catch {
      showToast("Could not update notification");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await apiFetch(`/api/notifications/${id}`, { method: "DELETE" });
      if (res.ok) {
        setNotifications((prev) => prev.filter((item) => item.id !== id));
        notifyNavbar();
        showToast("Notification deleted");
      } else {
        showToast("Could not delete notification");
      }
    } catch {
      showToast("Could not delete notification");
    }
  };

  const handleClearAll = async () => {
    if (totalCount === 0) return;
    try {
      const results = await Promise.all(
        notifications.map((item) => apiFetch(`/api/notifications/${item.id}`, { method: "DELETE" }))
      );
      if (results.some((res) => !res.ok)) {
        showToast("Could not clear all notifications");
        await loadNotifications();
        return;
      }
      setNotifications([]);
      notifyNavbar();
      showToast("All notifications cleared");
    } catch {
      showToast("Could not clear all notifications");
    }
  };

  const handleSelectFilter = (key: string) => {
    setActiveFilter(key);
    if (key === "all" || key === "unread") {
      setTypeFilter("all");
    } else {
      setTypeFilter(key);
    }
  };

  const handleTypeChange = (value: string) => {
    setTypeFilter(value);
    setActiveFilter(value === "all" ? "all" : value);
  };

  const togglePreference = (key: string) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem("africart-notification-preferences", JSON.stringify(next));
      } catch {
        showToast("Unable to save notification preferences");
      }
      return next;
    });
  };

  const handleSavePreferences = () => {
    try {
      localStorage.setItem("africart-notification-preferences", JSON.stringify(preferences));
      showToast("Notification preferences saved");
      setShowPreferences(false);
    } catch {
      showToast("Unable to save notification preferences");
    }
  };

  return (
    <CustomerAccountShell
      title="Notifications"
      subtitle="Stay updated with your orders, account activity and the latest from AfriCart."
      breadcrumb="Notifications"
      pageClassName="notifications-shell"
      headerAction={
        <div className="notifications-header-actions">
          <button type="button" className="action-btn" onClick={handleMarkAllRead} disabled={unreadCount === 0}>
            <Check size={14} /> Mark all as read
          </button>
          <button type="button" className="action-btn primary" onClick={handleClearAll} disabled={totalCount === 0}>
            Clear all
          </button>
        </div>
      }
    >
      <div className="ac-notifications-page">
        <section className="summary-grid">
          <div className="summary-card">
            <div className="summary-icon green"><Bell size={17} /></div>
            <div>
              <div className="summary-label">Total Notifications</div>
              <div className="summary-number">{totalCount}</div>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-icon gold"><Mail size={17} /></div>
            <div>
              <div className="summary-label">Unread Notifications</div>
              <div className="summary-number">{unreadCount}</div>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-icon blue"><CheckCircle2 size={17} /></div>
            <div>
              <div className="summary-label">Read Notifications</div>
              <div className="summary-number">{readCount}</div>
            </div>
          </div>
        </section>

        <section className="notification-layout">
          <div className="notification-panel">
            <div className="panel-header">
              <h2>{activeTitle}</h2>
              <span>{filtered.length} notifications</span>
            </div>

            <div className="filter-tabs" role="tablist" aria-label="Filter notifications">
              {FILTERS.map((filter) => {
                const count =
                  filter.key === "all"
                    ? totalCount
                    : filter.key === "unread"
                      ? unreadCount
                      : categoryCounts[filter.key] || 0;
                return (
                  <button
                    key={filter.key}
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === filter.key}
                    className={`filter-tab${activeFilter === filter.key ? " active" : ""}`}
                    onClick={() => handleSelectFilter(filter.key)}
                  >
                    {filter.tabLabel}
                    {(filter.key === "all" || filter.key === "unread") && <span>{count}</span>}
                  </button>
                );
              })}
            </div>

            <div className="panel-tools">
              <div className="notification-search-wrap">
                <Search size={14} aria-hidden="true" />
                <input
                  type="search"
                  className="notification-search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notifications..."
                  aria-label="Search notifications"
                />
                {searchQuery && (
                  <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setSearchQuery("")}>
                    ×
                  </button>
                )}
              </div>
              <select
                className="toolbar-select"
                value={typeFilter}
                onChange={(e) => handleTypeChange(e.target.value)}
                aria-label="Filter by type"
              >
                <option value="all">All Types</option>
                {TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {isLoading ? (
              <div className="state-box">Loading notifications...</div>
            ) : loadError ? (
              <div className="empty-state">
                <div className="empty-state-icon"><Inbox size={25} /></div>
                <h3>Could not load notifications</h3>
                <p>{loadError}</p>
                <button type="button" className="clear-filters" onClick={() => setRetryKey((k) => k + 1)}>
                  Try again
                </button>
              </div>
            ) : grouped.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><Inbox size={25} /></div>
                <h3>No notifications found</h3>
                <p>You&apos;re all caught up. Check back later for new updates.</p>
                {hasActiveFilters && (
                  <button type="button" className="clear-filters" onClick={clearFilters}>
                    <RotateCcw size={13} /> Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="notification-groups">
                {grouped.map(({ group, items }) => (
                  <div key={group} className="notification-group">
                    <div className="group-heading">{group}</div>
                    {items.map((item) => {
                      const meta = CATEGORY_META[item.category] || CATEGORY_META.account;
                      const Icon = meta.icon;
                      return (
                        <article
                          key={item.id}
                          className={`notification-item${item.isRead ? "" : " unread"}`}
                        >
                          <div className={`notification-icon ${meta.className}`}><Icon size={17} /></div>
                          <div className="notification-details">
                            <div className="notification-title">
                              {item.title}
                              {!item.isRead && <span className="unread-dot" aria-label="Unread" />}
                            </div>
                            <p className="notification-description">{item.message}</p>
                            <div className="notification-footer">
                              <span className="notification-time">{item.timeLabel}</span>
                              <span className="notification-category">{meta.badge}</span>
                            </div>
                            {(!item.isRead || item.link) && (
                              <div className="notification-actions">
                                {!item.isRead && (
                                  <button
                                    type="button"
                                    className="notification-action"
                                    onClick={() => handleToggleRead(item)}
                                  >
                                    Mark as read
                                  </button>
                                )}
                                {item.link && (
                                  <Link
                                    href={item.link}
                                    className="notification-action"
                                    onClick={() => {
                                      if (!item.isRead) handleToggleRead(item);
                                    }}
                                  >
                                    View Details <ArrowRight size={11} />
                                  </Link>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="notification-menu-wrap">
                            <button
                              type="button"
                              className="notification-menu"
                              aria-label="Notification options"
                              aria-expanded={openMenuId === item.id}
                              onClick={() => setOpenMenuId(openMenuId === item.id ? null : item.id)}
                            >
                              <MoreVertical size={16} />
                            </button>
                            {openMenuId === item.id && (
                              <div className="notification-menu-dropdown">
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleToggleRead(item);
                                    setOpenMenuId(null);
                                  }}
                                >
                                  {item.isRead ? "Mark as unread" : "Mark as read"}
                                </button>
                                <button
                                  type="button"
                                  className="danger"
                                  onClick={() => {
                                    handleDelete(item.id);
                                    setOpenMenuId(null);
                                  }}
                                >
                                  Delete notification
                                </button>
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>

          {!showPreferences && (
            <aside className="side-panel">
              <div className="side-card">
                <h3>Notification Preferences</h3>
                {SIDE_PREFERENCES.map((pref) => (
                  <div key={pref.key} className="preference-item">
                    <span>{pref.label}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(preferences[pref.key])}
                      aria-label={pref.label}
                      className={`toggle${preferences[pref.key] ? " on" : ""}`}
                      onClick={() => togglePreference(pref.key)}
                    />
                  </div>
                ))}
              </div>
              <div className="side-card">
                <h3>Stay informed</h3>
                <p className="help-text">
                  Manage which notifications you receive and how AfriCart keeps you updated.
                </p>
                <button type="button" className="help-link" onClick={() => setShowPreferences(true)}>
                  Manage notification settings →
                </button>
              </div>
            </aside>
          )}
        </section>

        {showPreferences && (
          <section className="preferences-panel">
            <div className="preferences-heading">
              <div>
                <h2>Notification Preferences</h2>
                <p>
                  Manage how AfriCart communicates with you.
                  Choose the notification types and channels you want to receive.
                </p>
              </div>
              <button
                type="button"
                className="preferences-close"
                aria-label="Back to notifications"
                onClick={() => setShowPreferences(false)}
              >
                ×
              </button>
            </div>

            {PREFERENCE_GROUPS.map((group) => (
              <div key={group.title} className="preference-group">
                <h3>{group.title}</h3>
                <p>{group.description}</p>
                {group.rows.map((row) => (
                  <div key={row.key} className="preference-row">
                    <div>
                      <h4>{row.title}</h4>
                      <p>{row.description}</p>
                    </div>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={Boolean(preferences[row.key])}
                        onChange={(e) =>
                          setPreferences((prev) => ({ ...prev, [row.key]: e.target.checked }))
                        }
                        aria-label={row.title}
                      />
                      <span className="switch-slider" />
                    </label>
                  </div>
                ))}
              </div>
            ))}

            <div className="preferences-actions">
              <button type="button" className="save-preferences" onClick={handleSavePreferences}>
                Save Preferences
              </button>
              <button
                type="button"
                className="back-to-notifications"
                onClick={() => setShowPreferences(false)}
              >
                Back to Notifications
              </button>
            </div>
          </section>
        )}

        {toastMessage && (
          <div className="toast show" role="status" aria-live="polite">{toastMessage}</div>
        )}
      </div>
    </CustomerAccountShell>
  );
}
