"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  findModuleBadgeKey,
  getModuleDefaultHref,
  type AdminNavCounts,
  type AdminNavItem,
} from "@/lib/navigation/admin-nav";
import { AdminNavigationBadge } from "./admin-navigation-badge";

export interface AdminNavigationItemProps {
  item: AdminNavItem;
  activeIds: Set<string>;
  collapsed: boolean;
  counts: AdminNavCounts;
  countsLoading?: boolean;
  onNavigate: () => void;
}

function CollapsedTooltip({ label }: { label: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2.5 py-1.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 lg:block"
    >
      {label}
    </span>
  );
}

/**
 * A single sidebar entry. The administrator sidebar only ever renders the main
 * modules here: a module is a single link to its default subsection. Module
 * subsections live inside the module pages as tabs, never in the sidebar.
 */
export function AdminNavigationItem({
  item,
  activeIds,
  collapsed,
  counts,
  countsLoading = false,
  onNavigate,
}: AdminNavigationItemProps) {
  const isActive = activeIds.has(item.id);
  const Icon: LucideIcon | undefined = item.icon;
  const href = getModuleDefaultHref(item) || "#";
  const badgeKey = findModuleBadgeKey(item);
  const badgeValue = badgeKey ? counts[badgeKey] : undefined;

  const baseRow =
    "group relative flex w-full items-center gap-2.5 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:ring-primary-400 focus-visible:ring-offset-1 dark:ring-offset-neutral-900";

  const activeLeaf = "bg-primary-50 dark:bg-primary-950/50 text-primary-700 dark:text-primary-400 font-semibold";
  const activeIcon = "text-primary-700 dark:text-primary-400";
  const idle = "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-white";

  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={isActive ? "page" : undefined}
        aria-label={collapsed ? item.title : undefined}
        title={collapsed ? item.title : undefined}
        className={cn(baseRow, "px-3 py-2", collapsed && "justify-center", isActive ? activeLeaf : idle)}
      >
        {Icon ? (
          <Icon
            className={cn(
              "h-5 w-5 shrink-0 transition-colors",
              isActive
                ? activeIcon
                : "text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-700 dark:group-hover:text-neutral-300"
            )}
            aria-hidden="true"
          />
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              "ml-1 h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
              isActive
                ? "bg-primary-600 dark:bg-primary-400"
                : "bg-neutral-400 dark:bg-neutral-600 group-hover:bg-neutral-600 dark:group-hover:bg-neutral-400"
            )}
          />
        )}

        {!collapsed && <span className="truncate flex-1">{item.title}</span>}

        {(!collapsed || badgeKey) && (
          <AdminNavigationBadge value={badgeValue} loading={countsLoading} collapsed={collapsed} />
        )}

        {collapsed && <CollapsedTooltip label={item.title} />}
      </Link>
    </li>
  );
}
