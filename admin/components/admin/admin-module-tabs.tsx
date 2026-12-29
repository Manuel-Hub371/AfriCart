"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth/context";
import {
  ADMIN_NAV,
  filterNavForRoles,
  getActiveModuleId,
  getActiveNavIds,
  type AdminNavSection,
} from "@/lib/navigation/admin-nav";
import { cn } from "@/lib/utils";

interface ResolvedModule {
  section: AdminNavSection;
  title: string;
  icon?: LucideIcon;
  children: { id: string; title: string; href: string }[];
}

/**
 * In-page subsection navigation for the active admin module.
 *
 * The global sidebar only lists the 15 main modules; each module's subsections
 * are surfaced here as a horizontal tab bar. Tabs are plain links to the
 * existing routes (including query-scoped sibling pages), so direct navigation,
 * browser history, refresh, and active state all keep working. Renders nothing
 * for childless modules or while no module is active.
 */
export function AdminModuleTabs() {
  const pathname = usePathname() || "";
  const searchParams = useSearchParams();
  const search = searchParams?.toString() || "";
  const { user } = useAuth();

  const nav = useMemo(() => filterNavForRoles(ADMIN_NAV, user?.roles || []), [user?.roles]);
  const moduleId = useMemo(() => getActiveModuleId(nav, pathname, search), [nav, pathname, search]);
  const activeIds = useMemo(() => getActiveNavIds(nav, pathname, search), [nav, pathname, search]);

  const resolved = useMemo<ResolvedModule | null>(() => {
    if (!moduleId) return null;
    for (const section of nav) {
      const item = section.items.find((entry) => entry.id === moduleId);
      if (item) {
        const children = (item.children || [])
          .filter((child) => Boolean(child.href))
          .map((child) => ({ id: child.id, title: child.title, href: child.href as string }));
        return { section, title: item.title, icon: item.icon, children };
      }
    }
    return null;
  }, [nav, moduleId]);

  if (!resolved || resolved.children.length < 2) return null;

  const Icon = resolved.icon;

  return (
    <div className="admin-module-tabs mx-auto mb-6 max-w-7xl">
      <div className="mb-3 flex items-center gap-2">
        {Icon && <Icon className="h-5 w-5 text-neutral-500 dark:text-neutral-400" aria-hidden="true" />}
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">{resolved.title}</h2>
        <span aria-hidden="true" className="text-xs text-neutral-400 dark:text-neutral-600">/</span>
        <span className="text-xs font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
          {resolved.section.label}
        </span>
      </div>

      <nav
        aria-label={`${resolved.title} sections`}
        className="border-b border-neutral-200 dark:border-neutral-800"
      >
        <ul className="no-scrollbar -mb-px flex items-center gap-1 overflow-x-auto">
          {resolved.children.map((child) => {
            const isActive = activeIds.has(child.id);
            return (
              <li key={child.id} className="flex-shrink-0">
                <Link
                  href={child.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-block whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "border-primary-700 text-primary-700 dark:border-primary-400 dark:text-primary-400"
                      : "border-transparent text-neutral-600 hover:border-neutral-300 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  {child.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
