"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  XCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  Eye,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VendorManagementTabs } from "@/components/admin/vendor-management-tabs";
import { apiFetch } from "@/lib/api/client";

export default function RejectedApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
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
          `/api/admin/vendors/applications?status=REJECTED&limit=20&page=${page}&search=${searchQuery}`
        ),
        apiFetch("/api/admin/dashboard"),
      ]);

      if (appsRes.ok) {
        const appsData = await appsRes.json();
        setApplications(appsData.items || []);
        setTotalPages(appsData.pagination?.totalPages || 1);
        setTotalCount(appsData.pagination?.total || 0);
      }

      if (metricsRes.ok) {
        const metricsData = await metricsRes.json();
        setMetrics(metricsData.metrics);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load rejected applications");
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

      <div className="rejected-page">
        <div className="page-header">
          <div>
            <h1 className="page-title">
              <XCircle className="title-icon" />
              Rejected Applications
            </h1>
            <p className="page-description">
              Vendor applications that were not approved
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
              placeholder="Search rejected applications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>

        <div className="table-container">
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p className="loading-text">Loading rejected applications...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <AlertCircle className="error-icon" />
              <p className="error-text">{error}</p>
              <Button onClick={fetchData} size="sm">
                <RefreshCw className="w-4 h-4 mr-2" /> Retry
              </Button>
            </div>
          ) : applications.length > 0 ? (
            <div className="table-wrapper">
              <table className="applications-table">
                <thead>
                  <tr className="table-header-row">
                    <th className="table-header">Applicant</th>
                    <th className="table-header">Business & Store</th>
                    <th className="table-header">Location</th>
                    <th className="table-header">Submitted</th>
                    <th className="table-header">Rejected</th>
                    <th className="table-header">Status</th>
                    <th className="table-header text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {applications.map((app) => (
                    <tr key={app.id} className="table-row">
                      <td className="table-cell">
                        <div className="applicant-info">
                          <p className="applicant-name">{app.vendorName}</p>
                          <p className="applicant-email">{app.vendorEmail}</p>
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="business-info">
                          <p className="store-name">{app.storeName}</p>
                          <p className="business-name">{app.businessName}</p>
                        </div>
                      </td>
                      <td className="table-cell">
                        <p className="location-text">
                          {app.city}, {app.country}
                        </p>
                      </td>
                      <td className="table-cell">
                        <span className="date-text">
                          {new Date(app.submittedAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className="date-text">
                          {new Date(app.updatedAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className="status-badge status-rejected">
                          <XCircle className="w-3 h-3" /> Rejected
                        </span>
                      </td>
                      <td className="table-cell text-right">
                        <Link href={`/admin/vendors/applications/${app.id}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="w-3.5 h-3.5 mr-1" /> View
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <XCircle className="empty-icon" />
              <p className="empty-text">No rejected applications</p>
              <p className="empty-subtext">
                {searchQuery
                  ? "Try adjusting your search"
                  : "No applications have been rejected"}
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
          .rejected-page {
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
            color: rgb(220 38 38);
          }

          :global(.dark) .title-icon {
            color: rgb(248 113 113);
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
            margin-bottom: 24px;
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
            border-top-color: rgb(220 38 38);
            border-radius: 50%;
            animation: spin 0.6s linear infinite;
          }

          :global(.dark) .spinner {
            border-color: rgb(38 38 38);
            border-top-color: rgb(248 113 113);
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

          .error-text,
          .empty-text {
            font-size: 0.875rem;
            font-weight: 600;
            color: rgb(23 23 23);
            margin: 0;
          }

          :global(.dark) .empty-text {
            color: rgb(255 255 255);
          }

          .empty-icon {
            width: 3rem;
            height: 3rem;
            color: rgb(248 113 113);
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

          .applications-table {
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

          .applicant-info,
          .business-info {
            display: flex;
            flex-direction: column;
            gap: 0.125rem;
          }

          .applicant-name {
            font-size: 0.875rem;
            font-weight: 600;
            color: rgb(23 23 23);
            margin: 0;
          }

          :global(.dark) .applicant-name {
            color: rgb(255 255 255);
          }

          .applicant-email {
            font-size: 0.75rem;
            color: rgb(115 115 115);
            margin: 0;
          }

          :global(.dark) .applicant-email {
            color: rgb(163 163 163);
          }

          .store-name {
            font-size: 0.875rem;
            font-weight: 500;
            color: rgb(37 99 235);
            margin: 0;
          }

          :global(.dark) .store-name {
            color: rgb(96 165 250);
          }

          .business-name {
            font-size: 0.75rem;
            color: rgb(115 115 115);
            margin: 0;
          }

          :global(.dark) .business-name {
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

          .status-rejected {
            background-color: rgb(254 242 242);
            color: rgb(220 38 38);
          }

          :global(.dark) .status-rejected {
            background-color: rgba(220, 38, 38, 0.1);
            color: rgb(248 113 113);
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
            .rejected-page {
              padding: 24px;
            }
          }

          @media (max-width: 991px) {
            .rejected-page {
              padding: 20px;
            }

            .page-header {
              flex-direction: column;
            }
          }

          @media (max-width: 767px) {
            .rejected-page {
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
