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
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminMetricsDTO } from "@/shared/types/admin";
import { apiFetch } from "@/lib/api/client";

export function AdminOverview() {
  const [metrics, setMetrics] = useState<AdminMetricsDTO | null>(null);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dashRes, logsRes] = await Promise.all([
        apiFetch("/api/admin/dashboard"),
        apiFetch("/api/admin/audit-logs?limit=5"),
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
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <div className="w-12 h-12 border-4 border-primary-200 dark:border-primary-900 border-t-primary-700 dark:border-t-primary-400 rounded-full animate-spin" />
        <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Loading dashboard...</p>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="max-w-lg mx-auto mt-12">
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl p-6 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">Failed to Load Dashboard</h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">{error || "Could not retrieve platform metrics."}</p>
          <Button onClick={fetchDashboardData} className="btn-primary mt-4">
            <RefreshCw className="w-4 h-4 mr-2" /> Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Premium Header with Gradient */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-premium p-8 shadow-premium-lg">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Dashboard Overview</h1>
            <p className="text-blue-100">
              Real-time marketplace metrics and operational insights
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={fetchDashboardData}
              variant="outline"
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-sm"
            >
              <RefreshCw className="w-4 h-4 mr-2" /> Refresh
            </Button>
            <Link href="/admin/analytics">
              <Button className="bg-white text-primary-700 hover:bg-blue-50">
                <BarChart3 className="w-4 h-4 mr-2" /> View Analytics
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Pending Applications Alert */}
      {metrics.pendingApplications > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border border-amber-200 dark:border-amber-900/50 rounded-xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shrink-0 shadow-lg">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-amber-900 dark:text-amber-100 mb-1">
                  {metrics.pendingApplications} Vendor {metrics.pendingApplications === 1 ? "Application" : "Applications"} Pending
                </h3>
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  Awaiting review and verification • Requires immediate attention
                </p>
              </div>
            </div>
            <Link href="/admin/vendors/applications">
              <Button className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-md shrink-0">
                Review Applications <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Primary Metrics Grid - Modern Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Pending Applications Card */}
        <div className="group relative overflow-hidden bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 hover:shadow-premium-lg transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-500/10 to-orange-500/5 rounded-full blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">Pending Applications</span>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Clock className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold text-neutral-900 dark:text-white mb-2">{metrics.pendingApplications}</p>
            <Link href="/admin/vendors/applications" className="text-sm font-medium text-primary-700 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 inline-flex items-center group/link">
              Review now 
              <ArrowUpRight className="w-4 h-4 ml-1 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Active Stores Card */}
        <div className="group relative overflow-hidden bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 hover:shadow-premium-lg transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-cyan-500/5 rounded-full blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">Active Stores</span>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Store className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold text-neutral-900 dark:text-white mb-1">{metrics.activeStores}</p>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">{metrics.approvedVendors} Approved Vendors</p>
          </div>
        </div>

        {/* Total Users Card */}
        <div className="group relative overflow-hidden bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 hover:shadow-premium-lg transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/10 to-pink-500/5 rounded-full blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">Total Users</span>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold text-neutral-900 dark:text-white mb-1">{metrics.totalUsers}</p>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">{metrics.totalVendors} Vendor Accounts</p>
          </div>
        </div>

        {/* Gross Revenue Card */}
        <div className="group relative overflow-hidden bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 hover:shadow-premium-lg transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-500/10 to-emerald-500/5 rounded-full blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">Gross Revenue</span>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold text-green-700 dark:text-green-400 mb-1">
              GH₵{metrics.totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">{metrics.totalOrders} Total Orders</p>
          </div>
        </div>
      </div>

      {/* Secondary Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Rejected Apps", value: metrics.rejectedApplications, color: "red", trend: null },
          { label: "Changes Requested", value: metrics.changesRequestedApplications, color: "amber", trend: null },
          { label: "Suspended Stores", value: metrics.suspendedStores, color: "neutral", trend: null },
          { label: "Total Products", value: metrics.totalProducts, color: "blue", trend: "+12%" },
        ].map((metric, idx) => (
          <div key={idx} className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 hover:shadow-md transition-shadow">
            <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 block mb-2">{metric.label}</span>
            <div className="flex items-end justify-between">
              <p className={`text-2xl font-bold text-${metric.color}-600 dark:text-${metric.color}-400`}>{metric.value}</p>
              {metric.trend && (
                <span className="text-xs font-medium text-green-600 dark:text-green-400 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-0.5" />
                  {metric.trend}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity - Modern Design */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 p-6 bg-neutral-50 dark:bg-neutral-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <Activity className="w-5 h-5 text-primary-700 dark:text-primary-400" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-neutral-900 dark:text-white">Recent Admin Activity</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">Latest administrative actions and audit trail</p>
            </div>
          </div>
          <Link href="/admin/audit-logs">
            <Button variant="ghost" className="text-primary-700 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 text-sm">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        <div className="p-6">
          {recentLogs.length > 0 ? (
            <div className="space-y-3">
              {recentLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-700/50 hover:border-primary-200 dark:hover:border-primary-800 transition-colors">
                  <div className="flex items-center gap-4 flex-1">
                    <span className="px-3 py-1 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-semibold text-xs">
                      {log.action}
                    </span>
                    <span className="font-medium text-neutral-900 dark:text-white text-sm">{log.actor}</span>
                    <span className="text-neutral-400 dark:text-neutral-600">→</span>
                    <span className="text-neutral-600 dark:text-neutral-400 text-sm">{log.targetResource}</span>
                  </div>
                  <span className="text-neutral-500 dark:text-neutral-500 text-xs">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mb-4">
                <Activity className="w-8 h-8 text-neutral-400 dark:text-neutral-600" />
              </div>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">No recent activity recorded.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
