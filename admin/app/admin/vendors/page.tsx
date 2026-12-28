"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Store,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  Ban,
  TrendingUp,
  RefreshCw,
  ArrowRight,
  FileCheck,
  Activity,
  AlertCircle,
} from "lucide-react";
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { VendorManagementTabs } from "@/components/admin/vendor-management-tabs";
import { AdminMetricsDTO } from "@/shared/types/admin";
import { apiFetch } from "@/lib/api/client";

// Demo chart data
const vendorRegistrationData = [
  { month: "Jan", vendors: 12 },
  { month: "Feb", vendors: 19 },
  { month: "Mar", vendors: 15 },
  { month: "Apr", vendors: 28 },
  { month: "May", vendors: 22 },
  { month: "Jun", vendors: 35 },
];

export default function VendorManagementOverviewPage() {
  const [metrics, setMetrics] = useState<AdminMetricsDTO | null>(null);
  const [recentApplications, setRecentApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [dashRes, appsRes] = await Promise.all([
        apiFetch("/api/admin/dashboard"),
        apiFetch("/api/admin/vendors/applications?status=PENDING_APPROVAL&limit=5"),
      ]);

      if (!dashRes.ok) {
        throw new Error("Failed to fetch metrics");
      }

      const dashData = await dashRes.json();
      setMetrics(dashData.metrics);

      if (appsRes.ok) {
        const appsData = await appsRes.json();
        setRecentApplications(appsData.items || []);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <>
        <VendorManagementTabs />
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <div className="w-10 h-10 border-3 border-neutral-200 dark:border-neutral-800 border-t-primary-600 dark:border-t-primary-500 rounded-full animate-spin" />
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Loading vendor management...</p>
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
              <h3 className="text-base font-semibold text-neutral-900 dark:text-white mb-1">Unable to Load Data</h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">{error || "Could not retrieve metrics"}</p>
            </div>
            <Button onClick={fetchData} size="sm" className="btn-primary">
              <RefreshCw className="w-4 h-4 mr-2" /> Try Again
            </Button>
          </div>
        </div>
      </>
    );
  }

  const statusData = [
    { name: "Approved", value: metrics.approvedVendors, color: "#10B981" },
    { name: "Pending", value: metrics.pendingApplications, color: "#F59E0B" },
    { name: "Rejected", value: metrics.rejectedApplications, color: "#EF4444" },
    { name: "Suspended", value: metrics.suspendedStores, color: "#6B7280" },
  ];

  const totalVendorCount = statusData.reduce((sum, item) => sum + item.value, 0);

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

      <div className="vendor-management-overview">
        {/* Header */}
        <div className="overview-header">
          <div>
            <h1 className="overview-title">Vendor Management</h1>
            <p className="overview-description">
              Manage vendor applications, account status, and marketplace performance
            </p>
          </div>
          <div className="overview-actions">
            <Link href="/admin/vendors/applications">
              <Button className="btn-primary">
                <FileCheck className="w-4 h-4 mr-2" /> Review Applications
              </Button>
            </Link>
            <Button onClick={fetchData} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="summary-grid">
          <Link href="/admin/vendors/all" className="summary-card summary-card-clickable">
            <div className="summary-card-header">
              <div className="summary-icon summary-icon-blue">
                <Store className="w-5 h-5" />
              </div>
            </div>
            <div className="summary-details">
              <p className="summary-label">Total Vendors</p>
              <p className="summary-value">{metrics.totalVendors}</p>
              <p className="summary-meta">All registered vendors</p>
            </div>
          </Link>

          <Link href="/admin/vendors/approved" className="summary-card summary-card-clickable">
            <div className="summary-card-header">
              <div className="summary-icon summary-icon-green">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>
            <div className="summary-details">
              <p className="summary-label">Approved Vendors</p>
              <p className="summary-value">{metrics.approvedVendors}</p>
              <p className="summary-meta">Active & verified</p>
            </div>
          </Link>

          <Link href="/admin/vendors/applications" className="summary-card summary-card-clickable summary-card-highlight">
            <div className="summary-card-header">
              <div className="summary-icon summary-icon-amber">
                <Clock className="w-5 h-5" />
              </div>
              {metrics.pendingApplications > 0 && (
                <div className="summary-badge summary-badge-amber">
                  <span>{metrics.pendingApplications}</span>
                </div>
              )}
            </div>
            <div className="summary-details">
              <p className="summary-label">Pending Applications</p>
              <p className="summary-value">{metrics.pendingApplications}</p>
              <p className="summary-meta">Awaiting review</p>
            </div>
          </Link>

          <Link href="/admin/vendors/rejected" className="summary-card summary-card-clickable">
            <div className="summary-card-header">
              <div className="summary-icon summary-icon-red">
                <XCircle className="w-5 h-5" />
              </div>
            </div>
            <div className="summary-details">
              <p className="summary-label">Rejected Applications</p>
              <p className="summary-value">{metrics.rejectedApplications}</p>
              <p className="summary-meta">Not approved</p>
            </div>
          </Link>

          <Link href="/admin/vendors/suspended" className="summary-card summary-card-clickable">
            <div className="summary-card-header">
              <div className="summary-icon summary-icon-gray">
                <Ban className="w-5 h-5" />
              </div>
            </div>
            <div className="summary-details">
              <p className="summary-label">Suspended Vendors</p>
              <p className="summary-value">{metrics.suspendedStores}</p>
              <p className="summary-meta">Currently suspended</p>
            </div>
          </Link>

          <Link href="/admin/stores" className="summary-card summary-card-clickable">
            <div className="summary-card-header">
              <div className="summary-icon summary-icon-purple">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="summary-details">
              <p className="summary-label">Active Stores</p>
              <p className="summary-value">{metrics.activeStores}</p>
              <p className="summary-meta">Operational stores</p>
            </div>
          </Link>
        </div>

        {/* Charts Section */}
        <div className="charts-grid">
          {/* Vendor Registration Trend */}
          <div className="chart-card">
            <div className="chart-header">
              <div>
                <h3 className="chart-title">Vendor Registration Trend</h3>
                <p className="chart-description">New vendor registrations over time</p>
              </div>
            </div>
            <div className="chart-content">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={vendorRegistrationData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" className="dark:stroke-neutral-800" />
                  <XAxis dataKey="month" stroke="#A3A3A3" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#A3A3A3" style={{ fontSize: '12px' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.98)',
                      border: '1px solid #E5E5E5',
                      borderRadius: '8px',
                      padding: '12px',
                      fontSize: '13px',
                    }}
                    formatter={(value) => [value, 'Vendors']}
                  />
                  <Legend wrapperStyle={{ fontSize: '13px', paddingTop: '10px' }} />
                  <Line
                    type="monotone"
                    dataKey="vendors"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    dot={{ fill: '#3B82F6', r: 4 }}
                    name="New Vendors"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Vendor Status Distribution */}
          <div className="chart-card">
            <div className="chart-header">
              <div>
                <h3 className="chart-title">Vendor Status Distribution</h3>
                <p className="chart-description">Current vendor breakdown</p>
              </div>
            </div>
            <div className="chart-content chart-with-legend">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.98)',
                      border: '1px solid #E5E5E5',
                      borderRadius: '8px',
                      padding: '12px',
                      fontSize: '13px',
                    }}
                    formatter={(value) => [value, 'Vendors']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pie-center-label">
                <div className="pie-total">{totalVendorCount}</div>
                <div className="pie-label">Total</div>
              </div>
              <div className="pie-legend-custom">
                {statusData.map((item, index) => (
                  <div key={index} className="pie-legend-item-custom">
                    <div className="pie-legend-marker-custom" style={{ backgroundColor: item.color }}></div>
                    <span className="pie-legend-name-custom">{item.name}</span>
                    <span className="pie-legend-value-custom">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Applications & Activity */}
        <div className="bottom-section-grid">
          {/* Pending Applications Preview */}
          <div className="section-card">
            <div className="section-header">
              <div>
                <h3 className="section-title">Recent Pending Applications</h3>
                <p className="section-description">Latest applications awaiting review</p>
              </div>
              <Link href="/admin/vendors/applications">
                <Button variant="ghost" size="sm" className="text-xs text-primary-600 dark:text-primary-400">
                  View All <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
            <div className="section-content">
              {recentApplications.length > 0 ? (
                <div className="application-list">
                  {recentApplications.map((app) => (
                    <Link
                      key={app.id}
                      href={`/admin/vendors/applications/${app.id}`}
                      className="application-item"
                    >
                      <div className="application-info">
                        <div className="application-vendor">
                          <p className="application-name">{app.vendorName}</p>
                          <p className="application-store">{app.storeName}</p>
                        </div>
                        <div className="application-meta">
                          <span className="application-date">
                            {new Date(app.submittedAt).toLocaleDateString()}
                          </span>
                          <span className="application-status-badge">
                            <Clock className="w-3 h-3" />
                            Pending
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-neutral-400" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="section-empty">
                  <FileCheck className="w-8 h-8 text-neutral-300 dark:text-neutral-700 mb-2" />
                  <p className="text-sm text-neutral-500 dark:text-neutral-500">No pending applications</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="section-card">
            <div className="section-header">
              <div>
                <h3 className="section-title">Quick Actions</h3>
                <p className="section-description">Common vendor management tasks</p>
              </div>
            </div>
            <div className="section-content">
              <div className="quick-actions-list">
                <Link href="/admin/vendors/applications" className="quick-action-item">
                  <div className="quick-action-icon quick-action-icon-amber">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="quick-action-content">
                    <p className="quick-action-title">Review Pending Applications</p>
                    <p className="quick-action-meta">{metrics.pendingApplications} waiting</p>
                  </div>
                </Link>

                <Link href="/admin/vendors/all" className="quick-action-item">
                  <div className="quick-action-icon quick-action-icon-blue">
                    <Store className="w-4 h-4" />
                  </div>
                  <div className="quick-action-content">
                    <p className="quick-action-title">Browse All Vendors</p>
                    <p className="quick-action-meta">{metrics.totalVendors} total</p>
                  </div>
                </Link>

                <Link href="/admin/vendors/performance" className="quick-action-item">
                  <div className="quick-action-icon quick-action-icon-purple">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div className="quick-action-content">
                    <p className="quick-action-title">View Performance</p>
                    <p className="quick-action-meta">Analytics & metrics</p>
                  </div>
                </Link>

                {metrics.suspendedStores > 0 && (
                  <Link href="/admin/vendors/suspended" className="quick-action-item">
                    <div className="quick-action-icon quick-action-icon-red">
                      <Ban className="w-4 h-4" />
                    </div>
                    <div className="quick-action-content">
                      <p className="quick-action-title">Suspended Vendors</p>
                      <p className="quick-action-meta">{metrics.suspendedStores} suspended</p>
                    </div>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        <style jsx>{`
          .vendor-management-overview {
            width: 100%;
            max-width: 1800px;
            min-width: 0;
            margin-inline: auto;
            padding: 32px;
            box-sizing: border-box;
          }

          .overview-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 1rem;
            margin-bottom: 32px;
            flex-wrap: wrap;
          }

          .overview-title {
            font-size: 1.75rem;
            font-weight: 600;
            color: rgb(23 23 23);
            margin: 0;
          }

          :global(.dark) .overview-title {
            color: rgb(255 255 255);
          }

          .overview-description {
            font-size: 0.875rem;
            color: rgb(115 115 115);
            margin-top: 0.25rem;
          }

          :global(.dark) .overview-description {
            color: rgb(163 163 163);
          }

          .overview-actions {
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }

          /* Summary Grid */
          .summary-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1rem;
            margin-bottom: 24px;
          }

          .summary-card {
            background-color: rgb(255 255 255);
            border: 1px solid rgb(229 229 229);
            border-radius: 0.75rem;
            padding: 1.25rem;
            transition: all 0.2s;
            text-decoration: none;
            display: block;
          }

          .summary-card-clickable:hover {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
            border-color: rgb(212 212 212);
          }

          .summary-card-highlight {
            background: linear-gradient(135deg, rgba(251, 191, 36, 0.05) 0%, transparent 100%);
          }

          :global(.dark) .summary-card {
            background-color: rgb(23 23 23);
            border-color: rgb(38 38 38);
          }

          :global(.dark) .summary-card-highlight {
            background: linear-gradient(135deg, rgba(251, 191, 36, 0.08) 0%, transparent 100%);
          }

          .summary-card-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 0.75rem;
          }

          .summary-icon {
            width: 2.5rem;
            height: 2.5rem;
            border-radius: 0.625rem;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .summary-icon-blue {
            background-color: rgb(239 246 255);
            color: rgb(37 99 235);
          }

          :global(.dark) .summary-icon-blue {
            background-color: rgba(37, 99, 235, 0.1);
            color: rgb(96 165 250);
          }

          .summary-icon-green {
            background-color: rgb(236 253 245);
            color: rgb(5 150 105);
          }

          :global(.dark) .summary-icon-green {
            background-color: rgba(5, 150, 105, 0.1);
            color: rgb(52 211 153);
          }

          .summary-icon-amber {
            background-color: rgb(254 252 232);
            color: rgb(217 119 6);
          }

          :global(.dark) .summary-icon-amber {
            background-color: rgba(217, 119, 6, 0.1);
            color: rgb(252 211 77);
          }

          .summary-icon-red {
            background-color: rgb(254 242 242);
            color: rgb(220 38 38);
          }

          :global(.dark) .summary-icon-red {
            background-color: rgba(220, 38, 38, 0.1);
            color: rgb(248 113 113);
          }

          .summary-icon-gray {
            background-color: rgb(245 245 245);
            color: rgb(115 115 115);
          }

          :global(.dark) .summary-icon-gray {
            background-color: rgb(38 38 38);
            color: rgb(163 163 163);
          }

          .summary-icon-purple {
            background-color: rgb(250 245 255);
            color: rgb(126 34 206);
          }

          :global(.dark) .summary-icon-purple {
            background-color: rgba(126, 34, 206, 0.1);
            color: rgb(192 132 252);
          }

          .summary-badge {
            padding: 0.25rem 0.5rem;
            font-size: 0.75rem;
            font-weight: 700;
            border-radius: 0.375rem;
          }

          .summary-badge-amber {
            background-color: rgb(254 252 232);
            color: rgb(146 64 14);
          }

          :global(.dark) .summary-badge-amber {
            background-color: rgba(217, 119, 6, 0.15);
            color: rgb(252 211 77);
          }

          .summary-details {
            display: flex;
            flex-direction: column;
            gap: 0.25rem;
          }

          .summary-label {
            font-size: 0.75rem;
            font-weight: 600;
            color: rgb(115 115 115);
            margin: 0;
          }

          :global(.dark) .summary-label {
            color: rgb(163 163 163);
          }

          .summary-value {
            font-size: 1.875rem;
            font-weight: 700;
            color: rgb(23 23 23);
            margin: 0;
            line-height: 1;
          }

          :global(.dark) .summary-value {
            color: rgb(255 255 255);
          }

          .summary-meta {
            font-size: 0.6875rem;
            color: rgb(163 163 163);
            margin: 0;
          }

          :global(.dark) .summary-meta {
            color: rgb(115 115 115);
          }

          /* Charts Grid */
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

          .chart-with-legend {
            position: relative;
            padding-bottom: 140px;
          }

          .pie-center-label {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -80%);
            text-align: center;
            pointer-events: none;
          }

          .pie-total {
            font-size: 1.875rem;
            font-weight: 700;
            color: rgb(23 23 23);
            line-height: 1;
          }

          :global(.dark) .pie-total {
            color: rgb(255 255 255);
          }

          .pie-label {
            font-size: 0.6875rem;
            color: rgb(115 115 115);
            margin-top: 0.25rem;
            font-weight: 500;
          }

          :global(.dark) .pie-label {
            color: rgb(163 163 163);
          }

          .pie-legend-custom {
            position: absolute;
            bottom: 1.5rem;
            left: 1.5rem;
            right: 1.5rem;
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }

          .pie-legend-item-custom {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.75rem;
          }

          .pie-legend-marker-custom {
            width: 0.75rem;
            height: 0.75rem;
            border-radius: 0.125rem;
            flex-shrink: 0;
          }

          .pie-legend-name-custom {
            flex: 1;
            color: rgb(82 82 82);
          }

          :global(.dark) .pie-legend-name-custom {
            color: rgb(212 212 212);
          }

          .pie-legend-value-custom {
            font-weight: 600;
            color: rgb(23 23 23);
          }

          :global(.dark) .pie-legend-value-custom {
            color: rgb(255 255 255);
          }

          /* Bottom Section */
          .bottom-section-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1.5rem;
          }

          .section-card {
            background-color: rgb(255 255 255);
            border: 1px solid rgb(229 229 229);
            border-radius: 0.75rem;
            overflow: hidden;
          }

          :global(.dark) .section-card {
            background-color: rgb(23 23 23);
            border-color: rgb(38 38 38);
          }

          .section-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            padding: 1.25rem 1.5rem;
            border-bottom: 1px solid rgb(229 229 229);
          }

          :global(.dark) .section-header {
            border-bottom-color: rgb(38 38 38);
          }

          .section-title {
            font-size: 0.9375rem;
            font-weight: 600;
            color: rgb(23 23 23);
            margin: 0;
          }

          :global(.dark) .section-title {
            color: rgb(255 255 255);
          }

          .section-description {
            font-size: 0.75rem;
            color: rgb(115 115 115);
            margin-top: 0.125rem;
          }

          :global(.dark) .section-description {
            color: rgb(163 163 163);
          }

          .section-content {
            padding: 1rem;
          }

          .application-list {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }

          .application-item {
            display: flex;
            align-items: center;
            justify-content: between;
            gap: 1rem;
            padding: 0.875rem;
            border-radius: 0.5rem;
            border: 1px solid rgb(229 229 229);
            transition: all 0.15s;
            text-decoration: none;
          }

          .application-item:hover {
            background-color: rgb(250 250 250);
            border-color: rgb(212 212 212);
          }

          :global(.dark) .application-item {
            border-color: rgb(38 38 38);
          }

          :global(.dark) .application-item:hover {
            background-color: rgb(38 38 38);
            border-color: rgb(64 64 64);
          }

          .application-info {
            flex: 1;
            min-width: 0;
          }

          .application-vendor {
            margin-bottom: 0.5rem;
          }

          .application-name {
            font-size: 0.8125rem;
            font-weight: 600;
            color: rgb(23 23 23);
            margin: 0;
          }

          :global(.dark) .application-name {
            color: rgb(255 255 255);
          }

          .application-store {
            font-size: 0.75rem;
            color: rgb(115 115 115);
            margin: 0;
            margin-top: 0.125rem;
          }

          :global(.dark) .application-store {
            color: rgb(163 163 163);
          }

          .application-meta {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            font-size: 0.6875rem;
          }

          .application-date {
            color: rgb(163 163 163);
          }

          :global(.dark) .application-date {
            color: rgb(115 115 115);
          }

          .application-status-badge {
            display: inline-flex;
            align-items: center;
            gap: 0.25rem;
            padding: 0.125rem 0.5rem;
            background-color: rgb(254 252 232);
            color: rgb(146 64 14);
            border-radius: 0.25rem;
            font-weight: 600;
          }

          :global(.dark) .application-status-badge {
            background-color: rgba(217, 119, 6, 0.1);
            color: rgb(252 211 77);
          }

          .section-empty {
            padding: 3rem 1.5rem;
            text-align: center;
          }

          .quick-actions-list {
            display: flex;
            flex-direction: column;
            gap: 0.75rem;
          }

          .quick-action-item {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.875rem;
            border-radius: 0.5rem;
            border: 1px solid rgb(229 229 229);
            transition: all 0.15s;
            text-decoration: none;
          }

          .quick-action-item:hover {
            background-color: rgb(250 250 250);
            border-color: rgb(212 212 212);
          }

          :global(.dark) .quick-action-item {
            border-color: rgb(38 38 38);
          }

          :global(.dark) .quick-action-item:hover {
            background-color: rgb(38 38 38);
            border-color: rgb(64 64 64);
          }

          .quick-action-icon {
            width: 2rem;
            height: 2rem;
            border-radius: 0.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          }

          .quick-action-icon-amber {
            background-color: rgb(254 252 232);
            color: rgb(217 119 6);
          }

          :global(.dark) .quick-action-icon-amber {
            background-color: rgba(217, 119, 6, 0.1);
            color: rgb(252 211 77);
          }

          .quick-action-icon-blue {
            background-color: rgb(239 246 255);
            color: rgb(37 99 235);
          }

          :global(.dark) .quick-action-icon-blue {
            background-color: rgba(37, 99, 235, 0.1);
            color: rgb(96 165 250);
          }

          .quick-action-icon-purple {
            background-color: rgb(250 245 255);
            color: rgb(126 34 206);
          }

          :global(.dark) .quick-action-icon-purple {
            background-color: rgba(126, 34, 206, 0.1);
            color: rgb(192 132 252);
          }

          .quick-action-icon-red {
            background-color: rgb(254 242 242);
            color: rgb(220 38 38);
          }

          :global(.dark) .quick-action-icon-red {
            background-color: rgba(220, 38, 38, 0.1);
            color: rgb(248 113 113);
          }

          .quick-action-content {
            flex: 1;
            min-width: 0;
          }

          .quick-action-title {
            font-size: 0.8125rem;
            font-weight: 600;
            color: rgb(23 23 23);
            margin: 0;
          }

          :global(.dark) .quick-action-title {
            color: rgb(255 255 255);
          }

          .quick-action-meta {
            font-size: 0.6875rem;
            color: rgb(115 115 115);
            margin: 0;
            margin-top: 0.125rem;
          }

          :global(.dark) .quick-action-meta {
            color: rgb(163 163 163);
          }

          /* Responsive */
          @media (max-width: 1439px) {
            .vendor-management-overview {
              padding: 24px;
            }

            .summary-grid {
              grid-template-columns: repeat(2, 1fr);
            }
          }

          @media (max-width: 1199px) {
            .vendor-management-overview {
              padding: 22px;
            }

            .charts-grid,
            .bottom-section-grid {
              grid-template-columns: 1fr;
            }
          }

          @media (max-width: 991px) {
            .vendor-management-overview {
              padding: 20px;
            }

            .overview-header {
              flex-direction: column;
              align-items: flex-start;
            }
          }

          @media (max-width: 767px) {
            .vendor-management-overview {
              padding: 16px;
            }

            .summary-grid {
              grid-template-columns: 1fr;
            }

            .summary-value {
              font-size: 1.5rem;
            }
          }

          @media (max-width: 479px) {
            .vendor-management-overview {
              padding: 12px;
            }
          }
        `}</style>
      </div>
    </>
  );
}
