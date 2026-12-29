"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  RefreshCw,
  Store,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminMetricsDTO, VendorApplicationItemDTO } from "@/shared/types/admin";
import { apiFetch } from "@/lib/api/client";

type AuditLog = {
  id: string;
  action?: string;
  actor?: string;
  targetResource?: string;
  createdAt: string;
};

type AdminOrder = {
  id: string;
  orderId: string;
  customerName: string;
  totalAmount: number;
  status: string;
  createdAt: string;
};

const formatCurrency = (value: number) =>
  `GH₵${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });

const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const statusClass = (status: string) => {
  const normalized = status.toUpperCase();
  if (normalized === "DELIVERED") return "complete";
  if (normalized === "CANCELLED") return "cancelled";
  if (normalized === "PENDING") return "pending";
  return "processing";
};

const statusLabel = (status: string) =>
  status.toLowerCase().replace(/(^|[-_])([a-z])/g, (_, separator, letter) => `${separator ? " " : ""}${letter.toUpperCase()}`);

export function AdminOverview() {
  const [metrics, setMetrics] = useState<AdminMetricsDTO | null>(null);
  const [recentLogs, setRecentLogs] = useState<AuditLog[]>([]);
  const [recentOrders, setRecentOrders] = useState<AdminOrder[]>([]);
  const [vendorApplications, setVendorApplications] = useState<VendorApplicationItemDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dashboardResponse, logsResponse, ordersResponse, applicationsResponse] = await Promise.all([
        apiFetch("/api/admin/dashboard"),
        apiFetch("/api/admin/audit-logs?limit=8"),
        apiFetch("/api/admin/orders?limit=5"),
        apiFetch("/api/admin/vendors/applications?status=PENDING_APPROVAL&limit=4"),
      ]);

      if (!dashboardResponse.ok) throw new Error("Failed to fetch dashboard metrics");

      const dashboardData = await dashboardResponse.json();
      setMetrics(dashboardData.metrics);

      if (logsResponse.ok) setRecentLogs((await logsResponse.json()).logs || []);
      if (ordersResponse.ok) setRecentOrders((await ordersResponse.json()).items || []);
      if (applicationsResponse.ok) setVendorApplications((await applicationsResponse.json()).items || []);
    } catch (err: any) {
      setError(err?.message || "Failed to load admin dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fulfilment = useMemo(() => {
    const counts = metrics?.orderStatusCounts || {};
    const completed = counts.DELIVERED || 0;
    const processing = (counts.PROCESSING || 0) + (counts.SHIPPED || 0);
    const pending = counts.PENDING || 0;
    const cancelled = counts.CANCELLED || 0;
    const total = Math.max(completed + processing + pending + cancelled, metrics?.totalOrders || 1);
    return [
      { label: "Completed", value: completed, color: "green" },
      { label: "Processing", value: processing, color: "blue" },
      { label: "Pending", value: pending, color: "amber" },
      { label: "Cancelled", value: cancelled, color: "red" },
    ].map((item) => ({ ...item, percent: Math.round((item.value / total) * 100) }));
  }, [metrics]);

  const chart = useMemo(() => {
    const points = metrics?.salesTrend || [];
    if (points.length < 2) return { area: "", line: "", labels: points.map((point) => point.date) };
    const max = Math.max(...points.map((point) => point.revenue), 1);
    const coordinates = points.map((point, index) => ({
      x: (index / (points.length - 1)) * 700,
      y: 210 - (point.revenue / max) * 180,
    }));
    const line = coordinates.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
    return {
      line,
      area: `${line} L700 230 L0 230 Z`,
      labels: points.filter((_, index) => index % Math.max(1, Math.ceil(points.length / 6)) === 0).map((point) => point.date),
    };
  }, [metrics]);

  if (loading) {
    return <div className="admin-dashboard-state"><div className="admin-dashboard-spinner" /><p>Loading dashboard...</p></div>;
  }

  if (error || !metrics) {
    return (
      <div className="admin-dashboard-state admin-dashboard-error">
        <div className="admin-dashboard-state-icon"><AlertCircle size={22} /></div>
        <h3>Unable to load dashboard</h3>
        <p>{error || "Could not retrieve marketplace metrics."}</p>
        <Button onClick={fetchDashboardData} size="sm" className="admin-dashboard-primary-button"><RefreshCw size={14} /> Try again</Button>
      </div>
    );
  }

  const activeShare = metrics.totalVendors > 0 ? Math.round((metrics.activeStores / metrics.totalVendors) * 100) : 0;

  return (
    <div className="admin-dashboard">
      <section className="admin-dashboard-intro">
        <div><h1>Overview</h1><p>Monitor marketplace performance and manage daily operations.</p></div>
        <div className="admin-dashboard-intro-actions">
          <button type="button" className="admin-dashboard-button"><Calendar size={13} /> Last 30 days</button>
          <Link href="/admin/analytics/export" className="admin-dashboard-button admin-dashboard-button-primary"><Download size={13} /> Export</Link>
          <button type="button" className="admin-dashboard-icon-button" onClick={fetchDashboardData} aria-label="Refresh dashboard"><RefreshCw size={14} /></button>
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
          <PanelHeader title="Sales performance" subtitle="Marketplace revenue over the last 30 days" href="/admin/analytics/sales" linkLabel="Detailed report" />
          <div className="admin-dashboard-panel-body">
            <div className="admin-dashboard-sales-overview"><div><strong>{formatCurrency(metrics.totalRevenue)}</strong><small>Total sales value</small></div><div className="admin-dashboard-sales-change"><strong><TrendingUp size={13} /> Live</strong><small>Delivered order value</small></div></div>
            <div className="admin-dashboard-chart" aria-label="Sales performance over the last 30 days">
              {chart.line ? <svg viewBox="0 0 700 230" preserveAspectRatio="none" role="img"><defs><linearGradient id="adminSalesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#176b45" stopOpacity=".14" /><stop offset="100%" stopColor="#176b45" stopOpacity="0" /></linearGradient></defs><path d={chart.area} fill="url(#adminSalesFill)" /><path d={chart.line} stroke="#176b45" strokeWidth="2.5" fill="none" vectorEffect="non-scaling-stroke" /></svg> : <div className="admin-dashboard-chart-empty">Sales trend will appear once delivered orders are recorded.</div>}
            </div>
            <div className="admin-dashboard-chart-axis">{chart.labels.map((label) => <span key={label}>{formatDate(label)}</span>)}</div>
          </div>
        </div>

        <div className="admin-dashboard-panel">
          <PanelHeader title="Order fulfilment" subtitle="Current order distribution" />
          <div className="admin-dashboard-panel-body">{fulfilment.map((item) => <ProgressRow key={item.label} {...item} />)}</div>
        </div>
      </section>

      <section className="admin-dashboard-operations-grid">
        <div className="admin-dashboard-panel">
          <PanelHeader title="Recent orders" subtitle="Latest marketplace transactions" href="/admin/orders" linkLabel="All orders" />
          <div className="admin-dashboard-table-scroll"><table className="admin-dashboard-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{recentOrders.length ? recentOrders.map((order) => <tr key={order.id}><td><strong>#{order.orderId}</strong></td><td>{order.customerName}</td><td>{formatDate(order.createdAt)}</td><td><strong>{formatCurrency(order.totalAmount)}</strong></td><td><span className={`admin-dashboard-order-status ${statusClass(order.status)}`}>{statusLabel(order.status)}</span></td></tr>) : <tr><td colSpan={5}><EmptyState label="No orders in the marketplace" /></td></tr>}</tbody></table></div>
        </div>

        <div className="admin-dashboard-panel">
          <PanelHeader title="Vendor applications" subtitle="Businesses awaiting approval" href="/admin/vendors/applications" linkLabel="View all" />
          <div className="admin-dashboard-queue">{vendorApplications.length ? vendorApplications.map((application) => <Link href={`/admin/vendors/applications/${application.id}`} className="admin-dashboard-queue-item" key={application.id}><div className="admin-dashboard-queue-avatar"><Store size={15} /></div><div><strong>{application.businessName}</strong><small>{application.businessCategory} · {formatDate(application.submittedAt)}</small></div><span>Review</span></Link>) : <EmptyState label="No pending vendor applications" />}</div>
        </div>
      </section>

      <section className="admin-dashboard-bottom-grid">
        <div className="admin-dashboard-panel">
          <PanelHeader title="Platform activity" subtitle="Recent administrative and marketplace events" href="/admin/audit-logs" linkLabel="Activity log" />
          {recentLogs.length ? <div className="admin-dashboard-activity-list">{recentLogs.slice(0, 6).map((log) => <div className="admin-dashboard-activity-row" key={log.id}><div className="admin-dashboard-activity-line" /><div className="admin-dashboard-activity-content"><p><strong>{log.action || "Platform event"}</strong>{log.actor ? ` by ${log.actor}` : ""}</p><small>{log.targetResource || "Marketplace activity"}</small></div><time>{formatTime(log.createdAt)}</time></div>)}</div> : <EmptyState label="No recent activity" />}
        </div>
        <div className="admin-dashboard-panel">
          <PanelHeader title="Operational overview" subtitle="Items requiring administrative attention" />
          <div className="admin-dashboard-panel-body admin-dashboard-quick-stats"><QuickStat label="Pending vendor approvals" value={metrics.pendingApplications} warning /><QuickStat label="Products awaiting review" value={metrics.productsAwaitingReview} /><QuickStat label="Open support tickets" value={metrics.openSupportTickets} /><QuickStat label="Pending payouts" value={formatCurrency(metrics.pendingPayouts)} /><QuickStat label="Reported listings" value={metrics.reportedListings} warning /></div>
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value, trend }: { label: string; value: string; trend: string }) { return <div className="admin-dashboard-metric"><span>{label}</span><strong>{value}</strong><small>{trend}</small></div>; }
function PanelHeader({ title, subtitle, href, linkLabel }: { title: string; subtitle: string; href?: string; linkLabel?: string }) { return <div className="admin-dashboard-panel-header"><div><h2>{title}</h2><p>{subtitle}</p></div>{href && linkLabel && <Link href={href} className="admin-dashboard-text-link">{linkLabel} <ArrowRight size={12} /></Link>}</div>; }
function ProgressRow({ label, value, percent, color }: { label: string; value: number; percent: number; color: string }) { return <div className="admin-dashboard-progress-row"><div className="admin-dashboard-progress-top"><span>{label}</span><strong>{value.toLocaleString()}</strong></div><div className="admin-dashboard-progress-track"><span className={color} style={{ width: `${Math.min(percent, 100)}%` }} /></div><small>{percent}% of all orders</small></div>; }
function QuickStat({ label, value, warning }: { label: string; value: number | string; warning?: boolean }) { return <div className="admin-dashboard-quick-stat"><span>{label}</span><strong className={warning ? "warning" : ""}>{value}</strong></div>; }
function EmptyState({ label }: { label: string }) { return <div className="admin-dashboard-empty"><CheckCircle2 size={20} /><p>{label}</p></div>; }
