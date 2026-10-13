"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Store,
  Package,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Clock,
  ChevronDown,
  Calendar,
  FileText,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminMetricsDTO } from "@/shared/types/admin";
import { apiFetch } from "@/lib/api/client";

export function AdminOverview() {
  const [metrics, setMetrics] = useState<AdminMetricsDTO | null>(null);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState("Last 7 Days");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dashRes, logsRes] = await Promise.all([
        apiFetch("/api/admin/dashboard"),
        apiFetch("/api/admin/audit-logs?limit=8"),
      ]);

      if (!dashRes.ok) {
        throw new Error("Failed to fetch dashboard metrics");
      }

      const dashData = await dashRes.json();
      setMetrics(dashData.metrics);

      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setRecentLogs(logsData.logs || []);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load admin metrics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-10 h-10 border-3 border-neutral-200 dark:border-neutral-800 border-t-primary-600 dark:border-t-primary-500 rounded-full animate-spin" />
        <p className="text-sm text-neutral-600 dark:text-neutral-400">Loading dashboard...</p>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="max-w-md mx-auto mt-16">
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-6 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-red-50 dark:bg-red-950/30 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-500" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-neutral-900 dark:text-white mb-1">Unable to Load Dashboard</h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">{error || "Could not retrieve metrics"}</p>
          </div>
          <Button onClick={fetchDashboardData} size="sm" className="btn-primary">
            <RefreshCw className="w-4 h-4 mr-2" /> Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Clean Professional Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white">Dashboard Overview</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-0.5">
            Monitor your marketplace performance at a glance
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Date Range Selector */}
          <div className="relative">
            <button className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors">
              <Calendar className="w-4 h-4" />
              <span>{selectedPeriod}</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
          
          <Button
            onClick={fetchDashboardData}
            size="sm"
            variant="outline"
            className="border-neutral-300 dark:border-neutral-700"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Pending Actions Alert - Only show when relevant */}
      {metrics.pendingApplications > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-lg p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-amber-700 dark:text-amber-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
                  {metrics.pendingApplications} vendor {metrics.pendingApplications === 1 ? "application" : "applications"} awaiting review
                </p>
                <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">Requires immediate attention</p>
              </div>
            </div>
            <Link href="/admin/vendors/applications">
              <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white flex-shrink-0">
                Review <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Key Performance Indicators - Clean Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-green-50 dark:bg-green-950/30 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600 dark:text-green-500" />
            </div>
            <div className="text-right">
              <div className="inline-flex items-center text-xs font-medium text-green-600 dark:text-green-500">
                <TrendingUp className="w-3 h-3 mr-1" />
                <span>12.5%</span>
              </div>
            </div>
          </div>
          <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">Total Revenue</p>
          <p className="text-2xl font-semibold text-neutral-900 dark:text-white mt-1">
            GH₵{metrics.totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
        </div>

        {/* Total Orders */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-blue-600 dark:text-blue-500" />
            </div>
            <div className="text-right">
              <div className="inline-flex items-center text-xs font-medium text-green-600 dark:text-green-500">
                <TrendingUp className="w-3 h-3 mr-1" />
                <span>8.2%</span>
              </div>
            </div>
          </div>
          <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">Total Orders</p>
          <p className="text-2xl font-semibold text-neutral-900 dark:text-white mt-1">{metrics.totalOrders.toLocaleString()}</p>
        </div>

        {/* Active Vendors */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-950/30 flex items-center justify-center">
              <Store className="w-5 h-5 text-purple-600 dark:text-purple-500" />
            </div>
            <div className="text-right">
              <div className="inline-flex items-center text-xs font-medium text-green-600 dark:text-green-500">
                <TrendingUp className="w-3 h-3 mr-1" />
                <span>5.1%</span>
              </div>
            </div>
          </div>
          <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">Active Vendors</p>
          <p className="text-2xl font-semibold text-neutral-900 dark:text-white mt-1">{metrics.activeStores}</p>
        </div>

        {/* Total Customers */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-orange-50 dark:bg-orange-950/30 flex items-center justify-center">
              <Users className="w-5 h-5 text-orange-600 dark:text-orange-500" />
            </div>
            <div className="text-right">
              <div className="inline-flex items-center text-xs font-medium text-green-600 dark:text-green-500">
                <TrendingUp className="w-3 h-3 mr-1" />
                <span>15.8%</span>
              </div>
            </div>
          </div>
          <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">Total Customers</p>
          <p className="text-2xl font-semibold text-neutral-900 dark:text-white mt-1">{metrics.totalUsers.toLocaleString()}</p>
        </div>
      </div>

      {/* Secondary Metrics - Compact Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Pending Approvals</p>
          <p className="text-xl font-semibold text-amber-600 dark:text-amber-500">{metrics.pendingApplications}</p>
        </div>
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Total Products</p>
          <p className="text-xl font-semibold text-neutral-900 dark:text-white">{metrics.totalProducts.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Suspended Stores</p>
          <p className="text-xl font-semibold text-red-600 dark:text-red-500">{metrics.suspendedStores}</p>
        </div>
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Approved Vendors</p>
          <p className="text-xl font-semibold text-green-600 dark:text-green-500">{metrics.approvedVendors}</p>
        </div>
      </div>

      {/* Two Column Layout for Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Analytics Chart - Takes 2 columns */}
        <div className="lg:col-span-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">Sales & Revenue Trends</h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">Revenue performance over time</p>
          </div>
          <div className="p-6">
            {/* Chart placeholder - Will integrate charting library */}
            <div className="h-64 flex items-center justify-center bg-neutral-50 dark:bg-neutral-800/50 rounded border-2 border-dashed border-neutral-300 dark:border-neutral-700">
              <div className="text-center">
                <TrendingUp className="w-8 h-8 text-neutral-400 dark:text-neutral-600 mx-auto mb-2" />
                <p className="text-sm text-neutral-600 dark:text-neutral-400">Chart will be integrated here</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-1">Line/Area chart showing revenue trends</p>
              </div>
            </div>
          </div>
        </div>

        {/* Order Status Distribution - 1 column */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">Order Status</h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">Current distribution</p>
          </div>
          <div className="p-6">
            {/* Donut chart placeholder */}
            <div className="h-64 flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <span className="text-neutral-700 dark:text-neutral-300">Delivered</span>
                    </div>
                    <span className="font-medium text-neutral-900 dark:text-white">45%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      <span className="text-neutral-700 dark:text-neutral-300">Processing</span>
                    </div>
                    <span className="font-medium text-neutral-900 dark:text-white">30%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                      <span className="text-neutral-700 dark:text-neutral-300">Pending</span>
                    </div>
                    <span className="font-medium text-neutral-900 dark:text-white">18%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <span className="text-neutral-700 dark:text-neutral-300">Cancelled</span>
                    </div>
                    <span className="font-medium text-neutral-900 dark:text-white">7%</span>
                  </div>
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-500 pt-2">Donut chart visualization pending</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity - Clean List Design */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">Recent Activity</h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">Latest administrative actions</p>
          </div>
          <Link href="/admin/audit-logs">
            <Button variant="ghost" size="sm" className="text-xs text-primary-600 dark:text-primary-500 hover:text-primary-700 dark:hover:text-primary-400">
              View All <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </Link>
        </div>

        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {recentLogs.length > 0 ? (
            recentLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="px-6 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="px-2 py-0.5 text-xs font-medium rounded bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-400 flex-shrink-0">
                      {log.action}
                    </span>
                    <span className="text-sm font-medium text-neutral-900 dark:text-white truncate">{log.actor}</span>
                    <span className="text-neutral-400 dark:text-neutral-600 flex-shrink-0">→</span>
                    <span className="text-sm text-neutral-600 dark:text-neutral-400 truncate">{log.targetResource}</span>
                  </div>
                  <span className="text-xs text-neutral-500 dark:text-neutral-500 flex-shrink-0">
                    {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="px-6 py-12 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mb-3">
                <FileText className="w-6 h-6 text-neutral-400 dark:text-neutral-600" />
              </div>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
