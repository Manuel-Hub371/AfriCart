"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Store,
  Search,
  Filter,
  Download,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  Eye,
  Ban,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VendorManagementTabs } from "@/components/admin/vendor-management-tabs";
import { apiFetch } from "@/lib/api/client";

export default function AllVendorsPage() {
  const [stores, setStores] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [storesRes, metricsRes] = await Promise.all([
        apiFetch(`/api/admin/stores?limit=20&page=${page}&search=${searchQuery}`),
        apiFetch("/api/admin/dashboard"),
      ]);

      if (storesRes.ok) {
        const storesData = await storesRes.json();
        setStores(storesData.items || []);
        setTotalPages(storesData.pagination?.totalPages || 1);
        setTotalCount(storesData.pagination?.total || 0);
      }

      if (metricsRes.ok) {
        const metricsData = await metricsRes.json();
        setMetrics(metricsData.metrics);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load vendors");
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  const filteredStores = stores.filter((store) => {
    if (statusFilter === "ALL") return true;
    return store.status === statusFilter;
  });

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> = {
      ACTIVE: { bg: "bg-green-100 dark:bg-green-950/30", text: "text-green-700 dark:text-green-400", label: "Active" },
      PENDING_APPROVAL: { bg: "bg-amber-100 dark:bg-amber-950/30", text: "text-amber-700 dark:text-amber-400", label: "Pending" },
      SUSPENDED: { bg: "bg-neutral-200 dark:bg-neutral-800", text: "text-neutral-700 dark:text-neutral-400", label: "Suspended" },
      REJECTED: { bg: "bg-red-100 dark:bg-red-950/30", text: "text-red-700 dark:text-red-400", label: "Rejected" },
    };

    const badge = badges[status] || badges.PENDING_APPROVAL;

    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  return (
    <>
      <VendorManagementTabs
        counts={metrics ? {
          total: metrics.totalVendors,
          pending: metrics.pendingApplications,
          approved: metrics.approvedVendors,
          rejected: metrics.rejectedApplications,
          suspended: metrics.suspendedStores,
        } : undefined}
      />

      <div className="all-vendors-page">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">All Vendors</h1>
            <p className="page-description">
              Complete directory of all registered vendors and their stores
            </p>
          </div>
          <div className="page-actions">
            <Button onClick={fetchData} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="filters-section">
          <div className="status-filters">
            {[
              { id: "ALL", label: "All Vendors" },
              { id: "ACTIVE", label: "Active" },
              { id: "PENDING_APPROVAL", label: "Pending" },
              { id: "SUSPENDED", label: "Suspended" },
              { id: "REJECTED", label: "Rejected" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`filter-tab ${statusFilter === tab.id ? "filter-tab-active" : ""}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearchSubmit} className="search-form">
            <div className="search-input-wrapper">
              <Search className="search-icon" />
              <Input
                type="text"
                placeholder="Search by store name, vendor, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
            <Button type="submit" variant="outline">
              Search
            </Button>
          </form>
        </div>

        {/* Results Count */}
        <div className="results-info">
          <p className="results-text">
            Showing {filteredStores.length} of {totalCount} vendors
          </p>
        </div>

        {/* Vendors Table */}
        <div className="table-container">
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p className="loading-text">Loading vendors...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <AlertCircle className="error-icon" />
              <p className="error-text">{error}</p>
              <Button onClick={fetchData} size="sm">
                <RefreshCw className="w-4 h-4 mr-2" /> Retry
              </Button>
            </div>
          ) : filteredStores.length > 0 ? (
            <div className="table-wrapper">
              <table className="vendors-table">
                <thead>
                  <tr className="table-header-row">
                    <th className="table-header">Store Name</th>
                    <th className="table-header">Owner</th>
                    <th className="table-header">Category</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Visibility</th>
                    <th className="table-header">Registered</th>
                    <th className="table-header text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {filteredStores.map((store) => (
                    <tr key={store.id} className="table-row">
                      <td className="table-cell">
                        <div className="store-info">
                          <p className="store-name">{store.name}</p>
                          <p className="store-slug">/{store.slug}</p>
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="owner-info">
                          <p className="owner-name">{store.owner || "N/A"}</p>
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className="category-badge">{store.category || "General"}</span>
                      </td>
                      <td className="table-cell">{getStatusBadge(store.status)}</td>
                      <td className="table-cell">
                        {store.isPublic ? (
                          <span className="visibility-public">Public</span>
                        ) : (
                          <span className="visibility-private">Private</span>
                        )}
                      </td>
                      <td className="table-cell">
                        <span className="date-text">
                          {store.createdAt ? new Date(store.createdAt).toLocaleDateString() : "N/A"}
                        </span>
                      </td>
                      <td className="table-cell text-right">
                        <div className="action-buttons">
                          <Link href={`/admin/vendors/applications/${store.id}`}>
                            <Button variant="outline" size="sm">
                              <Eye className="w-3.5 h-3.5 mr-1" /> View
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <Store className="empty-icon" />
              <p className="empty-text">No vendors found</p>
              <p className="empty-subtext">
                {searchQuery ? "Try adjusting your search" : "No vendors registered yet"}
              </p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && !loading && (
            <div className="pagination">
              <span className="pagination-info">
                Page {page} of {totalPages}
              </span>
              <div className="pagination-buttons">
                <Button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  variant="outline"
                  size="sm"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                </Button>
                <Button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  variant="outline"
                  size="sm"
                >
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </div>

        <style jsx>{`
          .all-vendors-page {
            width: 100%;
            max-width: 1800px;
            min-width: 0;
            margin-inline: auto;
            padding: 32px;
            box-sizing: border-box;
          }

          .page-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 1rem;
            margin-bottom: 24px;
          }

          .page-title {
            font-size: 1.75rem;
            font-weight: 600;
            color: rgb(23 23 23);
            margin: 0;
          }

          :global(.dark) .page-title {
            color: rgb(255 255 255);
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
            align-items: center;
            gap: 0.75rem;
          }

          .filters-section {
            display: flex;
            flex-direction: column;
            gap: 1rem;
            margin-bottom: 20px;
          }

          .status-filters {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            overflow-x: auto;
            padding-bottom: 0.5rem;
          }

          .filter-tab {
            padding: 0.5rem 1rem;
            font-size: 0.875rem;
            font-weight: 500;
            border-radius: 0.5rem;
            border: 1px solid rgb(212 212 212);
            background-color: rgb(255 255 255);
            color: rgb(64 64 64);
            transition: all 0.15s;
            white-space: nowrap;
            cursor: pointer;
          }

          .filter-tab:hover {
            background-color: rgb(250 250 250);
          }

          .filter-tab-active {
            background-color: rgb(37 99 235);
            color: rgb(255 255 255);
            border-color: rgb(37 99 235);
          }

          :global(.dark) .filter-tab {
            background-color: rgb(23 23 23);
            border-color: rgb(64 64 64);
            color: rgb(212 212 212);
          }

          :global(.dark) .filter-tab:hover {
            background-color: rgb(38 38 38);
          }

          :global(.dark) .filter-tab-active {
            background-color: rgb(37 99 235);
            color: rgb(255 255 255);
            border-color: rgb(37 99 235);
          }

          .search-form {
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }

          .search-input-wrapper {
            position: relative;
            flex: 1;
            max-width: 600px;
          }

          .search-icon {
            position: absolute;
            left: 0.75rem;
            top: 50%;
            transform: translateY(-50%);
            width: 1rem;
            height: 1rem;
            color: rgb(163 163 163);
          }

          .search-input {
            padding-left: 2.5rem;
          }

          .results-info {
            margin-bottom: 16px;
          }

          .results-text {
            font-size: 0.875rem;
            color: rgb(115 115 115);
            margin: 0;
          }

          :global(.dark) .results-text {
            color: rgb(163 163 163);
          }

          .table-container {
            background-color: rgb(255 255 255);
            border: 1px solid rgb(229 229 229);
            border-radius: 0.75rem;
            overflow: hidden;
          }

          :global(.dark) .table-container {
            background-color: rgb(23 23 23);
            border-color: rgb(38 38 38);
          }

          .loading-state,
          .error-state,
          .empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-center;
            padding: 4rem 1.5rem;
            gap: 1rem;
          }

          .spinner {
            width: 2rem;
            height: 2rem;
            border: 3px solid rgb(229 229 229);
            border-top-color: rgb(37 99 235);
            border-radius: 50%;
            animation: spin 0.6s linear infinite;
          }

          :global(.dark) .spinner {
            border-color: rgb(38 38 38);
            border-top-color: rgb(96 165 250);
          }

          @keyframes spin {
            to { transform: rotate(360deg); }
          }

          .loading-text {
            font-size: 0.875rem;
            font-weight: 500;
            color: rgb(115 115 115);
            margin: 0;
          }

          :global(.dark) .loading-text {
            color: rgb(163 163 163);
          }

          .error-icon {
            width: 3rem;
            height: 3rem;
            color: rgb(220 38 38);
          }

          :global(.dark) .error-icon {
            color: rgb(248 113 113);
          }

          .error-text {
            font-size: 0.875rem;
            color: rgb(115 115 115);
            margin: 0;
          }

          :global(.dark) .error-text {
            color: rgb(163 163 163);
          }

          .empty-icon {
            width: 3rem;
            height: 3rem;
            color: rgb(212 212 212);
          }

          :global(.dark) .empty-icon {
            color: rgb(64 64 64);
          }

          .empty-text {
            font-size: 0.875rem;
            font-weight: 600;
            color: rgb(23 23 23);
            margin: 0;
          }

          :global(.dark) .empty-text {
            color: rgb(255 255 255);
          }

          .empty-subtext {
            font-size: 0.75rem;
            color: rgb(115 115 115);
            margin: 0;
          }

          :global(.dark) .empty-subtext {
            color: rgb(163 163 163);
          }

          .table-wrapper {
            overflow-x: auto;
          }

          .vendors-table {
            width: 100%;
            text-align: left;
            font-size: 0.875rem;
          }

          .table-header-row {
            background-color: rgb(250 250 250);
            border-bottom: 1px solid rgb(229 229 229);
          }

          :global(.dark) .table-header-row {
            background-color: rgb(38 38 38);
            border-bottom-color: rgb(64 64 64);
          }

          .table-header {
            padding: 0.75rem 1.5rem;
            font-size: 0.75rem;
            font-weight: 600;
            color: rgb(64 64 64);
            text-transform: uppercase;
            letter-spacing: 0.025em;
          }

          :global(.dark) .table-header {
            color: rgb(163 163 163);
          }

          .table-body {
            divide-y: 1px solid rgb(229 229 229);
          }

          .table-row {
            border-bottom: 1px solid rgb(229 229 229);
            transition: background-color 0.15s;
          }

          .table-row:hover {
            background-color: rgb(250 250 250);
          }

          :global(.dark) .table-row {
            border-bottom-color: rgb(38 38 38);
          }

          :global(.dark) .table-row:hover {
            background-color: rgb(38 38 38 / 0.5);
          }

          .table-cell {
            padding: 1rem 1.5rem;
            vertical-align: middle;
          }

          .store-info {
            display: flex;
            flex-direction: column;
            gap: 0.125rem;
          }

          .store-name {
            font-size: 0.875rem;
            font-weight: 600;
            color: rgb(23 23 23);
            margin: 0;
          }

          :global(.dark) .store-name {
            color: rgb(255 255 255);
          }

          .store-slug {
            font-size: 0.75rem;
            color: rgb(115 115 115);
            font-family: monospace;
            margin: 0;
          }

          :global(.dark) .store-slug {
            color: rgb(163 163 163);
          }

          .owner-info {
            display: flex;
            flex-direction: column;
            gap: 0.125rem;
          }

          .owner-name {
            font-size: 0.875rem;
            color: rgb(64 64 64);
            margin: 0;
          }

          :global(.dark) .owner-name {
            color: rgb(212 212 212);
          }

          .category-badge {
            padding: 0.25rem 0.625rem;
            font-size: 0.75rem;
            font-weight: 500;
            background-color: rgb(245 245 245);
            color: rgb(64 64 64);
            border-radius: 0.375rem;
            white-space: nowrap;
          }

          :global(.dark) .category-badge {
            background-color: rgb(38 38 38);
            color: rgb(212 212 212);
          }

          .visibility-public {
            font-size: 0.875rem;
            font-weight: 500;
            color: rgb(5 150 105);
          }

          :global(.dark) .visibility-public {
            color: rgb(52 211 153);
          }

          .visibility-private {
            font-size: 0.875rem;
            color: rgb(115 115 115);
          }

          :global(.dark) .visibility-private {
            color: rgb(163 163 163);
          }

          .date-text {
            font-size: 0.8125rem;
            color: rgb(115 115 115);
          }

          :global(.dark) .date-text {
            color: rgb(163 163 163);
          }

          .action-buttons {
            display: flex;
            align-items: center;
            justify-content: flex-end;
            gap: 0.5rem;
          }

          .pagination {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1rem 1.5rem;
            border-top: 1px solid rgb(229 229 229);
            background-color: rgb(250 250 250);
          }

          :global(.dark) .pagination {
            border-top-color: rgb(38 38 38);
            background-color: rgb(38 38 38);
          }

          .pagination-info {
            font-size: 0.875rem;
            color: rgb(115 115 115);
          }

          :global(.dark) .pagination-info {
            color: rgb(163 163 163);
          }

          .pagination-buttons {
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }

          @media (max-width: 1439px) {
            .all-vendors-page {
              padding: 24px;
            }
          }

          @media (max-width: 1199px) {
            .all-vendors-page {
              padding: 22px;
            }
          }

          @media (max-width: 991px) {
            .all-vendors-page {
              padding: 20px;
            }

            .page-header {
              flex-direction: column;
            }

            .search-input-wrapper {
              max-width: 100%;
            }
          }

          @media (max-width: 767px) {
            .all-vendors-page {
              padding: 16px;
            }

            .filters-section {
              gap: 0.75rem;
            }

            .search-form {
              flex-direction: column;
              align-items: stretch;
            }
          }

          @media (max-width: 479px) {
            .all-vendors-page {
              padding: 12px;
            }
          }
        `}</style>
      </div>
    </>
  );
}
