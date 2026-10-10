"use client";

import type { AdminNavCounts, AdminNavSection } from "@/lib/navigation/admin-nav";
import { EMPTY_SECTION_NOTE } from "@/lib/navigation/admin-nav";
import { AdminNavigationItem } from "./admin-navigation-item";

export interface AdminNavigationGroupProps {
  section: AdminNavSection;
  activeIds: Set<string>;
  collapsed: boolean;
  expandedGroups: Set<string>;
  onToggleGroup: (id: string) => void;
  counts: AdminNavCounts;
  countsLoading?: boolean;
  onNavigate: () => void;
  onExpandSidebar: () => void;
}

export function AdminNavigationGroup({
  section,
  activeIds,
  collapsed,
  expandedGroups,
  onToggleGroup,
  counts,
  countsLoading = false,
  onNavigate,
  onExpandSidebar,
}: AdminNavigationGroupProps) {
  const isEmpty = section.items.length === 0;

  if (collapsed) {
    // In the icon rail we hide group headings and rely on a thin divider. Empty
    // sections are omitted entirely so the rail only shows real destinations.
    if (isEmpty) return null;
    return (
      <div className="py-1">
        <div className="mx-3 my-2 border-t border-slate-800" aria-hidden="true" />
        <ul className="space-y-1">
          {section.items.map((item) => (
            <AdminNavigationItem
              key={item.id}
              item={item}
              activeIds={activeIds}
              collapsed={collapsed}
              expandedGroups={expandedGroups}
              onToggleGroup={onToggleGroup}
              counts={counts}
              countsLoading={countsLoading}
              onNavigate={onNavigate}
              onExpandSidebar={onExpandSidebar}
            />
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <h2 className="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
        {section.label}
      </h2>

      {isEmpty ? (
        <p className="px-3 py-1 text-xs font-medium italic text-slate-600">
          {EMPTY_SECTION_NOTE}
        </p>
      ) : (
        <ul className="space-y-1">
          {section.items.map((item) => (
            <AdminNavigationItem
              key={item.id}
              item={item}
              activeIds={activeIds}
              collapsed={collapsed}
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
    </div>
  );
}
