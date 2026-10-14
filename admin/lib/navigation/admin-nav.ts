// Admin navigation registry.
//
// Single source of truth for the administrator sidebar. Rendering components
// consume this config; they never hardcode routes. Every entry maps to a real,
// existing admin route (or a real admin route with a supported query filter).

import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AlertTriangle,
  Award,
  Ban,
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  FileCheck,
  FileText,
  Globe,
  Headset,
  ImageIcon,
  LayoutDashboard,
  ListChecks,
  Mail,
  Megaphone,
  MessageSquare,
  Package,
  Percent,
  RefreshCw,
  ScrollText,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Tag,
  TrendingUp,
  Truck,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  UserX,
  XCircle,
  XOctagon,
} from "lucide-react";

/** Query keys a navigation link may use to distinguish sibling pages. */
export const NAV_FILTER_KEYS = ["status", "role"] as const;

export type AdminNavBadgeKey = "pendingApplications";

export interface AdminNavItem {
  /** Stable identifier used for expansion state, keys, and tests. */
  id: string;
  title: string;
  /** Leaf link target. Parent nodes omit this and use `children`. */
  href?: string;
  icon?: LucideIcon;
  /** Roles allowed to see this item. `undefined` = any authenticated admin. */
  roles?: string[];
  /** Real count badge source (only rendered when a finite count is provided). */
  badgeKey?: AdminNavBadgeKey;
  /** Extra path prefixes that should also mark this item active (e.g. detail pages). */
  matchPrefixes?: string[];
  /** Discourage substring matching (e.g. /admin/admin vs /admin). */
  children?: AdminNavItem[];
}

export interface AdminNavSection {
  id: string;
  /** Uppercase section label, e.g. "OVERVIEW". */
  label: string;
  items: AdminNavItem[];
}

/**
 * Live counts surfaced as sidebar badges. Every value comes from a real backend
 * endpoint (GET /api/admin/dashboard). Missing/undefined values render nothing.
 */
export interface AdminNavCounts {
  pendingApplications?: number;
}

export const ADMIN_NAV: AdminNavSection[] = [
  // 1. OVERVIEW
  {
    id: "overview",
    label: "Overview",
    items: [
      {
        id: "dashboard",
        title: "Dashboard Overview",
        icon: LayoutDashboard,
        children: [
          { id: "dashboard-overview", title: "Dashboard Overview", href: "/admin/dashboard" },
          { id: "dashboard-sales", title: "Sales Overview", href: "/admin/dashboard/sales" },
          { id: "dashboard-marketplace", title: "Marketplace Performance", href: "/admin/dashboard/marketplace" },
          { id: "dashboard-activity", title: "Recent Activity", href: "/admin/dashboard/activity" },
        ],
      },
    ],
  },

  // 2-5. MARKETPLACE MANAGEMENT
  {
    id: "marketplace",
    label: "Marketplace Management",
    items: [
      // 2. Vendor Management
      {
        id: "vendors",
        title: "Vendor Management",
        icon: Store,
        children: [
          { id: "vendors-all", title: "All Vendors", href: "/admin/vendors" },
          {
            id: "vendors-pending",
            title: "Pending Applications",
            href: "/admin/vendors/applications?status=PENDING_APPROVAL",
            badgeKey: "pendingApplications",
          },
          { id: "vendors-approved", title: "Approved Vendors", href: "/admin/vendors?status=APPROVED" },
          { id: "vendors-rejected", title: "Rejected Applications", href: "/admin/vendors/applications?status=REJECTED" },
          { id: "vendors-suspended", title: "Suspended Vendors", href: "/admin/vendors?status=SUSPENDED" },
          { id: "vendors-details", title: "Vendor Performance", href: "/admin/vendors/performance" },
        ],
      },

      // 3. Customer Management
      {
        id: "customers",
        title: "Customer Management",
        icon: Users,
        children: [
          { id: "customers-all", title: "All Customers", href: "/admin/users" },
          { id: "customers-active", title: "Active Customers", href: "/admin/users?status=ACTIVE" },
          { id: "customers-suspended", title: "Suspended Customers", href: "/admin/users?status=SUSPENDED" },
          { id: "customers-details", title: "Customer Details", href: "/admin/customers/details" },
          { id: "customers-activity", title: "Customer Activity", href: "/admin/customers/activity" },
        ],
      },

      // 4. Product & Category Management
      {
        id: "products",
        title: "Product & Category Management",
        icon: Package,
        children: [
          { id: "products-all", title: "All Products", href: "/admin/products" },
          { id: "products-pending", title: "Pending Approval", href: "/admin/products?status=PENDING" },
          { id: "products-approved", title: "Approved Products", href: "/admin/products?status=APPROVED" },
          { id: "products-rejected", title: "Rejected Products", href: "/admin/products?status=REJECTED" },
          { id: "products-reported", title: "Reported Products", href: "/admin/products/reported" },
          { id: "categories", title: "Categories", href: "/admin/categories" },
          { id: "subcategories", title: "Subcategories", href: "/admin/categories/subcategories" },
          { id: "attributes", title: "Product Attributes", href: "/admin/products/attributes" },
        ],
      },

      // 5. Stores & Marketplace Quality
      {
        id: "stores",
        title: "Stores & Marketplace Quality",
        icon: Building2,
        children: [
          { id: "stores-all", title: "All Stores", href: "/admin/stores" },
          { id: "stores-pending", title: "Pending Approvals", href: "/admin/stores?status=PENDING" },
          { id: "stores-approved", title: "Approved Stores", href: "/admin/stores?status=APPROVED" },
          { id: "stores-rejected", title: "Rejected Stores", href: "/admin/stores?status=REJECTED" },
          { id: "stores-suspended", title: "Suspended Stores", href: "/admin/stores?status=SUSPENDED" },
          { id: "stores-preview", title: "Storefront Preview", href: "/admin/stores/preview" },
          { id: "stores-quality", title: "Quality Review", href: "/admin/stores/quality" },
        ],
      },
    ],
  },

  // 6-8. ORDERS & FINANCE
  {
    id: "finance",
    label: "Orders & Finance",
    items: [
      // 6. Order Management
      {
        id: "orders",
        title: "Order Management",
        icon: ShoppingBag,
        children: [
          { id: "orders-all", title: "All Orders", href: "/admin/orders" },
          { id: "orders-pending", title: "Pending Orders", href: "/admin/orders?status=PENDING" },
          { id: "orders-processing", title: "Processing Orders", href: "/admin/orders?status=PROCESSING" },
          { id: "orders-shipped", title: "Shipped Orders", href: "/admin/orders?status=SHIPPED" },
          { id: "orders-delivered", title: "Delivered Orders", href: "/admin/orders?status=DELIVERED" },
          { id: "orders-cancelled", title: "Cancelled Orders", href: "/admin/orders?status=CANCELLED" },
          { id: "orders-returned", title: "Returned Orders", href: "/admin/orders?status=RETURNED" },
          { id: "orders-details", title: "Order Details", href: "/admin/orders/details" },
        ],
      },

      // 7. Payments & Transactions
      {
        id: "payments",
        title: "Payments & Transactions",
        icon: CreditCard,
        children: [
          { id: "payments-all", title: "All Transactions", href: "/admin/payments" },
          { id: "payments-successful", title: "Successful Payments", href: "/admin/payments?status=SUCCESS" },
          { id: "payments-pending", title: "Pending Payments", href: "/admin/payments?status=PENDING" },
          { id: "payments-failed", title: "Failed Payments", href: "/admin/payments?status=FAILED" },
          { id: "payments-refunds", title: "Refund Management", href: "/admin/payments/refunds" },
          { id: "payments-details", title: "Payment Details", href: "/admin/payments/details" },
        ],
      },

      // 8. Commissions & Payouts
      {
        id: "commissions",
        title: "Commissions & Payouts",
        icon: DollarSign,
        children: [
          { id: "commissions-overview", title: "Commission Overview", href: "/admin/finance" },
          { id: "commissions-rules", title: "Commission Rules", href: "/admin/commissions/rules" },
          { id: "commissions-earnings", title: "Vendor Earnings", href: "/admin/commissions/earnings" },
          { id: "payouts-requests", title: "Payout Requests", href: "/admin/payouts/requests" },
          { id: "payouts-pending", title: "Pending Payouts", href: "/admin/payouts?status=PENDING" },
          { id: "payouts-completed", title: "Completed Payouts", href: "/admin/payouts?status=COMPLETED" },
          { id: "payouts-failed", title: "Failed Payouts", href: "/admin/payouts?status=FAILED" },
          { id: "payouts-history", title: "Payout History", href: "/admin/payouts/history" },
        ],
      },
    ],
  },

  // 9-12. CUSTOMER EXPERIENCE & GROWTH
  {
    id: "experience",
    label: "Customer Experience & Growth",
    items: [
      // 9. Reviews & Moderation
      {
        id: "reviews",
        title: "Reviews & Moderation",
        icon: Star,
        children: [
          { id: "reviews-all", title: "All Reviews", href: "/admin/reviews" },
          { id: "reviews-pending", title: "Pending Moderation", href: "/admin/reviews?status=PENDING" },
          { id: "reviews-reported", title: "Reported Reviews", href: "/admin/reviews?status=REPORTED" },
          { id: "reviews-approved", title: "Approved Reviews", href: "/admin/reviews?status=APPROVED" },
          { id: "reviews-rejected", title: "Rejected Reviews", href: "/admin/reviews?status=REJECTED" },
          { id: "reviews-questions", title: "Product Questions", href: "/admin/reviews/questions" },
          { id: "reviews-history", title: "Moderation History", href: "/admin/reviews/history" },
        ],
      },

      // 10. Disputes & Customer Support
      {
        id: "support",
        title: "Disputes & Customer Support",
        icon: Headset,
        children: [
          { id: "support-overview", title: "Support Overview", href: "/admin/support" },
          { id: "support-tickets", title: "All Support Tickets", href: "/admin/support/tickets" },
          { id: "support-open", title: "Open Tickets", href: "/admin/support/tickets?status=OPEN" },
          { id: "support-progress", title: "In-Progress Tickets", href: "/admin/support/tickets?status=IN_PROGRESS" },
          { id: "support-resolved", title: "Resolved Tickets", href: "/admin/support/tickets?status=RESOLVED" },
          { id: "support-order-disputes", title: "Order Disputes", href: "/admin/disputes/orders" },
          { id: "support-refund-disputes", title: "Refund Disputes", href: "/admin/disputes/refunds" },
          { id: "support-escalated", title: "Escalated Cases", href: "/admin/support/escalated" },
          { id: "support-history", title: "Support History", href: "/admin/support/history" },
        ],
      },

      // 11. Promotions & Marketing
      {
        id: "marketing",
        title: "Promotions & Marketing",
        icon: Megaphone,
        children: [
          { id: "marketing-overview", title: "Marketing Overview", href: "/admin/marketing" },
          { id: "marketing-coupons", title: "Coupons & Discounts", href: "/admin/marketing/coupons" },
          { id: "marketing-promotions", title: "Promotions", href: "/admin/marketing/promotions" },
          { id: "marketing-campaigns", title: "Campaigns", href: "/admin/marketing/campaigns" },
          { id: "marketing-featured-products", title: "Featured Products", href: "/admin/marketing/featured-products" },
          { id: "marketing-featured-stores", title: "Featured Stores", href: "/admin/marketing/featured-stores" },
          { id: "marketing-performance", title: "Promotion Performance", href: "/admin/marketing/performance" },
        ],
      },

      // 12. Website Content Management
      {
        id: "content",
        title: "Website Content Management",
        icon: Globe,
        children: [
          { id: "content-overview", title: "Content Overview", href: "/admin/content" },
          { id: "content-homepage", title: "Homepage Management", href: "/admin/content/homepage" },
          { id: "content-hero-banners", title: "Hero Banners", href: "/admin/content/banners/hero" },
          { id: "content-promo-banners", title: "Promotional Banners", href: "/admin/content/banners/promotional" },
          { id: "content-sections", title: "Homepage Sections", href: "/admin/content/sections" },
          { id: "content-pages", title: "Website Pages", href: "/admin/content/pages" },
          { id: "content-navigation", title: "Navigation & Footer", href: "/admin/content/navigation" },
          { id: "content-media", title: "Media Library", href: "/admin/content/media" },
        ],
      },
    ],
  },

  // 13. INSIGHTS
  {
    id: "insights",
    label: "Insights",
    items: [
      // 13. Reports & Analytics
      {
        id: "analytics",
        title: "Reports & Analytics",
        icon: BarChart3,
        children: [
          { id: "analytics-overview", title: "Analytics Overview", href: "/admin/analytics" },
          { id: "analytics-sales", title: "Sales Reports", href: "/admin/analytics/sales" },
          { id: "analytics-orders", title: "Order Reports", href: "/admin/analytics/orders" },
          { id: "analytics-revenue", title: "Revenue Reports", href: "/admin/analytics/revenue" },
          { id: "analytics-vendors", title: "Vendor Performance", href: "/admin/analytics/vendors" },
          { id: "analytics-products", title: "Product Performance", href: "/admin/analytics/products" },
          { id: "analytics-customers", title: "Customer Reports", href: "/admin/analytics/customers" },
          { id: "analytics-commissions", title: "Commission Reports", href: "/admin/analytics/commissions" },
          { id: "analytics-payouts", title: "Payout Reports", href: "/admin/analytics/payouts" },
          { id: "analytics-export", title: "Export Center", href: "/admin/analytics/export" },
        ],
      },
    ],
  },

  // 14-15. ADMINISTRATION
  {
    id: "administration",
    label: "Administration",
    items: [
      // 14. Staff, Roles & Security
      {
        id: "staff",
        title: "Staff, Roles & Security",
        icon: ShieldCheck,
        roles: ["ADMIN"],
        children: [
          { id: "staff-overview", title: "Staff Overview", href: "/admin/staff", roles: ["ADMIN"] },
          { id: "staff-admins", title: "Admin Accounts", href: "/admin/users?role=ADMIN", roles: ["ADMIN"] },
          { id: "staff-pending", title: "Pending Approvals", href: "/admin/staff/pending", roles: ["ADMIN"] },
          { id: "staff-management", title: "Staff Management", href: "/admin/staff/management", roles: ["ADMIN"] },
          { id: "staff-roles", title: "Roles & Permissions", href: "/admin/staff/roles", roles: ["ADMIN"] },
          { id: "staff-access", title: "Access Control", href: "/admin/access", roles: ["ADMIN"] },
          { id: "staff-audit", title: "Audit Logs", href: "/admin/audit-logs", roles: ["ADMIN"] },
          { id: "staff-security", title: "Login & Security", href: "/admin/staff/security", roles: ["ADMIN"] },
        ],
      },

      // 15. System Settings & Monitoring
      {
        id: "settings",
        title: "System Settings & Monitoring",
        icon: Settings,
        roles: ["ADMIN"],
        children: [
          { id: "settings-general", title: "General Settings", href: "/admin/settings", roles: ["ADMIN"] },
          { id: "settings-marketplace", title: "Marketplace Settings", href: "/admin/settings/marketplace", roles: ["ADMIN"] },
          { id: "settings-orders", title: "Order Settings", href: "/admin/settings/orders", roles: ["ADMIN"] },
          { id: "settings-payments", title: "Payment Settings", href: "/admin/settings/payments", roles: ["ADMIN"] },
          { id: "settings-commissions", title: "Commission Settings", href: "/admin/settings/commissions", roles: ["ADMIN"] },
          { id: "settings-notifications", title: "Email & Notifications", href: "/admin/settings/notifications", roles: ["ADMIN"] },
          { id: "settings-media", title: "Media & Upload Settings", href: "/admin/settings/media", roles: ["ADMIN"] },
          { id: "settings-integrations", title: "Integrations", href: "/admin/settings/integrations", roles: ["ADMIN"] },
          { id: "settings-health", title: "System Health", href: "/admin/system/health", roles: ["ADMIN"] },
          { id: "settings-errors", title: "Error Logs", href: "/admin/system/errors", roles: ["ADMIN"] },
          { id: "settings-monitoring", title: "Activity Monitoring", href: "/admin/system/monitoring", roles: ["ADMIN"] },
        ],
      },
    ],
  },
];

/** Note shown in empty navigation sections */
export const EMPTY_SECTION_NOTE = "No modules available yet";

function normalizeRoles(userRoles: string[] | undefined): string[] {
  return (userRoles || []).map((r) => String(r).toUpperCase());
}

/** Fail-safe visibility check: privileged items require an explicit role match. */
export function isItemVisible(item: AdminNavItem, userRoles: string[]): boolean {
  if (!item.roles || item.roles.length === 0) return true;
  const roles = normalizeRoles(userRoles);
  return item.roles.some((r) => roles.includes(r.toUpperCase()));
}

export function filterNavForRoles(
  nav: AdminNavSection[],
  userRoles: string[]
): AdminNavSection[] {
  return nav
    .map((section) => ({
      ...section,
      items: section.items
        .filter((item) => isItemVisible(item, userRoles))
        .map((item) => ({
          ...item,
          children: item.children?.filter((child) => isItemVisible(child, userRoles)),
        })),
    }))
    .filter((section) => section.items.length > 0);
}

function hrefParts(href: string): { pathname: string; search: URLSearchParams } {
  const [path, query = ""] = href.split("?");
  return { pathname: path, search: new URLSearchParams(query) };
}

function pathnameMatches(item: AdminNavItem, pathname: string): boolean {
  if (!item.href) return false;
  const { pathname: itemPath } = hrefParts(item.href);
  if (itemPath === pathname) return true;
  // Exact match only for the item path, plus explicit detail-page prefixes.
  return (item.matchPrefixes || []).some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function hasFilterQuery(item: AdminNavItem): boolean {
  if (!item.href) return false;
  const { search } = hrefParts(item.href);
  return NAV_FILTER_KEYS.some((k) => search.has(k));
}

function filterQueryMatches(item: AdminNavItem, current: URLSearchParams): boolean {
  if (!item.href) return false;
  const { search } = hrefParts(item.href);
  return NAV_FILTER_KEYS.every((k) => {
    if (!search.has(k)) return true;
    return current.get(k) === search.get(k);
  });
}

/**
 * Resolve the set of active navigation item ids for the current location.
 *
 * Handles two important cases:
 *  - Nested/detail routes (pathname prefix matching) so a vendor application
 *    detail page keeps its module active.
 *  - Links that share a pathname but differ by query (e.g. Orders statuses, or
 *    /admin/users vs /admin/users?role=ADMIN). Query-qualified links win
 *    *globally*: when any link whose href carries a filter query matches the URL,
 *    only those links (and their ancestor modules) are marked active. This keeps
 *    a bare sibling link in a different module from also lighting up.
 */
export function getActiveNavIds(
  nav: AdminNavSection[],
  pathname: string,
  search: string
): Set<string> {
  const current = new URLSearchParams(search || "");
  const active = new Set<string>();

  const leaves: Array<{ item: AdminNavItem; ancestors: string[] }> = [];
  const collect = (items: AdminNavItem[], ancestors: string[]) => {
    items.forEach((item) => {
      if (item.href) leaves.push({ item, ancestors });
      if (item.children && item.children.length > 0) {
        collect(item.children, [...ancestors, item.id]);
      }
    });
  };
  nav.forEach((section) => collect(section.items, []));

  const pathMatches = leaves.filter(({ item }) => pathnameMatches(item, pathname));
  const qualified = pathMatches.filter(
    ({ item }) => hasFilterQuery(item) && filterQueryMatches(item, current)
  );
  const chosen =
    qualified.length > 0 ? qualified : pathMatches.filter(({ item }) => !hasFilterQuery(item));

  chosen.forEach(({ item, ancestors }) => {
    active.add(item.id);
    ancestors.forEach((id) => active.add(id));
  });

  return active;
}

/** Default landing href for a module: its own link, or its first child link. */
export function getModuleDefaultHref(item: AdminNavItem): string | undefined {
  if (item.href) return item.href;
  return item.children?.find((child) => child.href)?.href;
}

/** First badge key found anywhere in a module's subtree (for sidebar badges). */
export function findModuleBadgeKey(item: AdminNavItem): AdminNavBadgeKey | undefined {
  if (item.badgeKey) return item.badgeKey;
  for (const child of item.children || []) {
    const found = findModuleBadgeKey(child);
    if (found) return found;
  }
  return undefined;
}

/**
 * Resolve the top-level module that owns the current location. Active nav ids
 * are checked first (honoring query filters); the longest path prefix is used as
 * a fallback so detail pages (e.g. /admin/vendors/applications/:id) keep their
 * module context and the in-page subsection tabs.
 */
export function getActiveModuleId(
  nav: AdminNavSection[],
  pathname: string,
  search: string
): string | undefined {
  const active = getActiveNavIds(nav, pathname, search);
  const current = new URLSearchParams(search || "");
  let fallback: { id: string; score: number } | undefined;

  for (const section of nav) {
    for (const item of section.items) {
      if (active.has(item.id)) return item.id;

      const leaves = item.children && item.children.length > 0 ? item.children : [item];
      for (const leaf of leaves) {
        if (!leaf.href) continue;
        const { pathname: leafPath, search: leafQuery } = hrefParts(leaf.href);
        const pathOk = pathname === leafPath || pathname.startsWith(`${leafPath}/`);
        if (!pathOk) continue;

        let queryOk = true;
        leafQuery.forEach((value, key) => {
          if (current.get(key) !== value) queryOk = false;
        });
        if (!queryOk) continue;

        const score = leafPath.length + (leafQuery.toString() ? 1000 : 0);
        if (!fallback || score > fallback.score) fallback = { id: item.id, score };
      }
    }
  }

  return fallback?.id;
}

/** All leaf hrefs — used by tests/verification to assert no dead links. */
export function collectLeafHrefs(nav: AdminNavSection[] = ADMIN_NAV): string[] {
  const hrefs: string[] = [];
  const walk = (items: AdminNavItem[]) => {
    items.forEach((item) => {
      if (item.href) hrefs.push(item.href);
      if (item.children) walk(item.children);
    });
  };
  nav.forEach((section) => walk(section.items));
  return hrefs;
}

/** Icon lookup used as a fallback for childless leaf items. */
export const NAV_ICON_FALLBACKS: Record<string, LucideIcon> = {
  vendors: Store,
  stores: Building2,
  applications: FileCheck,
  users: Users,
  active: UserCheck,
  suspended: UserX,
  products: Package,
  orders: ShoppingBag,
  processing: Clock,
  shipped: Truck,
  delivered: CheckCircle2,
  cancelled: XCircle,
  finance: DollarSign,
  staff: UserCog,
  create: UserPlus,
  activity: ScrollText,
  banned: Ban,
  insights: BarChart3,
  experience: Headset,
  reviews: Star,
  support: Headset,
  marketing: Megaphone,
  content: Globe,
  analytics: BarChart3,
  settings: Settings,
  payments: CreditCard,
  commissions: DollarSign,
};
