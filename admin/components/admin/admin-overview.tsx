"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock3,
  Download,
  RefreshCw,
  Store,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminMetricsDTO } from "@/shared/types/admin";
import { apiFetch } from "@/lib/api/client";

type AuditLog = {
  id: string;
  action?: string;
  actor?: string;
  targetResource?: string;
  createdAt: string;
};

const formatCurrency = (value: number) =>
  `GH₵${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function AdminOverview() {
  const [metrics, setMetrics] = useState<AdminMetricsDTO | null>(null);
  const [recentLogs, setRecentLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dashboardResponse, logsResponse] = await Promise.all([
        apiFetch("/api/admin/dashboard"),
        apiFetch("/api/admin/audit-logs?limit=8"),
      ]);

      if (!dashboardResponse.ok) throw new Error("Failed to fetch dashboard metrics");

      const dashboardData = await dashboardResponse.json();
      setMetrics(dashboardData.metrics);

      if (logsResponse.ok) {
        const logsData = await logsResponse.json();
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

  const approvalRate = useMemo(() => {
    if (!metrics) return 0;
    const reviewed = metrics.approvedVendors + metrics.rejectedApplications + metrics.changesRequestedApplications;
    return reviewed > 0 ? Math.round((metrics.approvedVendors / reviewed) * 100) : 0;
  }, [metrics]);

  if (loading) {
    return (
      <div className="admin-dashboard-state">
        <div className="admin-dashboard-spinner" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="admin-dashboard-state admin-dashboard-error">
        <div className="admin-dashboard-state-icon"><AlertCircle size={22} /></div>
        <h3>Unable to load dashboard</h3>
        <p>{error || "Could not retrieve marketplace metrics."}</p>
        <Button onClick={fetchDashboardData} size="sm" className="admin-dashboard-primary-button">
          <RefreshCw size={14} /> Try again
        </Button>
      </div>
    );
  }

  const completedVendors = metrics.approvedVendors;
  const totalVendorReviews = Math.max(
    metrics.approvedVendors + metrics.pendingApplications + metrics.rejectedApplications + metrics.changesRequestedApplications,
    1
  );
  const pendingShare = Math.round((metrics.pendingApplications / totalVendorReviews) * 100);
  const activeShare = metrics.totalVendors > 0 ? Math.round((metrics.activeStores / metrics.totalVendors) * 100) : 0;

  return (
    <div className="admin-dashboard">
      <section className="admin-dashboard-intro">
        <div>
          <h1>Overview</h1>
          <p>Monitor marketplace performance and manage daily operations.</p>
        </div>
        <div className="admin-dashboard-intro-actions">
          <button type="button" className="admin-dashboard-button">
            <Calendar size={13} /> Last 30 days
          </button>
          <Link href="/admin/analytics/export" className="admin-dashboard-button admin-dashboard-button-primary">
            <Download size={13} /> Export
          </Link>
          <button type="button" className="admin-dashboard-icon-button" onClick={fetchDashboardData} aria-label="Refresh dashboard">
            <RefreshCw size={14} />
          </button>
        </div>
      </section>

      <section className="admin-dashboard-metrics" aria-label="Business metrics">
        <Metric label="Gross merchandise value" value={formatCurrency(metrics.totalRevenue)} trend="Live total" />
        <Metric label="Total orders" value={metrics.totalOrders.toLocaleString()} trend="Marketplace orders" />
        <Metric label="Active vendors" value={metrics.activeStores.toLocaleString()} trend={`${activeShare}% of registered vendors`} />
        <Metric label="Registered customers" value={metrics.totalUsers.toLocaleString()} trend="Customer accounts" />
      </section>

      <section className="admin-dashboard-primary-grid">
        <div className="admin-dashboard-panel">
          <PanelHeader title="Sales performance" subtitle="Marketplace revenue and platform coverage" href="/admin/analytics/sales" linkLabel="Detailed report" />
          <div className="admin-dashboard-panel-body">
            <div className="admin-dashboard-sales-overview">
              <div>
                <strong>{formatCurrency(metrics.totalRevenue)}</strong>
                <small>Total sales value</small>
              </div>
              <div className="admin-dashboard-sales-change">
                <strong><TrendingUp size={13} /> Live</strong>
                <small>Current marketplace total</small>
              </div>
            </div>
            <div className="admin-dashboard-chart" aria-label="Sales performance trend illustration">
              <svg viewBox="0 0 700 230" preserveAspectRatio="none" role="img" aria-hidden="true">
                <defs>
                  <linearGradient id="adminSalesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#176b45" stopOpacity=".14" />
                    <stop offset="100%" stopColor="#176b45" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 178 C45 165 65 145 100 151 S160 178 200 135 S260 120 300 126 S365 93 400 105 S470 116 500 78 S570 93 600 59 S660 47 700 27 L700 230 L0 230 Z" fill="url(#adminSalesFill)" />
                <path d="M0 178 C45 165 65 145 100 151 S160 178 200 135 S260 120 300 126 S365 93 400 105 S470 116 500 78 S570 93 600 59 S660 47 700 27" stroke="#176b45" strokeWidth="2.5" fill="none" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            <div className="admin-dashboard-chart-axis"><span>01 Dec</span><span>05 Dec</span><span>10 Dec</span><span>15 Dec</span><span>20 Dec</span><span>25 Dec</span><span>30 Dec</span></div>
          </div>
        </div>

        <div className="admin-dashboard-panel">
          <PanelHeader title="Marketplace health" subtitle="Current operating distribution" />
          <div className="admin-dashboard-panel-body">
            <ProgressRow label="Approved vendors" value={completedVendors} percent={approvalRate} color="green" />
            <ProgressRow label="Pending applications" value={metrics.pendingApplications} percent={pendingShare} color="amber" />
            <ProgressRow label="Active stores" value={metrics.activeStores} percent={activeShare} color="blue" />
            <ProgressRow label="Suspended stores" value={metrics.suspendedStores} percent={metrics.totalVendors ? Math.round((metrics.suspendedStores / metrics.totalVendors) * 100) : 0} color="red" />
          </div>
        </div>
      </section>

      <section className="admin-dashboard-operations-grid">
        <div className="admin-dashboard-panel">
          <PanelHeader title="Recent activity" subtitle="Latest administrative and marketplace events" href="/admin/audit-logs" linkLabel="Activity log" />
          {recentLogs.length > 0 ? (
            <div className="admin-dashboard-activity-list">
              {recentLogs.slice(0, 6).map((log) => (
                <div className="admin-dashboard-activity-row" key={log.id}>
                  <div className="admin-dashboard-activity-line" />
                  <div className="admin-dashboard-activity-content">
                    <p><strong>{log.action || "Platform event"}</strong>{log.actor ? ` by ${log.actor}` : ""}</p>
                    <small>{log.targetResource || "Marketplace activity"}</small>
                  </div>
                  <time>{formatTime(log.createdAt)}</time>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState label="No recent activity" />
          )}
        </div>

        <div className="admin-dashboard-panel">
          <PanelHeader title="Vendor applications" subtitle="Businesses awaiting approval" href="/admin/vendors/applications" linkLabel="View all" />
          <div className="admin-dashboard-queue">
            <QueueItem label="Pending approval" value={metrics.pendingApplications} href="/admin/vendors/applications" />
            <QueueItem label="Approved vendors" value={metrics.approvedVendors} href="/admin/vendors?status=APPROVED" />
            <QueueItem label="Changes requested" value={metrics.changesRequestedApplications} href="/admin/vendors/applications?status=CHANGES_REQUESTED" />
            <QueueItem label="Suspended stores" value={metrics.suspendedStores} href="/admin/stores?status=SUSPENDED" />
          </div>
        </div>
      </section>

      <section className="admin-dashboard-bottom-grid">
        <div className="admin-dashboard-panel">
          <PanelHeader title="Operational overview" subtitle="Items requiring administrative attention" />
          <div className="admin-dashboard-panel-body admin-dashboard-quick-stats">
            <QuickStat label="Pending vendor approvals" value={metrics.pendingApplications} warning />
            <QuickStat label="Products in catalogue" value={metrics.totalProducts} />
            <QuickStat label="Registered vendors" value={metrics.totalVendors} />
            <QuickStat label="Rejected applications" value={metrics.rejectedApplications} />
          </div>
        </div>
        <div className="admin-dashboard-panel admin-dashboard-next-step">
          <PanelHeader title="Keep the marketplace moving" subtitle="Quick links for the next review" />
          <div className="admin-dashboard-panel-body">
            <Link href="/admin/vendors/applications" className="admin-dashboard-next-link"><span><Clock3 size={15} /> Review vendor applications</span><ArrowRight size={14} /></Link>
            <Link href="/admin/products?status=PENDING" className="admin-dashboard-next-link"><span><BarChart3 size={15} /> Review pending products</span><ArrowRight size={14} /></Link>
            <Link href="/admin/analytics" className="admin-dashboard-next-link"><span><Activity size={15} /> Open marketplace analytics</span><ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value, trend }: { label: string; value: string; trend: string }) {
  return (
    <div className="admin-dashboard-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{trend}</small>
    </div>
  );
}

function PanelHeader({ title, subtitle, href, linkLabel }: { title: string; subtitle: string; href?: string; linkLabel?: string }) {
  return (
    <div className="admin-dashboard-panel-header">
      <div><h2>{title}</h2><p>{subtitle}</p></div>
      {href && linkLabel && <Link href={href} className="admin-dashboard-text-link">{linkLabel} <ArrowRight size={12} /></Link>}
    </div>
  );
}

function ProgressRow({ label, value, percent, color }: { label: string; value: number; percent: number; color: string }) {
  return (
    <div className="admin-dashboard-progress-row">
      <div className="admin-dashboard-progress-top"><span>{label}</span><strong>{value.toLocaleString()}</strong></div>
      <div className="admin-dashboard-progress-track"><span className={color} style={{ width: `${Math.min(percent, 100)}%` }} /></div>
      <small>{percent}% of tracked records</small>
    </div>
  );
}

function QueueItem({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="admin-dashboard-queue-item">
      <div className="admin-dashboard-queue-avatar"><Store size={15} /></div>
      <div><strong>{label}</strong><small>{value.toLocaleString()} records</small></div>
      <span>Review</span>
    </Link>
  );
}

function QuickStat({ label, value, warning }: { label: string; value: number; warning?: boolean }) {
  return <div className="admin-dashboard-quick-stat"><span>{label}</span><strong className={warning ? "warning" : ""}>{value.toLocaleString()}</strong></div>;
}

function EmptyState({ label }: { label: string }) {
  return <div className="admin-dashboard-empty"><CheckCircle2 size={24} /><p>{label}</p></div>;
}
