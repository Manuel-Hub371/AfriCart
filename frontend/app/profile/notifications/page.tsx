"use client";

import "./notifications.css";
import { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";

const FILTERS = [
  { key: "all", label: "All Notifications", icon: "▤" },
  { key: "unread", label: "Unread", icon: "●" },
  { key: "orders", label: "Orders", icon: "▣" },
  { key: "delivery", label: "Delivery", icon: "▰" },
  { key: "payments", label: "Payments", icon: "▤" },
  { key: "promotions", label: "Promotions", icon: "✦" },
  { key: "wishlist", label: "Wishlist Alerts", icon: "♡" },
  { key: "account", label: "Account", icon: "♙" },
];

const TYPE_OPTIONS = [
  "orders",
  "delivery",
  "payments",
  "promotions",
  "wishlist",
  "account",
];

const CATEGORY_META: Record<string, { icon: string; className: string }> = {
  orders: { icon: "▣", className: "order" },
  delivery: { icon: "▰", className: "delivery" },
  payments: { icon: "₵", className: "payment" },
  promotions: { icon: "✦", className: "promotion" },
  wishlist: { icon: "♡", className: "wishlist" },
  account: { icon: "♙", className: "account" },
};

const FILTER_TITLES: Record<string, string> = {
  all: "All Notifications",
  unread: "Unread Notifications",
  orders: "Order Notifications",
  delivery: "Delivery Notifications",
  payments: "Payment Notifications",
  promotions: "Promotional Notifications",
  wishlist: "Wishlist Alerts",
  account: "Account Notifications",
};

const DEFAULT_PREFERENCES: Record<string, boolean> = {
  orderConfirmations: true,
  deliveryUpdates: true,
  paymentUpdates: true,
  wishlistAlerts: true,
  promotions: true,
  inApp: true,
  email: true,
  push: true,
};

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
  if (group === "Yesterday") return `Yesterday · ${time}`;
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
  const [toastMessage, setToastMessage] = useState("");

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
    loadNotifications();
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(""), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  async function loadNotifications() {
    try {
      setIsLoading(true);
      const res = await apiFetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(Array.isArray(data) ? data : data.notifications || []);
      }
    } catch (err) {
      console.error("Failed to load notifications:", err);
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
    const subtitles: Record<string, string> = {
      Today: "Recent activity",
      Yesterday: "Previous activity",
      Earlier: "Older activity",
    };
    return order
      .map((group) => ({
        group,
        subtitle: subtitles[group],
        items: filtered.filter((item) => item.group === group),
      }))
      .filter((entry) => entry.items.length > 0);
  }, [filtered]);

  const notifyNavbar = () => window.dispatchEvent(new Event("notifications:updated"));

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
    <div className="ac-notifications-page min-h-screen flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 pb-16">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <span>Notifications</span>
          </nav>

          <section className="page-heading">
            <div className="heading-left">
              <h1>Notifications</h1>
              <p>Stay informed about your orders, account and marketplace activities.</p>
            </div>
            <div className="heading-actions">
              <button
                type="button"
                className="heading-btn"
                onClick={handleMarkAllRead}
                disabled={unreadCount === 0}
              >
                ✓ Mark All as Read
              </button>
              <button
                type="button"
                className="heading-btn primary"
                onClick={() => setShowPreferences(true)}
              >
                ⚙ Preferences
              </button>
            </div>
          </section>

          <section className="notification-stats">
            <div className="stat-card">
              <div className="stat-icon">♧</div>
              <div>
                <div className="stat-number">{totalCount}</div>
                <div className="stat-label">Total Notifications</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange">●</div>
              <div>
                <div className="stat-number">{unreadCount}</div>
                <div className="stat-label">Unread Notifications</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue">✓</div>
              <div>
                <div className="stat-number">{readCount}</div>
                <div className="stat-label">Read Notifications</div>
              </div>
            </div>
          </section>

          <section className="notification-layout">
            <aside className="sidebar">
              <h3 className="sidebar-title">Notification Centre</h3>
              <div className="filter-list">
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
                      className={`filter-item${activeFilter === filter.key ? " active" : ""}`}
                      onClick={() => handleSelectFilter(filter.key)}
                    >
                      <span className="filter-label">
                        <span className="filter-icon">{filter.icon}</span>
                        {filter.label}
                      </span>
                      <span className="filter-count">{count}</span>
                    </button>
                  );
                })}
              </div>
              <hr className="sidebar-divider" />
              <button
                type="button"
                className="preference-link"
                onClick={() => setShowPreferences(true)}
              >
                ⚙ Notification Preferences
              </button>
            </aside>

            <div>
              {showPreferences ? (
                <section className="preferences-panel">
                  <div className="preferences-heading">
                    <h2>Notification Preferences</h2>
                    <p>
                      Manage how AfriCart communicates with you.
                      Choose the notification types and channels you want to receive.
                    </p>
                  </div>

                  {[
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
                  ].map((group) => (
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

                  <button type="button" className="save-preferences" onClick={handleSavePreferences}>
                    Save Preferences
                  </button>
                  <button
                    type="button"
                    className="back-to-notifications"
                    onClick={() => setShowPreferences(false)}
                  >
                    ← Back to Notifications
                  </button>
                </section>
              ) : (
                <section className="notification-content">
                  <div className="content-toolbar">
                    <h2>{FILTER_TITLES[activeFilter] || "All Notifications"}</h2>
                    <div className="toolbar-actions">
                      <input
                        type="search"
                        className="notification-search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search notifications..."
                        aria-label="Search notifications"
                      />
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
                  </div>

                  {isLoading ? (
                    <div className="state-box">Loading notifications...</div>
                  ) : grouped.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">♧</div>
                      <h3>No notifications found</h3>
                      <p>You&apos;re all caught up, or no notifications match your current filter.</p>
                    </div>
                  ) : (
                    <div>
                      {grouped.map(({ group, subtitle, items }) => (
                        <div key={group} className="notification-group">
                          <div className="group-heading">
                            <h3>{group}</h3>
                            <span>{subtitle}</span>
                          </div>
                          {items.map((item) => {
                            const meta = CATEGORY_META[item.category] || CATEGORY_META.account;
                            return (
                              <article
                                key={item.id}
                                className={`notification-item${item.isRead ? "" : " unread"}`}
                              >
                                <div className={`notification-icon ${meta.className}`}>{meta.icon}</div>
                                <div className="notification-body">
                                  <div className="notification-title-row">
                                    <h3 className="notification-title">{item.title}</h3>
                                    {!item.isRead && <span className="unread-dot" />}
                                  </div>
                                  <p className="notification-description">{item.message}</p>
                                  <div className="notification-meta">
                                    <span className="notification-time">{item.timeLabel}</span>
                                    {item.link && (
                                      <Link
                                        href={item.link}
                                        className="notification-link"
                                        onClick={() => {
                                          if (!item.isRead) handleToggleRead(item);
                                        }}
                                      >
                                        View Details →
                                      </Link>
                                    )}
                                  </div>
                                </div>
                                <div className="notification-actions">
                                  <button
                                    type="button"
                                    className="notification-action mark-read"
                                    title={item.isRead ? "Mark as unread" : "Mark as read"}
                                    aria-label={item.isRead ? "Mark as unread" : "Mark as read"}
                                    onClick={() => handleToggleRead(item)}
                                  >
                                    {item.isRead ? "◉" : "✓"}
                                  </button>
                                  <button
                                    type="button"
                                    className="notification-action delete"
                                    title="Delete"
                                    aria-label="Delete notification"
                                    onClick={() => handleDelete(item.id)}
                                  >
                                    ×
                                  </button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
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
