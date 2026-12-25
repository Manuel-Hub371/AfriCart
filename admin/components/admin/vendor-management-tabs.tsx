"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  Clock,
  CheckCircle,
  XCircle,
  Ban,
  TrendingUp,
} from "lucide-react";

interface VendorTabProps {
  counts?: {
    total?: number;
    pending?: number;
    approved?: number;
    rejected?: number;
    suspended?: number;
  };
}

export function VendorManagementTabs({ counts }: VendorTabProps) {
  const pathname = usePathname();

  const tabs = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      href: "/admin/vendors",
      count: null,
    },
    {
      id: "all",
      label: "All Vendors",
      icon: Store,
      href: "/admin/vendors/all",
      count: counts?.total,
    },
    {
      id: "pending",
      label: "Pending",
      icon: Clock,
      href: "/admin/vendors/applications",
      count: counts?.pending,
      highlight: (counts?.pending || 0) > 0,
    },
    {
      id: "approved",
      label: "Approved",
      icon: CheckCircle,
      href: "/admin/vendors/approved",
      count: counts?.approved,
    },
    {
      id: "rejected",
      label: "Rejected",
      icon: XCircle,
      href: "/admin/vendors/rejected",
      count: counts?.rejected,
    },
    {
      id: "suspended",
      label: "Suspended",
      icon: Ban,
      href: "/admin/vendors/suspended",
      count: counts?.suspended,
    },
    {
      id: "performance",
      label: "Performance",
      icon: TrendingUp,
      href: "/admin/vendors/performance",
      count: null,
    },
  ];

  return (
    <div className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
      <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide px-6">
        {tabs.map((tab) => {
          const isActive = 
            (tab.href === "/admin/vendors" && pathname === "/admin/vendors") ||
            (tab.href !== "/admin/vendors" && pathname?.startsWith(tab.href));
          
          const Icon = tab.icon;

          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={`
                flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap
                border-b-2 transition-colors relative
                ${
                  isActive
                    ? "border-primary-600 dark:border-primary-500 text-primary-700 dark:text-primary-400"
                    : "border-transparent text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 hover:border-neutral-300 dark:hover:border-neutral-700"
                }
              `}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== null && tab.count !== undefined && (
                <span
                  className={`
                    px-2 py-0.5 text-xs font-bold rounded-full
                    ${
                      tab.highlight
                        ? "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400"
                        : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                    }
                  `}
                >
                  {tab.count}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
