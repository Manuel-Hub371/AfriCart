"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Ban,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  Eye,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VendorManagementTabs } from "@/components/admin/vendor-management-tabs";
import { apiFetch } from "@/lib/api/client";

export default function SuspendedVendorsPage() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [appsRes, metricsRes] = await Promise.all([
        apiFetch(
          `/api/admin/vendors/applications?status=SUSPENDED&limit=20&page=${page}&search=${searchQuery}`
        ),
        apiFetch("/api/admin/dashboard"),
      ]);

      if (appsRes.ok) {
        const appsData = await appsRes.json();
        setVendors(appsData.items || []);
        setTotalPages(appsData.pagination?.totalPages || 1);
        setTotalCount(appsData.pagination?.total || 0);
      }

      if (metricsRes.ok) {
        const metricsData = await metricsRes.json();
        setMetrics(metricsData.metrics);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load suspended vendors");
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

  return (
    <>
      <VendorManagementTabs
        counts={
          metrics
            ? {
                total: metrics.totalVendors,
                pending: metrics.pendingApplications,
                approved: metrics.approvedVendors,
                rejected: metrics.rejectedApplications,
                suspended: metrics.suspendedStores,
              }
            : undefined
        }
      />

      <div className="suspended-page">
        <div className="page-header">
          <div>
            <h1 className="page-title">
              <Ban className="title-icon" />
              Suspended Vendors
            </h1>
            <p className="page-description">
              Vendors whose stores have been temporarily suspended
            </p>
          </div>
          <div className="page-actions">
            <Button onClick={fetchData} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="search-section">
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <Input
              type="text"
              placeholder="Search suspended vendors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>

        {totalCount > 0 && (
          <div className="alert-banner">
            <AlertCircle className="alert-icon" />
            <div>
              <p className="alert-title">
                {totalCount} {totalCount === 1 ? "vendor" : "vendors"} currently suspended
              </p>
              <p className="alert-description">
                Review suspension reasons and reactivate when appropriate
              </p>
            </div>
          </div>
        )}

        <div className="table-container">
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p className="loading-text">Loading suspended vendors...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <AlertCircle className="error-icon" />
              <p className="error-text">{error}</p>
              <Button onClick={fetchData} size="sm">
                <RefreshCw className="w-4 h-4 mr-2" /> Retry
              </Button>
            </div>
          ) : vendors.length > 0 ? (
            <div className="table-wrapper">
              <table className="vendors-table">
                <thead>
                  <tr className="table-header-row">
                    <th className="table-header">Vendor / Store</th>
                    <th className="table-header">Business</th>
                    <th className="table-header">Location</th>
                    <th className="table-header">Suspended Date</th>
                    <th className="table-header">Status</th>
                    <th className="table-header text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {vendors.map((vendor) => (
                    <tr key={vendor.id} className="table-row">
                      <td className="table-cell">
                        <div className="vendor-info">
                          <p className="vendor-name">{vendor.vendorName}</p>
                          <p className="store-name">{vendor.storeName}</p>
                          <p className="vendor-email">{vendor.vendorEmail}</p>
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="business-info">
                          <p className="business-name">{vendor.businessName}</p>
                          <p className="business-type">
                            {vendor.businessType || "Individual"}
                          </p>
                        </div>
                      </td>
                      <td className="table-cell">
                        <p className="location-text">
                          {vendor.city}, {vendor.country}
                        </p>
                      </td>
                      <td className="table-cell">
                        <span className="date-text">
                          {new Date(vendor.updatedAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className="status-badge status-suspended">
                          <Ban className="w-3 h-3" /> Suspended
                        </span>
                      </td>
                      <td className="table-cell text-right">
                        <div className="action-buttons">
                          <Link href={`/admin/vendors/applications/${vendor.id}`}>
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
              <CheckCircle className="empty-icon" />
              <p className="empty-text">No suspended vendors</p>
              <p className="empty-subtext">
                {searchQuery
                  ? "Try adjusting your search"
                  : "All vendors are in good standing"}
              </p>
            </div>
          )}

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
          .suspended-page {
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
            color: rgb(115 115 115);
          }

          :global(.dark) .title-icon {
            color: rgb(163 163 163);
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

          .search-section {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            margin-bottom: 16px;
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

          .alert-banner {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem 1.25rem;
            background-color: rgb(254 252 232);
            border: 1px solid rgb(251 191 36);
            border-radius: 0.75rem;
            margin-bottom: 24px;
          }

          :global(.dark) .alert-banner {
            background-color: rgba(251, 191, 36, 0.1);
            border-color: rgba(251, 191, 36, 0.3);
          }

          .alert-icon {
            width: 1.5rem;
            height: 1.5rem;
            color: rgb(217 119 6);
            flex-shrink: 0;
          }

          :global(.dark) .alert-icon {
            color: rgb(252 211 77);
          }

          .alert-title {
            font-size: 0.875rem;
            font-weight: 600;
            color: rgb(146 64 14);
            margin: 0;
          }

          :global(.dark) .alert-title {
            color: rgb(252 211 77);
          }

          .alert-description {
            font-size: 0.75rem;
            color: rgb(180 83 9);
            margin: 0;
            margin-top: 0.125rem;
          }

          :global(.dark) .alert-description {
            color: rgb(253 224 71);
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
            justify-content: center;
            padding: 4rem 1.5rem;
            gap: 1rem;
          }

          .spinner {
            width: 2rem;
            height: 2rem;
            border: 3px solid rgb(229 229 229);
            border-top-color: rgb(115 115 115);
            border-radius: 50%;
            animation: spin 0.6s linear infinite;
          }

          :global(.dark) .spinner {
            border-color: rgb(38 38 38);
            border-top-color: rgb(163 163 163);
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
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

          .error-text {
            font-size: 0.875rem;
            color: rgb(115 115 115);
            margin: 0;
          }

          .empty-icon {
            width: 3rem;
            height: 3rem;
            color: rgb(52 211 153);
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

          .vendor-info,
          .business-info {
            display: flex;
            flex-direction: column;
            gap: 0.125rem;
          }

          .vendor-name {
            font-size: 0.875rem;
            font-weight: 600;
            color: rgb(23 23 23);
            margin: 0;
          }

          :global(.dark) .vendor-name {
            color: rgb(255 255 255);
          }

          .store-name {
            font-size: 0.8125rem;
            font-weight: 500;
            color: rgb(37 99 235);
            margin: 0;
          }

          :global(.dark) .store-name {
            color: rgb(96 165 250);
          }

          .vendor-email {
            font-size: 0.75rem;
            color: rgb(115 115 115);
            margin: 0;
          }

          :global(.dark) .vendor-email {
            color: rgb(163 163 163);
          }

          .business-name {
            font-size: 0.875rem;
            color: rgb(64 64 64);
            margin: 0;
          }

          :global(.dark) .business-name {
            color: rgb(212 212 212);
          }

          .business-type {
            font-size: 0.75rem;
            color: rgb(115 115 115);
            margin: 0;
          }

          :global(.dark) .business-type {
            color: rgb(163 163 163);
          }

          .location-text {
            font-size: 0.875rem;
            color: rgb(64 64 64);
            margin: 0;
          }

          :global(.dark) .location-text {
            color: rgb(212 212 212);
          }

          .date-text {
            font-size: 0.8125rem;
            color: rgb(115 115 115);
          }

          :global(.dark) .date-text {
            color: rgb(163 163 163);
          }

          .status-badge {
            display: inline-flex;
            align-items: center;
            gap: 0.375rem;
            padding: 0.375rem 0.75rem;
            font-size: 0.75rem;
            font-weight: 600;
            border-radius: 9999px;
          }

          .status-suspended {
            background-color: rgb(245 245 245);
            color: rgb(115 115 115);
          }

          :global(.dark) .status-suspended {
            background-color: rgb(38 38 38);
            color: rgb(163 163 163);
          }

          .action-buttons {
            display: flex;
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
            gap: 0.5rem;
          }

          @media (max-width: 1439px) {
            .suspended-page {
              padding: 24px;
            }
          }

          @media (max-width: 991px) {
            .suspended-page {
              padding: 20px;
            }

            .page-header {
              flex-direction: column;
            }
          }

          @media (max-width: 767px) {
            .suspended-page {
              padding: 16px;
            }

            .search-section {
              flex-direction: column;
              align-items: stretch;
            }

            .search-input-wrapper {
              max-width: 100%;
            }
          }
        `}</style>
      </div>
    </>
  );
}
