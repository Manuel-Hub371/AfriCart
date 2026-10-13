"use client";

import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { Store, Users, Package, TrendingUp } from "lucide-react";

export default function MarketplacePerformancePage() {
  return (
    <AdminPageShell
      title="Marketplace Performance"
      description="Vendor and marketplace health metrics"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: "Active Vendors", value: "0", icon: Store, color: "blue" },
          { label: "Active Stores", value: "0", icon: Store, color: "green" },
          { label: "Listed Products", value: "0", icon: Package, color: "purple" },
          { label: "Customer Base", value: "0", icon: Users, color: "amber" },
        ].map((metric, idx) => (
          <div key={idx} className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">
                {metric.label}
              </span>
              <div className={`w-10 h-10 rounded-lg bg-${metric.color}-100 flex items-center justify-center`}>
                <metric.icon className={`w-5 h-5 text-${metric.color}-700`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-neutral-900">{metric.value}</p>
            <p className="text-xs text-neutral-600 mt-2">Awaiting backend integration</p>
          </div>
        ))}
      </div>
    </AdminPageShell>
  );
}
