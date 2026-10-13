"use client";

import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminNavCounts, AdminNavItem } from "@/lib/navigation/admin-nav";
import { AdminNavigationBadge } from "./admin-navigation-badge";

export interface AdminNavigationItemProps {
  item: AdminNavItem;
  activeIds: Set<string>;
  collapsed: boolean;
  depth?: number;
  expandedGroups: Set<string>;
  onToggleGroup: (id: string) => void;
  counts: AdminNavCounts;
  countsLoading?: boolean;
  onNavigate: () => void;
  onExpandSidebar: () => void;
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

export function AdminNavigationItem({
  item,
  activeIds,
  collapsed,
  depth = 0,
  expandedGroups,
  onToggleGroup,
  counts,
  countsLoading = false,
  onNavigate,
  onExpandSidebar,
}: AdminNavigationItemProps) {
  const hasChildren = Boolean(item.children && item.children.length > 0);
  const isActive = activeIds.has(item.id);
  const isOpen = hasChildren ? expandedGroups.has(item.id) && !collapsed : false;
  const Icon: LucideIcon | undefined = item.icon;

  const badgeValue = item.badgeKey ? counts[item.badgeKey] : undefined;

  const baseRow =
    "group relative flex w-full items-center gap-2.5 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:ring-primary-400 focus-visible:ring-offset-1 dark:ring-offset-neutral-900";
  const size = depth === 0 ? "px-3 py-2" : "px-3 py-1.5";

  const activeLeaf = "bg-primary-50 dark:bg-primary-950/50 text-primary-700 dark:text-primary-400 font-semibold";
  const activeIcon = "text-primary-700 dark:text-primary-400";
  const idle = "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-white";

  const content = (
    <>
      {Icon ? (
        <Icon
          className={cn(
            "h-5 w-5 shrink-0 transition-colors",
            isActive ? activeIcon : "text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-700 dark:group-hover:text-neutral-300"
          )}
          aria-hidden="true"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "ml-1 h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
            isActive ? "bg-primary-600 dark:bg-primary-400" : "bg-neutral-400 dark:bg-neutral-600 group-hover:bg-neutral-600 dark:group-hover:bg-neutral-400"
          )}
        />
      )}

      {!collapsed && <span className="truncate flex-1">{item.title}</span>}

      {!collapsed && hasChildren && (
        <ChevronRight
          className={cn(
            "h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500 transition-transform duration-200",
            isOpen && "rotate-90",
            isActive && "text-primary-600 dark:text-primary-400"
          )}
          aria-hidden="true"
        />
      )}

      {(!collapsed || item.badgeKey) && (
        <AdminNavigationBadge
          value={badgeValue}
          loading={countsLoading}
          collapsed={collapsed}
        />
      )}
    </>
  );

  if (hasChildren) {
    return (
      <li>
        <button
          type="button"
          onClick={() => {
            if (collapsed) {
              onExpandSidebar();
              onToggleGroup(item.id);
            } else {
              onToggleGroup(item.id);
            }
          }}
          aria-expanded={isOpen}
          aria-label={collapsed ? item.title : undefined}
          className={cn(
            baseRow,
            size,
            collapsed && "justify-center",
            isActive ? "text-primary-700 font-semibold" : idle
          )}
        >
          {content}
          {collapsed && <CollapsedTooltip label={item.title} />}
        </button>

        {!collapsed && isOpen && (
          <ul className="mt-0.5 space-y-0.5 border-l-2 border-neutral-200 dark:border-neutral-700 pl-3 ml-6">
            {item.children!.map((child) => (
              <AdminNavigationItem
                key={child.id}
                item={child}
                activeIds={activeIds}
                collapsed={collapsed}
                depth={depth + 1}
                expandedGroups={expandedGroups}
                onToggleGroup={onToggleGroup}
                counts={counts}
                countsLoading={countsLoading}
                onNavigate={onNavigate}
                onExpandSidebar={onExpandSidebar}
              />
            ))}
          </ul>
        )}
      </li>
    );
  }

  return (
    <li>
      <Link
        href={item.href || "#"}
        onClick={onNavigate}
        aria-current={isActive ? "page" : undefined}
        aria-label={collapsed ? item.title : undefined}
        title={collapsed ? item.title : undefined}
        className={cn(
          baseRow,
          size,
          collapsed && "justify-center",
          isActive ? activeLeaf : idle
        )}
      >
        {content}
        {collapsed && <CollapsedTooltip label={item.title} />}
      </Link>
    </li>
  );
}
