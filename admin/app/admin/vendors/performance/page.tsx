"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Store,
  DollarSign,
  ShoppingBag,
  Star,
  RefreshCw,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { VendorManagementTabs } from "@/components/admin/vendor-management-tabs";
import { apiFetch } from "@/lib/api/client";

// Demo performance data
const topVendorsData = [
  { name: "TechHub Store", sales: 45200, orders: 342 },
  { name: "Fashion Plus", sales: 38900, orders: 289 },
  { name: "Home Essentials", sales: 32500, orders: 256 },
  { name: "Beauty Corner", sales: 28700, orders: 198 },
  { name: "Sports Pro", sales: 24300, orders: 167 },
];

const vendorGrowthData = [
  { month: "Jan", vendors: 12, revenue: 24500 },
  { month: "Feb", vendors: 19, revenue: 32800 },
  { month: "Mar", vendors: 15, revenue: 28900 },
  { month: "Apr", vendors: 28, revenue: 45200 },
  { month: "May", vendors: 22, revenue: 38600 },
  { month: "Jun", vendors: 35, revenue: 52400 },
];

export default function VendorPerformancePage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await apiFetch("/api/admin/dashboard");
      if (res.ok) {
        const data = await res.json();
        setMetrics(data.metrics);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load performance data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <>
        <VendorManagementTabs />
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <div className="w-10 h-10 border-3 border-neutral-200 dark:border-neutral-800 border-t-primary-600 dark:border-t-primary-500 rounded-full animate-spin" />
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Loading performance data...
          </p>
        </div>
      </>
    );
  }

  if (error || !metrics) {
    return (
      <>
        <VendorManagementTabs />
        <div className="max-w-md mx-auto mt-16">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-6 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-red-50 dark:bg-red-950/30 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-500" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-neutral-900 dark:text-white mb-1">
                Unable to Load Data
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {error || "Could not retrieve performance metrics"}
              </p>
            </div>
            <Button onClick={fetchData} size="sm">
              <RefreshCw className="w-4 h-4 mr-2" /> Try Again
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <VendorManagementTabs
        counts={{
          total: metrics.totalVendors,
          pending: metrics.pendingApplications,
          approved: metrics.approvedVendors,
          rejected: metrics.rejectedApplications,
          suspended: metrics.suspendedStores,
        }}
      />

      <div className="performance-page">
        <div className="page-header">
          <div>
            <h1 className="page-title">
              <TrendingUp className="title-icon" />
              Vendor Performance
            </h1>
            <p className="page-description">
              Analytics and metrics for vendor marketplace activity
            </p>
          </div>
          <div className="page-actions">
            <Button onClick={fetchData} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Performance KPIs */}
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-icon-wrapper kpi-icon-blue">
              <Store className="w-5 h-5" />
            </div>
            <div className="kpi-details">
              <p className="kpi-label">Active Vendors</p>
              <p className="kpi-value">{metrics.activeStores}</p>
              <p className="kpi-meta">Currently selling</p>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon-wrapper kpi-icon-green">
              <DollarSign className="w-5 h-5" />
            </div>
            <div className="kpi-details">
              <p className="kpi-label">Total Revenue</p>
              <p className="kpi-value">
                GH₵{metrics.totalRevenue.toLocaleString()}
              </p>
              <p className="kpi-meta">All vendors combined</p>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon-wrapper kpi-icon-purple">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="kpi-details">
              <p className="kpi-label">Total Orders</p>
              <p className="kpi-value">{metrics.totalOrders.toLocaleString()}</p>
              <p className="kpi-meta">Across all vendors</p>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon-wrapper kpi-icon-orange">
              <Star className="w-5 h-5" />
            </div>
            <div className="kpi-details">
              <p className="kpi-label">Avg. Performance</p>
              <p className="kpi-value">4.5</p>
              <p className="kpi-meta">Vendor rating</p>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="charts-grid">
          {/* Top Vendors by Sales */}
          <div className="chart-card">
            <div className="chart-header">
              <div>
                <h3 className="chart-title">Top Vendors by Sales</h3>
                <p className="chart-description">
                  Highest performing vendors this period
                </p>
              </div>
              <Link href="/admin/vendors/all">
                <Button variant="ghost" size="sm" className="text-xs">
                  View All <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
            <div className="chart-content">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topVendorsData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 5, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#E5E5E5"
                    className="dark:stroke-neutral-800"
                  />
                  <XAxis
                    type="number"
                    stroke="#A3A3A3"
                    style={{ fontSize: "12px" }}
                    tickFormatter={(value) => `₵${(value / 1000).toFixed(0)}k`}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="#A3A3A3"
                    width={120}
                    style={{ fontSize: "12px" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(255, 255, 255, 0.98)",
                      border: "1px solid #E5E5E5",
                      borderRadius: "8px",
                      padding: "12px",
                      fontSize: "13px",
                    }}
                    formatter={(value) => [
                      `GH₵${Number(value).toLocaleString()}`,
                      "Sales",
                    ]}
                  />
                  <Bar dataKey="sales" fill="#3B82F6" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Vendor Growth Trend */}
          <div className="chart-card">
            <div className="chart-header">
              <div>
                <h3 className="chart-title">Vendor Growth & Revenue</h3>
                <p className="chart-description">New vendors and revenue trend</p>
              </div>
            </div>
            <div className="chart-content">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={vendorGrowthData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#E5E5E5"
                    className="dark:stroke-neutral-800"
                  />
                  <XAxis
                    dataKey="month"
                    stroke="#A3A3A3"
                    style={{ fontSize: "12px" }}
                  />
                  <YAxis
                    yAxisId="left"
                    stroke="#3B82F6"
                    style={{ fontSize: "12px" }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#10B981"
                    style={{ fontSize: "12px" }}
                    tickFormatter={(value) => `₵${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(255, 255, 255, 0.98)",
                      border: "1px solid #E5E5E5",
                      borderRadius: "8px",
                      padding: "12px",
                      fontSize: "13px",
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "13px", paddingTop: "10px" }}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="vendors"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    dot={{ fill: "#3B82F6", r: 4 }}
                    name="New Vendors"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="revenue"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    dot={{ fill: "#10B981", r: 4 }}
                    name="Revenue (GH₵)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Performance Notice */}
        <div className="info-banner">
          <AlertCircle className="info-icon" />
          <div>
            <p className="info-title">Performance Data Notice</p>
            <p className="info-description">
              Detailed vendor performance metrics including sales, orders, ratings, and
              fulfillment rates require additional backend integration. Charts shown use
              demo data for layout purposes.
            </p>
          </div>
        </div>

        <style jsx>{`
          .performance-page {
            width: 100%;
            max-width: 1800px;
            min-width: 0;
            margin-inline: auto;
            padding: 32px;
          }

          .page-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 1rem;
            margin-bottom: 24px;
          }

          .page-title {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 1.75rem;
            font-weight: 600;
            color: rgb(23 23 23);
            margin: 0;
          }

          :global(.dark) .page-title {
            color: rgb(255 255 255);
          }

          .title-icon {
            width: 1.75rem;
            height: 1.75rem;
            color: rgb(126 34 206);
          }

          :global(.dark) .title-icon {
            color: rgb(192 132 252);
          }

          .page-description {
            font-size: 0.875rem;
            color: rgb(115 115 115);
            margin-top: 0.25rem;
          }

          :global(.dark) .page-description {
            color: rgb(163 163 163);
          }

          .page-actions {
            display: flex;
            gap: 0.75rem;
          }

          .kpi-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 1rem;
            margin-bottom: 24px;
          }

          .kpi-card {
            display: flex;
            align-items: center;
            gap: 1rem;
            background-color: rgb(255 255 255);
            border: 1px solid rgb(229 229 229);
            border-radius: 0.75rem;
            padding: 1.25rem;
          }

          :global(.dark) .kpi-card {
            background-color: rgb(23 23 23);
            border-color: rgb(38 38 38);
          }

          .kpi-icon-wrapper {
            width: 3rem;
            height: 3rem;
            border-radius: 0.625rem;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          }

          .kpi-icon-blue {
            background-color: rgb(239 246 255);
            color: rgb(37 99 235);
          }

          :global(.dark) .kpi-icon-blue {
            background-color: rgba(37, 99, 235, 0.1);
            color: rgb(96 165 250);
          }

          .kpi-icon-green {
            background-color: rgb(236 253 245);
            color: rgb(5 150 105);
          }

          :global(.dark) .kpi-icon-green {
            background-color: rgba(5, 150, 105, 0.1);
            color: rgb(52 211 153);
          }

          .kpi-icon-purple {
            background-color: rgb(250 245 255);
            color: rgb(126 34 206);
          }

          :global(.dark) .kpi-icon-purple {
            background-color: rgba(126, 34, 206, 0.1);
            color: rgb(192 132 252);
          }

          .kpi-icon-orange {
            background-color: rgb(255 247 237);
            color: rgb(234 88 12);
          }

          :global(.dark) .kpi-icon-orange {
            background-color: rgba(234, 88, 12, 0.1);
            color: rgb(251 146 60);
          }

          .kpi-details {
            flex: 1;
            min-width: 0;
          }

          .kpi-label {
            font-size: 0.75rem;
            font-weight: 600;
            color: rgb(115 115 115);
            margin: 0;
          }

          :global(.dark) .kpi-label {
            color: rgb(163 163 163);
          }

          .kpi-value {
            font-size: 1.5rem;
            font-weight: 700;
            color: rgb(23 23 23);
            margin: 0.25rem 0;
            line-height: 1;
          }

          :global(.dark) .kpi-value {
            color: rgb(255 255 255);
          }

          .kpi-meta {
            font-size: 0.6875rem;
            color: rgb(163 163 163);
            margin: 0;
          }

          :global(.dark) .kpi-meta {
            color: rgb(115 115 115);
          }

          .charts-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 1.5rem;
            margin-bottom: 24px;
          }

          .chart-card {
            background-color: rgb(255 255 255);
            border: 1px solid rgb(229 229 229);
            border-radius: 0.75rem;
            overflow: hidden;
            min-height: 400px;
          }

          :global(.dark) .chart-card {
            background-color: rgb(23 23 23);
            border-color: rgb(38 38 38);
          }

          .chart-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            padding: 1.25rem 1.5rem;
            border-bottom: 1px solid rgb(229 229 229);
          }

          :global(.dark) .chart-header {
            border-bottom-color: rgb(38 38 38);
          }

          .chart-title {
            font-size: 0.9375rem;
            font-weight: 600;
            color: rgb(23 23 23);
            margin: 0;
          }

          :global(.dark) .chart-title {
            color: rgb(255 255 255);
          }

          .chart-description {
            font-size: 0.75rem;
            color: rgb(115 115 115);
            margin-top: 0.125rem;
          }

          :global(.dark) .chart-description {
            color: rgb(163 163 163);
          }

          .chart-content {
            padding: 1.5rem;
            height: 320px;
          }

          .info-banner {
            display: flex;
            align-items: flex-start;
            gap: 1rem;
            padding: 1rem 1.25rem;
            background-color: rgb(239 246 255);
            border: 1px solid rgb(191 219 254);
            border-radius: 0.75rem;
          }

          :global(.dark) .info-banner {
            background-color: rgba(37, 99, 235, 0.1);
            border-color: rgba(37, 99, 235, 0.3);
          }

          .info-icon {
            width: 1.5rem;
            height: 1.5rem;
            color: rgb(37 99 235);
            flex-shrink: 0;
            margin-top: 0.125rem;
          }

          :global(.dark) .info-icon {
            color: rgb(96 165 250);
          }

          .info-title {
            font-size: 0.875rem;
            font-weight: 600;
            color: rgb(30 64 175);
            margin: 0;
          }

          :global(.dark) .info-title {
            color: rgb(147 197 253);
          }

          .info-description {
            font-size: 0.75rem;
            color: rgb(59 130 246);
            margin: 0;
            margin-top: 0.25rem;
            line-height: 1.5;
          }

          :global(.dark) .info-description {
            color: rgb(191 219 254);
          }

          @media (max-width: 1439px) {
            .performance-page {
              padding: 24px;
            }

            .kpi-grid {
              grid-template-columns: repeat(2, 1fr);
            }
          }

          @media (max-width: 1199px) {
            .performance-page {
              padding: 22px;
            }

            .charts-grid {
              grid-template-columns: 1fr;
            }
          }

          @media (max-width: 991px) {
            .performance-page {
              padding: 20px;
            }

            .page-header {
              flex-direction: column;
            }
          }

          @media (max-width: 767px) {
            .performance-page {
              padding: 16px;
            }

            .kpi-grid {
              grid-template-columns: 1fr;
            }
          }
        `}</style>
      </div>
    </>
  );
} DollarSign,
  RefreshCw,
  AlertCircle,
  ArrowRight,
  Award,
  Users,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { VendorManagementTabs } from "@/components/admin/vendor-management-tabs";
import { apiFetch } from "@/lib/api/client";

// Demo performance data
const topVendorsData = [
  { name: "Premium Electronics", revenue: 45000, orders: 234 },
  { name: "Fashion Hub", revenue: 38000, orders: 198 },
  { name: "Home Essentials", revenue: 32000, orders: 167 },
  { name: "Tech Solutions", revenue: 28000, orders: 145 },
  { name: "Beauty Corner", revenue: 25000, orders: 132 },
];

const monthlyPerformanceData = [
  { month: "Jan", totalSales: 85000, avgOrderValue: 450 },
  { month: "Feb", totalSales: 92000, avgOrderValue: 480 },
  { month: "Mar", totalSales: 88000, avgOrderValue: 465 },
  { month: "Apr", totalSales: 105000, avgOrderValue: 520 },
  { month: "May", totalSales: 98000, avgOrderValue: 495 },
  { month: "Jun", totalSales: 112000, avgOrderValue: 540 },
];

export default function VendorPerformancePage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const metricsRes = await apiFetch("/api/admin/dashboard");

      if (metricsRes.ok) {
        const metricsData = await metricsRes.json();
        setMetrics(metricsData.metrics);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load performance data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <>
        <VendorManagementTabs />
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <div className="w-10 h-10 border-3 border-neutral-200 dark:border-neutral-800 border-t-primary-600 dark:border-t-primary-500 rounded-full animate-spin" />
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Loading performance data...
          </p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <VendorManagementTabs />
        <div className="max-w-md mx-auto mt-16">
          <div className="bg-white dark:bg-neutr
