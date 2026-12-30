"use client";

import { useState, useEffect, useCallback } from "react";
import VendorSidebar from "@/components/vendor/vendor-sidebar";
import VendorTopbar from "@/components/vendor/vendor-topbar";
import { Button } from "@/components/ui/button";
import { RevenueChart } from "@/components/vendor/revenue-chart";
import { SalesChart } from "@/components/vendor/sales-chart";
import { CustomerChart } from "@/components/vendor/customer-chart";
import { TrafficChart } from "@/components/vendor/traffic-chart";
import { TopProductsTable } from "@/components/vendor/top-products-table";
import {
  Download,
  RefreshCw,
  DollarSign,
  ShoppingCart,
  Package,
  TrendingUp,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api/client";

const currency = (value: number) =>
  `GH₵${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function AnalyticsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/api/vendor/analytics");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to load vendor analytics");
      }
      setAnalyticsData(data);
    } catch (err: any) {
      setError(err.message || "Failed to load vendor analytics");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const kpis = analyticsData?.kpis || {};

  const handleExport = () => {
    if (!analyticsData) return;
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Metric,Value"]
        .concat([
          `"Gross Revenue",${kpis.totalRevenue ?? 0}`,
          `"Total Orders",${kpis.totalOrders ?? 0}`,
          `"Units Sold",${kpis.unitsSold ?? 0}`,
          `"Average Order Value",${kpis.avgOrderValue ?? 0}`,
        ])
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `vendor_analytics_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const revenue = kpis.totalRevenue ?? 0;
  const orders = kpis.totalOrders ?? 0;
  const unitsSold = kpis.unitsSold ?? 0;
  const aov = kpis.avgOrderValue ?? 0;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <VendorSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <VendorTopbar
          onMenuClick={() => setSidebarOpen(true)}
          breadcrumbs={[
            { label: "Dashboard", href: "/vendor" },
            { label: "Analytics" },
          ]}
        />

        <main className="flex-1 overflow-auto">
          <div className="p-6 lg:p-8 max-w-[1600px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900 mb-1">
                  Analytics &amp; Performance
                </h1>
                <p className="text-gray-600 text-sm">
                  Real-time sales velocity, order volumes, revenue metrics, and best-selling product performance.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={fetchAnalytics}
                  className="h-10 w-10 p-0 border-gray-200 hover:bg-gray-50 rounded-xl"
                >
                  <RefreshCw className="h-4 w-4 text-gray-600" />
                </Button>
                <Button
                  variant="outline"
                  onClick={handleExport}
                  disabled={!analyticsData}
                  className="h-10 px-4 border-gray-200 hover:bg-gray-50 rounded-xl"
                >
                  <Download className="h-4 w-4 mr-2 text-gray-600" />
                  Export CSV
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="py-24 text-center bg-white rounded-2xl border border-gray-200 shadow-sm">
                <Loader2 className="h-10 w-10 text-emerald-600 animate-spin mx-auto mb-3" />
                <p className="text-gray-500 font-medium text-sm">Loading analytics parameters...</p>
              </div>
            ) : error ? (
              <div className="py-24 text-center bg-white rounded-2xl border border-red-200 shadow-sm">
                <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-3" />
                <p className="text-red-700 text-sm mb-4">{error}</p>
                <Button onClick={fetchAnalytics} variant="outline" className="rounded-xl">
                  Try Again
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-500">Gross Sales Revenue</span>
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                        <DollarSign className="h-5 w-5" />
                      </div>
                    </div>
                    <h3 className="text-3xl font-extrabold text-gray-900">{currency(revenue)}</h3>
                    <p className="text-xs text-gray-400 mt-1">Total completed order sales</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-500">Total Customer Orders</span>
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                        <ShoppingCart className="h-5 w-5" />
                      </div>
                    </div>
                    <h3 className="text-3xl font-extrabold text-blue-600">{orders}</h3>
                    <p className="text-xs text-gray-400 mt-1">Processed orders count</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-500">Total Merchandise Units Sold</span>
                      <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                        <Package className="h-5 w-5" />
                      </div>
                    </div>
                    <h3 className="text-3xl font-extrabold text-amber-600">{unitsSold}</h3>
                    <p className="text-xs text-gray-400 mt-1">Individual items fulfilled</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-500">Average Order Value (AOV)</span>
                      <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                        <TrendingUp className="h-5 w-5" />
                      </div>
                    </div>
                    <h3 className="text-3xl font-extrabold text-purple-600">{currency(aov)}</h3>
                    <p className="text-xs text-gray-400 mt-1">Revenue per completed order</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                  <RevenueChart data={analyticsData?.revenueSeries} />
                  <SalesChart data={analyticsData?.salesByCategory} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                  <CustomerChart data={analyticsData?.customerGrowth} />
                  <TrafficChart data={analyticsData?.trafficChannels} />
                </div>

                <TopProductsTable products={analyticsData?.topProducts || []} />
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
