// Admin navigation registry.
//
// Single source of truth for the administrator sidebar. Rendering components
// consume this config; they never hardcode routes. Every entry maps to a real,
// existing admin route (or a real admin route with a supported query filter).
//
// Features that do NOT exist in the backend are intentionally omitted rather
// than faked. See the implementation report for the full gap list.

import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Ban,
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  FileCheck,
  Headset,
  LayoutDashboard,
  Package,
  ScrollText,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  UserX,
  XCircle,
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
  {
    id: "overview",
    label: "Overview",
    items: [
      {
        id: "dashboard",
        title: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: "marketplace",
    label: "Marketplace",
    items: [
      {
        id: "vendors-stores",
        title: "Vendors & Stores",
        icon: Store,
        children: [
          { id: "vendors-all", title: "All Vendors", href: "/admin/vendors" },
          {
            id: "vendors-pending",
            title: "Pending Approvals",
            href: "/admin/vendors/applications?status=PENDING_APPROVAL",
            badgeKey: "pendingApplications",
          },
          { id: "stores-all", title: "All Stores", href: "/admin/stores" },
          {
            id: "stores-suspended",
            title: "Suspended Vendors",
            href: "/admin/stores?status=SUSPENDED",
          },
          {
            id: "vendor-applications",
            title: "Vendor Applications",
            href: "/admin/vendors/applications?status=ALL",
          },
        ],
      },
      {
        id: "customers",
        title: "Customers",
        icon: Users,
        children: [
          { id: "customers-all", title: "All Customers", href: "/admin/users" },
          {
            id: "customers-active",
            title: "Active Customers",
            href: "/admin/users?status=ACTIVE",
          },
          {
            id: "customers-suspended",
            title: "Suspended Customers",
            href: "/admin/users?status=SUSPENDED",
          },
        ],
      },
      {
        id: "products",
        title: "Products & Categories",
        icon: Package,
        children: [
          { id: "products-all", title: "All Products", href: "/admin/products" },
        ],
      },
      {
        id: "orders",
        title: "Orders",
        icon: ShoppingBag,
        children: [
          { id: "orders-all", title: "All Orders", href: "/admin/orders" },
          {
            id: "orders-processing",
            title: "Processing",
            href: "/admin/orders?status=PROCESSING",
          },
          {
            id: "orders-shipped",
            title: "Shipped / In Transit",
            href: "/admin/orders?status=SHIPPED",
          },
          {
            id: "orders-delivered",
            title: "Delivered",
            href: "/admin/orders?status=DELIVERED",
          },
          {
            id: "orders-cancelled",
            title: "Cancelled",
            href: "/admin/orders?status=CANCELLED",
          },
        ],
      },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    items: [
      {
        id: "finance-overview",
        title: "Financial Overview",
        href: "/admin/finance",
        icon: DollarSign,
      },
    ],
  },
  {
    id: "experience",
    label: "Customer Experience",
    items: [],
  },
  {
    id: "insights",
    label: "Insights",
    items: [],
  },
  {
    id: "administration",
    label: "Administration",
    items: [
      {
        id: "staff",
        title: "Staff & Permissions",
        icon: UserCog,
        roles: ["ADMIN"],
        children: [
          {
            id: "staff-admins",
            title: "Admin Staff",
            href: "/admin/users?role=ADMIN",
            roles: ["ADMIN"],
          },
          {
            id: "staff-create",
            title: "Create Administrator",
            href: "/admin/register",
            roles: ["ADMIN"],
          },
          {
            id: "staff-activity",
            title: "Admin Activity Logs",
            href: "/admin/audit-logs",
            roles: ["ADMIN"],
          },
        ],
      },
    ],
  },
];

/** Sections that are part of the required information architecture but have no
 * implemented backend features yet. Rendered as a muted, non-interactive note
 * so administrators understand the gap without dead links. */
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
 *    detail page keeps "Vendors & Stores" active.
 *  - Sibling links that share a pathname but differ by query (e.g. Orders
 *    statuses). A query-specific link wins; a bare link is only active when no
 *    specific sibling matches. This prevents false multi-active states.
 */
export function getActiveNavIds(
  nav: AdminNavSection[],
  pathname: string,
  search: string
): Set<string> {
  const current = new URLSearchParams(search || "");
  const active = new Set<string>();

  const visit = (items: AdminNavItem[]): boolean => {
    const leaves = items.filter((i) => i.href);
    const qualified = leaves.filter(
      (i) => hasFilterQuery(i) && pathnameMatches(i, pathname) && filterQueryMatches(i, current)
    );

    if (qualified.length > 0) {
      qualified.forEach((i) => active.add(i.id));
    } else {
      leaves.filter((i) => pathnameMatches(i, pathname)).forEach((i) => active.add(i.id));
    }

    items.forEach((item) => {
      if (item.children && item.children.length > 0) {
        const childActive = visit(item.children);
        if (childActive) active.add(item.id);
      }
    });

    return items.some((item) => active.has(item.id));
  };

  nav.forEach((section) => visit(section.items));
  return active;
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
};
