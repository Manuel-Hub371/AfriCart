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
  /** Called after any navigation (used to close the mobile drawer). */
  onNavigate: () => void;
  /** Called when a collapsed group icon is pressed (re-expand the rail). */
  onExpandSidebar: () => void;
}

/** Accessible tooltip shown only in the collapsed (icon-only) rail. */
function CollapsedTooltip({ label }: { label: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-100 opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 lg:block"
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
    "group relative flex w-full items-center gap-3 rounded-xl text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900";
  const size = depth === 0 ? "px-3 py-2.5" : "px-3 py-2";
  const indent = collapsed ? "justify-center" : "";

  const activeLeaf =
    "bg-emerald-500/15 text-emerald-200 before:absolute before:left-0 before:top-1/2 before:h-5 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-emerald-400";
  const activeIcon = "text-emerald-300";
  const idle =
    "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100";

  const content = (
    <>
      {Icon ? (
        <Icon
          className={cn(
            "h-[18px] w-[18px] shrink-0 transition-colors",
            isActive ? activeIcon : "text-slate-500 group-hover:text-emerald-400"
          )}
          aria-hidden="true"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "ml-1 h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
            isActive ? "bg-emerald-400" : "bg-slate-600 group-hover:bg-emerald-400"
          )}
        />
      )}

      {!collapsed && <span className="truncate">{item.title}</span>}

      {!collapsed && hasChildren && (
        <ChevronRight
          className={cn(
            "ml-auto h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200",
            isOpen && "rotate-90",
            isActive && "text-emerald-400"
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
            indent,
            collapsed && "justify-center",
            isActive ? "text-emerald-200" : idle
          )}
        >
          {content}
          {collapsed && <CollapsedTooltip label={item.title} />}
        </button>

        {!collapsed && isOpen && (
          <ul className="mt-1 space-y-0.5 border-l border-slate-800 pl-3 ml-4">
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
          indent,
          isActive ? activeLeaf : idle
        )}
      >
        {content}
        {collapsed && <CollapsedTooltip label={item.title} />}
      </Link>
    </li>
  );
}
