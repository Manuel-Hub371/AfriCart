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
  Activity,
  UserCheck,
  Ban,
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { AdminMetricsDTO } from "@/shared/types/admin";
import { apiFetch } from "@/lib/api/client";

// Demo chart data - will be replaced with real API data
const generateRevenueData = () => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map((day, index) => ({
    day,
    revenue: 2000 + Math.random() * 3000 + index * 500,
    orders: 20 + Math.floor(Math.random() * 30) + index * 5,
  }));
};

const orderStatusData = [
  { name: 'Delivered', value: 245, color: '#10B981' },
  { name: 'Processing', value: 163, color: '#3B82F6' },
  { name: 'Shipped', value: 89, color: '#8B5CF6' },
  { name: 'Pending', value: 98, color: '#F59E0B' },
  { name: 'Cancelled', value: 38, color: '#EF4444' },
];

const revenueBreakdownData = [
  { category: 'Electronics', revenue: 12500 },
  { category: 'Fashion', revenue: 9800 },
  { category: 'Home & Garden', revenue: 7200 },
  { category: 'Beauty', revenue: 6100 },
  { category: 'Sports', revenue: 4300 },
];

const topProductsData = [
  { name: 'Wireless Earbuds', sales: 1250 },
  { name: 'Smart Watch', sales: 980 },
  { name: 'Laptop Stand', sales: 765 },
  { name: 'Phone Case', sales: 650 },
  { name: 'USB-C Cable', sales: 540 },
];

export function AdminOverview() {
  const [metrics, setMetrics] = useState<AdminMetricsDTO | null>(null);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState("Last 7 Days");
  const [revenueData] = useState(generateRevenueData());

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dashRes, logsRes] = await Promise.all([
        apiFetch("/api/admin/dashboard"),
        apiFetch("/api/admin/audit-logs?limit=10"),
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

  const totalOrderStatusCount = orderStatusData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="dashboard-overview">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Dashboard Overview</h1>
          <p className="dashboard-description">
            Monitor your marketplace performance and key metrics at a glance
          </p>
        </div>
        
        <div className="dashboard-controls">
          <div className="relative">
            <button className="date-selector">
              <Calendar className="w-4 h-4" />
              <span>{selectedPeriod}</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
          
          <Button
            onClick={fetchDashboardData}
            size="sm"
            variant="outline"
            className="refresh-button"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-content">
            <div className="kpi-icon-wrapper kpi-icon-green">
              <DollarSign className="w-5 h-5" />
            </div>
            <div className="kpi-trend kpi-trend-up">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>12.5%</span>
            </div>
          </div>
          <div className="kpi-details">
            <p className="kpi-label">Total Revenue</p>
            <p className="kpi-value">
              GH₵{metrics.totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
            <p className="kpi-meta">vs last period</p>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-content">
            <div className="kpi-icon-wrapper kpi-icon-blue">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="kpi-trend kpi-trend-up">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>8.2%</span>
            </div>
          </div>
          <div className="kpi-details">
            <p className="kpi-label">Total Orders</p>
            <p className="kpi-value">{metrics.totalOrders.toLocaleString()}</p>
            <p className="kpi-meta">vs last period</p>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-content">
            <div className="kpi-icon-wrapper kpi-icon-orange">
              <Users className="w-5 h-5" />
            </div>
            <div className="kpi-trend kpi-trend-up">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>15.8%</span>
            </div>
          </div>
          <div className="kpi-details">
            <p className="kpi-label">Total Customers</p>
            <p className="kpi-value">{metrics.totalUsers.toLocaleString()}</p>
            <p className="kpi-meta">vs last period</p>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-content">
            <div className="kpi-icon-wrapper kpi-icon-purple">
              <Store className="w-5 h-5" />
            </div>
            <div className="kpi-trend kpi-trend-up">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>5.1%</span>
            </div>
          </div>
          <div className="kpi-details">
            <p className="kpi-label">Active Vendors</p>
            <p className="kpi-value">{metrics.activeStores}</p>
            <p className="kpi-meta">vs last period</p>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-content">
            <div className="kpi-icon-wrapper kpi-icon-teal">
              <Package className="w-5 h-5" />
            </div>
            <div className="kpi-trend kpi-trend-up">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>22.3%</span>
            </div>
          </div>
          <div className="kpi-details">
            <p className="kpi-label">Total Products</p>
            <p className="kpi-value">{metrics.totalProducts.toLocaleString()}</p>
            <p className="kpi-meta">vs last period</p>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-content">
            <div className="kpi-icon-wrapper kpi-icon-amber">
              <Clock className="w-5 h-5" />
            </div>
            {metrics.pendingApplications > 0 ? (
              <div className="kpi-trend kpi-trend-neutral">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Pending</span>
              </div>
            ) : (
              <div className="kpi-trend kpi-trend-neutral">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Clear</span>
              </div>
            )}
          </div>
          <div className="kpi-details">
            <p className="kpi-label">Pending Applications</p>
            <p className="kpi-value">{metrics.pendingApplications}</p>
            <p className="kpi-meta">requires review</p>
          </div>
        </div>
      </div>

      {/* Main Analytics Section */}
      <div className="analytics-grid">
        {/* Sales & Revenue Trends */}
        <div className="chart-card chart-primary">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Sales & Revenue Trends</h3>
              <p className="chart-description">Revenue and order volume over the selected period</p>
            </div>
          </div>
          <div className="chart-content">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" className="dark:stroke-neutral-800" />
                <XAxis 
                  dataKey="day" 
                  stroke="#A3A3A3"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  yAxisId="left"
                  stroke="#2563EB"
                  style={{ fontSize: '12px' }}
                  tickFormatter={(value) => `₵${(value/1000).toFixed(1)}k`}
                />
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  stroke="#10B981"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.98)',
                    border: '1px solid #E5E5E5',
                    borderRadius: '8px',
                    padding: '12px',
                    fontSize: '13px',
                  }}
                  formatter={(value, name) => {
                    const numValue = Number(value);
                    return [
                      name === 'revenue' ? `GH₵${numValue.toFixed(2)}` : numValue,
                      name === 'revenue' ? 'Revenue' : 'Orders'
                    ];
                  }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '13px', paddingTop: '10px' }}
                  iconType="circle"
                />
                <Area 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#2563EB" 
                  strokeWidth={2.5}
                  fill="url(#colorRevenue)" 
                  name="Revenue (GH₵)"
                />
                <Area 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="orders" 
                  stroke="#10B981" 
                  strokeWidth={2.5}
                  fill="url(#colorOrders)" 
                  name="Orders"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="chart-card chart-secondary">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Order Status</h3>
              <p className="chart-description">Current order distribution</p>
            </div>
          </div>
          <div className="chart-content">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={orderStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {orderStatusData.map((entry, index) => (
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
                  formatter={(value) => [Number(value), 'Orders']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-center-value">
              <div className="pie-total">{totalOrderStatusCount}</div>
              <div className="pie-label">Total Orders</div>
            </div>
            <div className="pie-legend">
              {orderStatusData.map((item, index) => (
                <div key={index} className="pie-legend-item">
                  <div className="pie-legend-marker" style={{ backgroundColor: item.color }}></div>
                  <span className="pie-legend-name">{item.name}</span>
                  <span className="pie-legend-value">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Breakdown & Top Products */}
      <div className="secondary-analytics-grid">
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Revenue by Category</h3>
              <p className="chart-description">Top performing product categories</p>
            </div>
            <Link href="/admin/analytics/products">
              <Button variant="ghost" size="sm" className="text-xs text-primary-600 dark:text-primary-400">
                View Details <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </div>
          <div className="chart-content">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueBreakdownData} layout="vertical" margin={{ top: 5, right: 20, left: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" className="dark:stroke-neutral-800" />
                <XAxis 
                  type="number"
                  stroke="#A3A3A3"
                  style={{ fontSize: '12px' }}
                  tickFormatter={(value) => `₵${(value/1000).toFixed(0)}k`}
                />
                <YAxis 
                  type="category"
                  dataKey="category" 
                  stroke="#A3A3A3"
                  width={100}
                  style={{ fontSize: '12px' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.98)',
                    border: '1px solid #E5E5E5',
                    borderRadius: '8px',
                    padding: '12px',
                    fontSize: '13px',
                  }}
                  formatter={(value) => [`GH₵${Number(value).toLocaleString()}`, 'Revenue']}
                />
                <Bar dataKey="revenue" fill="#3B82F6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Top Products</h3>
              <p className="chart-description">Best selling products this period</p>
            </div>
            <Link href="/admin/products">
              <Button variant="ghost" size="sm" className="text-xs text-primary-600 dark:text-primary-400">
                View All <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </div>
          <div className="chart-content">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProductsData} layout="vertical" margin={{ top: 5, right: 20, left: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" className="dark:stroke-neutral-800" />
                <XAxis 
                  type="number"
                  stroke="#A3A3A3"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  type="category"
                  dataKey="name" 
                  stroke="#A3A3A3"
                  width={110}
                  style={{ fontSize: '12px' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.98)',
                    border: '1px solid #E5E5E5',
                    borderRadius: '8px',
                    padding: '12px',
                    fontSize: '13px',
                  }}
                  formatter={(value) => [Number(value), 'Sales']}
                />
                <Bar dataKey="sales" fill="#10B981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pending Actions & Recent Activity */}
      <div className="bottom-grid">
        {/* Pending Actions */}
        <div className="action-card">
          <div className="action-header">
            <h3 className="action-title">Pending Actions</h3>
            <p className="action-description">Items requiring immediate attention</p>
          </div>
          <div className="action-list">
            {metrics.pendingApplications > 0 && (
              <Link href="/admin/vendors/applications" className="action-item">
                <div className="action-item-icon action-icon-amber">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="action-item-content">
                  <p className="action-item-title">Vendor Applications</p>
                  <p className="action-item-meta">{metrics.pendingApplications} pending review</p>
                </div>
                <div className="action-item-badge">{metrics.pendingApplications}</div>
              </Link>
            )}
            {metrics.suspendedStores > 0 && (
              <Link href="/admin/stores" className="action-item">
                <div className="action-item-icon action-icon-red">
                  <Ban className="w-4 h-4" />
                </div>
                <div className="action-item-content">
                  <p className="action-item-title">Suspended Stores</p>
                  <p className="action-item-meta">{metrics.suspendedStores} stores suspended</p>
                </div>
                <div className="action-item-badge action-badge-red">{metrics.suspendedStores}</div>
              </Link>
            )}
            <Link href="/admin/vendors" className="action-item">
              <div className="action-item-icon action-icon-green">
                <UserCheck className="w-4 h-4" />
              </div>
              <div className="action-item-content">
                <p className="action-item-title">Approved Vendors</p>
                <p className="action-item-meta">{metrics.approvedVendors} active vendors</p>
              </div>
              <div className="action-item-badge action-badge-green">{metrics.approvedVendors}</div>
            </Link>
            {metrics.pendingApplications === 0 && metrics.suspendedStores === 0 && (
              <div className="action-empty">
                <CheckCircle className="w-8 h-8 text-green-500 mb-2" />
                <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">All caught up!</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-1">No pending actions at the moment</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="orders-card">
          <div className="orders-header">
            <div>
              <h3 className="orders-title">Recent Activity</h3>
              <p className="orders-description">Latest administrative actions and events</p>
            </div>
            <Link href="/admin/audit-logs">
              <Button variant="ghost" size="sm" className="text-xs text-primary-600 dark:text-primary-400">
                View All <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </div>
          <div className="orders-list">
            {recentLogs.length > 0 ? (
              recentLogs.slice(0, 8).map((log) => (
                <div key={log.id} className="activity-item">
                  <div className="activity-content">
                    <div className="activity-icon">
                      <Activity className="w-3.5 h-3.5" />
                    </div>
                    <div className="activity-details">
                      <div className="activity-main">
                        <span className="activity-action">{log.action}</span>
                        <span className="activity-sep">by</span>
                        <span className="activity-actor">{log.actor}</span>
                      </div>
                      <p className="activity-target">{log.targetResource}</p>
                    </div>
                  </div>
                  <span className="activity-time">
                    {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            ) : (
              <div className="activity-empty">
                <FileText className="w-8 h-8 text-neutral-400 dark:text-neutral-600 mb-2" />
                <p className="text-sm text-neutral-600 dark:text-neutral-400">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .dashboard-overview {
          width: 100%;
          max-width: 1800px;
          min-width: 0;
          margin-inline: auto;
          padding: 32px;
          box-sizing: border-box;
        }

        .dashboard-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 32px;
          flex-wrap: wrap;
        }

        .dashboard-title {
          font-size: 1.75rem;
          font-weight: 600;
          color: rgb(23 23 23);
          margin: 0;
        }

        :global(.dark) .dashboard-title {
          color: rgb(255 255 255);
        }

        .dashboard-description {
          font-size: 0.875rem;
          color: rgb(115 115 115);
          margin-top: 0.25rem;
        }

        :global(.dark) .dashboard-description {
          color: rgb(163 163 163);
        }

        .dashboard-controls {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .date-selector {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: rgb(64 64 64);
          background-color: rgb(255 255 255);
          border: 1px solid rgb(212 212 212);
          border-radius: 0.5rem;
          transition: all 0.15s;
          cursor: pointer;
        }

        .date-selector:hover {
          background-color: rgb(250 250 250);
        }

        :global(.dark) .date-selector {
          color: rgb(212 212 212);
          background-color: rgb(23 23 23);
          border-color: rgb(64 64 64);
        }

        :global(.dark) .date-selector:hover {
          background-color: rgb(38 38 38);
        }

        .refresh-button {
          border-color: rgb(212 212 212);
        }

        :global(.dark) .refresh-button {
          border-color: rgb(64 64 64);
        }

        /* KPI Grid */
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 1rem;
          margin-bottom: 24px;
        }

        .kpi-card {
          background-color: rgb(255 255 255);
          border: 1px solid rgb(229 229 229);
          border-radius: 0.75rem;
          padding: 1.25rem;
          transition: box-shadow 0.2s;
        }

        .kpi-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }

        :global(.dark) .kpi-card {
          background-color: rgb(23 23 23);
          border-color: rgb(38 38 38);
        }

        .kpi-card-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.75rem;
        }

        .kpi-icon-wrapper {
          width: 2.5rem;
          height: 2.5rem;
          border-radius: 0.625rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .kpi-icon-green {
          background-color: rgb(236 253 245);
          color: rgb(5 150 105);
        }

        :global(.dark) .kpi-icon-green {
          background-color: rgba(5, 150, 105, 0.1);
          color: rgb(52 211 153);
        }

        .kpi-icon-blue {
          background-color: rgb(239 246 255);
          color: rgb(37 99 235);
        }

        :global(.dark) .kpi-icon-blue {
          background-color: rgba(37, 99, 235, 0.1);
          color: rgb(96 165 250);
        }

        .kpi-icon-orange {
          background-color: rgb(255 247 237);
          color: rgb(234 88 12);
        }

        :global(.dark) .kpi-icon-orange {
          background-color: rgba(234, 88, 12, 0.1);
          color: rgb(251 146 60);
        }

        .kpi-icon-purple {
          background-color: rgb(250 245 255);
          color: rgb(126 34 206);
        }

        :global(.dark) .kpi-icon-purple {
          background-color: rgba(126, 34, 206, 0.1);
          color: rgb(192 132 252);
        }

        .kpi-icon-teal {
          background-color: rgb(240 253 250);
          color: rgb(13 148 136);
        }

        :global(.dark) .kpi-icon-teal {
          background-color: rgba(13, 148, 136, 0.1);
          color: rgb(94 234 212);
        }

        .kpi-icon-amber {
          background-color: rgb(254 252 232);
          color: rgb(217 119 6);
        }

        :global(.dark) .kpi-icon-amber {
          background-color: rgba(217, 119, 6, 0.1);
          color: rgb(252 211 77);
        }

        .kpi-trend {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.25rem 0.5rem;
          border-radius: 0.375rem;
        }

        .kpi-trend-up {
          color: rgb(5 150 105);
          background-color: rgb(236 253 245);
        }

        :global(.dark) .kpi-trend-up {
          color: rgb(52 211 153);
          background-color: rgba(5, 150, 105, 0.15);
        }

        .kpi-trend-neutral {
          color: rgb(115 115 115);
          background-color: rgb(245 245 245);
        }

        :global(.dark) .kpi-trend-neutral {
          color: rgb(163 163 163);
          background-color: rgb(38 38 38);
        }

        .kpi-details {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .kpi-label {
          font-size: 0.6875rem;
          font-weight: 600;
          color: rgb(115 115 115);
          text-transform: uppercase;
          letter-spacing: 0.025em;
          margin: 0;
        }

        :global(.dark) .kpi-label {
          color: rgb(163 163 163);
        }

        .kpi-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: rgb(23 23 23);
          margin: 0;
          line-height: 1.2;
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

        /* Analytics Grid */
        .analytics-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 1.5rem;
          margin-bottom: 24px;
        }

        .chart-card {
          background-color: rgb(255 255 255);
          border: 1px solid rgb(229 229 229);
          border-radius: 0.75rem;
          overflow: hidden;
        }

        :global(.dark) .chart-card {
          background-color: rgb(23 23 23);
          border-color: rgb(38 38 38);
        }

        .chart-primary {
          min-height: 420px;
        }

        .chart-secondary {
          min-height: 420px;
          position: relative;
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
          height: 340px;
          position: relative;
        }

        .pie-center-value {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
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

        .pie-legend {
          position: absolute;
          bottom: 1.5rem;
          left: 1.5rem;
          right: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .pie-legend-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
        }

        .pie-legend-marker {
          width: 0.75rem;
          height: 0.75rem;
          border-radius: 0.125rem;
          flex-shrink: 0;
        }

        .pie-legend-name {
          flex: 1;
          color: rgb(82 82 82);
        }

        :global(.dark) .pie-legend-name {
          color: rgb(212 212 212);
        }

        .pie-legend-value {
          font-weight: 600;
          color: rgb(23 23 23);
        }

        :global(.dark) .pie-legend-value {
          color: rgb(255 255 255);
        }

        /* Secondary Analytics */
        .secondary-analytics-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-bottom: 24px;
        }

        /* Bottom Grid */
        .bottom-grid {
          display: grid;
          grid-template-columns: 1fr 2fr;
          gap: 1.5rem;
        }

        .action-card {
          background-color: rgb(255 255 255);
          border: 1px solid rgb(229 229 229);
          border-radius: 0.75rem;
          overflow: hidden;
        }

        :global(.dark) .action-card {
          background-color: rgb(23 23 23);
          border-color: rgb(38 38 38);
        }

        .action-header {
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid rgb(229 229 229);
        }

        :global(.dark) .action-header {
          border-bottom-color: rgb(38 38 38);
        }

        .action-title {
          font-size: 0.9375rem;
          font-weight: 600;
          color: rgb(23 23 23);
          margin: 0;
        }

        :global(.dark) .action-title {
          color: rgb(255 255 255);
        }

        .action-description {
          font-size: 0.75rem;
          color: rgb(115 115 115);
          margin-top: 0.125rem;
        }

        :global(.dark) .action-description {
          color: rgb(163 163 163);
        }

        .action-list {
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .action-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.875rem;
          border-radius: 0.5rem;
          border: 1px solid rgb(229 229 229);
          transition: all 0.15s;
          text-decoration: none;
        }

        .action-item:hover {
          background-color: rgb(250 250 250);
          border-color: rgb(212 212 212);
        }

        :global(.dark) .action-item {
          border-color: rgb(38 38 38);
        }

        :global(.dark) .action-item:hover {
          background-color: rgb(38 38 38);
          border-color: rgb(64 64 64);
        }

        .action-item-icon {
          width: 2rem;
          height: 2rem;
          border-radius: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .action-icon-amber {
          background-color: rgb(254 252 232);
          color: rgb(217 119 6);
        }

        :global(.dark) .action-icon-amber {
          background-color: rgba(217, 119, 6, 0.1);
          color: rgb(252 211 77);
        }

        .action-icon-red {
          background-color: rgb(254 242 242);
          color: rgb(220 38 38);
        }

        :global(.dark) .action-icon-red {
          background-color: rgba(220, 38, 38, 0.1);
          color: rgb(248 113 113);
        }

        .action-icon-green {
          background-color: rgb(236 253 245);
          color: rgb(5 150 105);
        }

        :global(.dark) .action-icon-green {
          background-color: rgba(5, 150, 105, 0.1);
          color: rgb(52 211 153);
        }

        .action-item-content {
          flex: 1;
          min-width: 0;
        }

        .action-item-title {
          font-size: 0.8125rem;
          font-weight: 600;
          color: rgb(23 23 23);
          margin: 0;
        }

        :global(.dark) .action-item-title {
          color: rgb(255 255 255);
        }

        .action-item-meta {
          font-size: 0.6875rem;
          color: rgb(115 115 115);
          margin: 0;
          margin-top: 0.125rem;
        }

        :global(.dark) .action-item-meta {
          color: rgb(163 163 163);
        }

        .action-item-badge {
          padding: 0.25rem 0.625rem;
          font-size: 0.75rem;
          font-weight: 700;
          background-color: rgb(245 245 245);
          color: rgb(64 64 64);
          border-radius: 0.375rem;
          flex-shrink: 0;
        }

        :global(.dark) .action-item-badge {
          background-color: rgb(38 38 38);
          color: rgb(212 212 212);
        }

        .action-badge-red {
          background-color: rgb(254 242 242);
          color: rgb(220 38 38);
        }

        :global(.dark) .action-badge-red {
          background-color: rgba(220, 38, 38, 0.15);
          color: rgb(248 113 113);
        }

        .action-badge-green {
          background-color: rgb(236 253 245);
          color: rgb(5 150 105);
        }

        :global(.dark) .action-badge-green {
          background-color: rgba(5, 150, 105, 0.15);
          color: rgb(52 211 153);
        }

        .action-empty {
          padding: 2rem;
          text-align: center;
        }

        /* Orders/Activity Card */
        .orders-card {
          background-color: rgb(255 255 255);
          border: 1px solid rgb(229 229 229);
          border-radius: 0.75rem;
          overflow: hidden;
        }

        :global(.dark) .orders-card {
          background-color: rgb(23 23 23);
          border-color: rgb(38 38 38);
        }

        .orders-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid rgb(229 229 229);
        }

        :global(.dark) .orders-header {
          border-bottom-color: rgb(38 38 38);
        }

        .orders-title {
          font-size: 0.9375rem;
          font-weight: 600;
          color: rgb(23 23 23);
          margin: 0;
        }

        :global(.dark) .orders-title {
          color: rgb(255 255 255);
        }

        .orders-description {
          font-size: 0.75rem;
          color: rgb(115 115 115);
          margin-top: 0.125rem;
        }

        :global(.dark) .orders-description {
          color: rgb(163 163 163);
        }

        .orders-list {
          display: flex;
          flex-direction: column;
        }

        .activity-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.875rem 1.5rem;
          border-bottom: 1px solid rgb(229 229 229);
          transition: background-color 0.15s;
        }

        .activity-item:last-child {
          border-bottom: none;
        }

        .activity-item:hover {
          background-color: rgb(250 250 250);
        }

        :global(.dark) .activity-item {
          border-bottom-color: rgb(38 38 38);
        }

        :global(.dark) .activity-item:hover {
          background-color: rgb(38 38 38 / 0.5);
        }

        .activity-content {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex: 1;
          min-width: 0;
        }

        .activity-icon {
          width: 1.75rem;
          height: 1.75rem;
          border-radius: 0.375rem;
          background-color: rgb(239 246 255);
          color: rgb(37 99 235);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        :global(.dark) .activity-icon {
          background-color: rgba(37, 99, 235, 0.1);
          color: rgb(96 165 250);
        }

        .activity-details {
          flex: 1;
          min-width: 0;
        }

        .activity-main {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.8125rem;
          flex-wrap: wrap;
        }

        .activity-action {
          font-weight: 600;
          color: rgb(23 23 23);
          background-color: rgb(239 246 255);
          padding: 0.125rem 0.5rem;
          border-radius: 0.25rem;
          font-size: 0.75rem;
        }

        :global(.dark) .activity-action {
          color: rgb(96 165 250);
          background-color: rgba(37, 99, 235, 0.1);
        }

        .activity-sep {
          color: rgb(163 163 163);
          font-size: 0.75rem;
        }

        .activity-actor {
          font-weight: 600;
          color: rgb(23 23 23);
          font-size: 0.75rem;
        }

        :global(.dark) .activity-actor {
          color: rgb(255 255 255);
        }

        .activity-target {
          font-size: 0.75rem;
          color: rgb(115 115 115);
          margin: 0;
          margin-top: 0.125rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        :global(.dark) .activity-target {
          color: rgb(163 163 163);
        }

        .activity-time {
          font-size: 0.6875rem;
          color: rgb(163 163 163);
          font-weight: 500;
          flex-shrink: 0;
        }

        :global(.dark) .activity-time {
          color: rgb(115 115 115);
        }

        .activity-empty {
          padding: 3rem 1.5rem;
          text-align: center;
        }

        /* Responsive Breakpoints */
        @media (max-width: 1919px) {
          .dashboard-overview {
            padding: 28px;
          }
        }

        @media (max-width: 1439px) {
          .dashboard-overview {
            padding: 24px;
          }
          
          .kpi-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        @media (max-width: 1199px) {
          .dashboard-overview {
            padding: 22px;
          }

          .kpi-grid {
            grid-template-columns: repeat(3, 1fr);
          }

          .analytics-grid {
            grid-template-columns: 1fr;
          }

          .secondary-analytics-grid {
            grid-template-columns: 1fr;
          }

          .bottom-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 991px) {
          .dashboard-overview {
            padding: 20px;
          }

          .dashboard-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .kpi-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 767px) {
          .dashboard-overview {
            padding: 16px;
          }

          .dashboard-title {
            font-size: 1.5rem;
          }

          .kpi-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 0.75rem;
          }

          .analytics-grid,
          .secondary-analytics-grid {
            gap: 1rem;
          }

          .chart-content {
            padding: 1rem;
            height: 300px;
          }
        }

        @media (max-width: 479px) {
          .dashboard-overview {
            padding: 12px;
          }

          .kpi-grid {
            grid-template-columns: 1fr;
          }

          .kpi-value {
            font-size: 1.25rem;
          }
        }
      `}</style>
    </div>
  );
}
