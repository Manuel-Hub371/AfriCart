"use client";

import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { TrendingUp, DollarSign, ShoppingCart, Package } from "lucide-react";

export default function SalesOverviewPage() {
  return (
    <AdminPageShell
      title="Sales Overview"
      description="Detailed sales metrics and performance trends"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">
              Total Sales
            </span>
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-700" />
            </div>
          </div>
          <p className="text-3xl font-bold text-neutral-900">GH₵ 0.00</p>
          <p className="text-xs text-green-600 mt-2 flex items-center">
            <TrendingUp className="w-3 h-3 mr-1" /> Awaiting backend integration
          </p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">
              Orders
            </span>
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-blue-700" />
            </div>
          </div>
          <p className="text-3xl font-bold text-neutral-900">0</p>
          <p className="text-xs text-neutral-600 mt-2">Awaiting backend integration</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">
              Products Sold
            </span>
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Package className="w-5 h-5 text-purple-700" />
            </div>
          </div>
          <p className="text-3xl font-bold text-neutral-900">0</p>
          <p className="text-xs text-neutral-600 mt-2">Awaiting backend integration</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">
              Avg Order Value
            </span>
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-amber-700" />
            </div>
          </div>
          <p className="text-3xl font-bold text-neutral-900">GH₵ 0.00</p>
          <p className="text-xs text-neutral-600 mt-2">Awaiting backend integration</p>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg p-6">
        <h3 className="text-base font-semibold text-neutral-900 mb-4">Sales Performance</h3>
        <p className="text-sm text-neutral-600">
          This module will display sales trends, charts, and analytics once the backend API is integrated.
        </p>
      </div>
    </AdminPageShell>
  );
}
