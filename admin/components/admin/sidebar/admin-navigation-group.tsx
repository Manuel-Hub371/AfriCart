"use client";

import type { AdminNavCounts, AdminNavSection } from "@/lib/navigation/admin-nav";
import { EMPTY_SECTION_NOTE } from "@/lib/navigation/admin-nav";
import { AdminNavigationItem } from "./admin-navigation-item";

export interface AdminNavigationGroupProps {
  section: AdminNavSection;
  activeIds: Set<string>;
  collapsed: boolean;
  counts: AdminNavCounts;
  countsLoading?: boolean;
  onNavigate: () => void;
}

export function AdminNavigationGroup({
  section,
  activeIds,
  collapsed,
  counts,
  countsLoading = false,
  onNavigate,
}: AdminNavigationGroupProps) {
  const isEmpty = section.items.length === 0;

  if (collapsed) {
    if (isEmpty) return null;
    return (
      <div className="py-1">
        <div className="mx-2 my-1.5 border-t border-neutral-200 dark:border-neutral-800" aria-hidden="true" />
        <ul className="space-y-0.5">
          {section.items.map((item) => (
            <AdminNavigationItem
              key={item.id}
              item={item}
              activeIds={activeIds}
              collapsed={collapsed}
              counts={counts}
              countsLoading={countsLoading}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <h2 className="px-3 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
        {section.label}
      </h2>

      {isEmpty ? (
        <p className="px-3 py-1 text-xs font-medium text-neutral-400 dark:text-neutral-500">
          {EMPTY_SECTION_NOTE}
        </p>
      ) : (
        <ul className="space-y-0.5">
          {section.items.map((item) => (
            <AdminNavigationItem
              key={item.id}
              item={item}
              activeIds={activeIds}
              collapsed={collapsed}
              counts={counts}
              countsLoading={countsLoading}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
