"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FileCheck,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VendorManagementTabs } from "@/components/admin/vendor-management-tabs";
import { VendorApplicationItemDTO } from "@/shared/types/admin";
import { apiFetch } from "@/lib/api/client";

export default function VendorApplicationsPage() {
  const [applications, setApplications] = useState<VendorApplicationItemDTO[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState("PENDING_APPROVAL");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({
        status: statusFilter,
        search: searchQuery,
        page: page.toString(),
        limit: "15",
      });

      const [appsRes, metricsRes] = await Promise.all([
        apiFetch(`/api/admin/vendors/applications?${params.toString()}`),
        apiFetch("/api/admin/dashboard"),
      ]);

      if (!appsRes.ok) {
        throw new Error("Failed to fetch vendor applications");
      }

      const data = await appsRes.json();
      setApplications(data.items || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalCount(data.pagination?.total || 0);

      if (metricsRes.ok) {
        const metricsData = await metricsRes.json();
        setMetrics(metricsData.metrics);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load vendor applications");
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, statusFilter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchApplications();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING_APPROVAL":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 flex items-center gap-1 w-fit">
            <Clock className="w-3.5 h-3.5" /> Pending
          </span>
        );
      case "ACTIVE":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 flex items-center gap-1 w-fit">
            <CheckCircle2 className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case "REJECTED":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 flex items-center gap-1 w-fit">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      case "CHANGES_REQUESTED":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-100 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 flex items-center gap-1 w-fit">
            <AlertTriangle className="w-3.5 h-3.5" /> Changes Needed
          </span>
        );
      case "SUSPENDED":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-400 w-fit">
            Suspended
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-400 w-fit">
            {status}
          </span>
        );
    }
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

      <div className="applications-page">
        <div className="page-header">
          <div>
            <h1 className="page-title">
              <FileCheck className="title-icon" /> Vendor Applications
            </h1>
            <p className="page-description">
              Review and verify vendor applications
            </p>
          </div>
          <div className="page-meta">
            {totalCount} {totalCount === 1 ? "Application" : "Applications"}
          </div>
        </div>

        <div className="filters-section">
          <div className="status-filters">
            {[
              { id: "PENDING_APPROVAL", label: "Pending" },
              { id: "CHANGES_REQUESTED", label: "Changes Requested" },
              { id: "ACTIVE", label: "Approved" },
              { id: "REJECTED", label: "Rejected" },
              { id: "ALL", label: "All" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setStatusFilter(tab.id);
                  setPage(1);
                }}
                className={`filter-tab ${
                  statusFilter === tab.id ? "filter-tab-active" : ""
                }`}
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
                placeholder="Search applications..."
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

        <div className="table-container">
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p className="loading-text">Loading applications...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <p className="error-text">{error}</p>
            </div>
          ) : applications.length > 0 ? (
            <div className="table-wrapper">
              <table className="applications-table">
                <thead>
                  <tr className="table-header-row">
                    <th className="table-header">Vendor</th>
                    <th className="table-header">Business & Store</th>
                    <th className="table-header">Categories</th>
                    <th className="table-header">Submitted</th>
                    <th className="table-header">Documents</th>
                    <th className="table-header">Status</th>
                    <th className="table-header text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {applications.map((app) => (
                    <tr key={app.id} className="table-row">
                      <td className="table-cell">
                        <div className="vendor-info">
                          <div className="vendor-name">{app.vendorName}</div>
                          <div className="vendor-email">{app.vendorEmail}</div>
                          {app.vendorPhone && (
                            <div className="vendor-phone">{app.vendorPhone}</div>
                          )}
                        </div>
                      </td>

                      <td className="table-cell">
                        <div className="business-info">
                          <div className="store-name">{app.storeName}</div>
                          <div className="business-details">
                            {app.businessName} • {app.businessType || "Individual"}
                          </div>
                          <div className="location">
                            {app.city}, {app.country}
                          </div>
                        </div>
                      </td>

                      <td className="table-cell">
                        <div className="categories-wrapper">
                          {app.categories.map((cat) => (
                            <span key={cat} className="category-badge">
                              {cat}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="table-cell">
                        <span className="date-text">
                          {new Date(app.submittedAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </td>

                      <td className="table-cell">
                        <div className="documents-wrapper">
                          {app.hasIdDocument ? (
                            <span className="doc-badge doc-badge-present">
                              <FileText className="w-3 h-3" /> ID
                            </span>
                          ) : (
                            <span className="doc-badge doc-badge-missing">No ID</span>
                          )}

                          {app.hasBusinessCert ? (
                            <span className="doc-badge doc-badge-present">
                              <FileText className="w-3 h-3" /> Cert
                            </span>
                          ) : (
                            <span className="doc-badge doc-badge-missing">
                              No Cert
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="table-cell">{getStatusBadge(app.status)}</td>

                      <td className="table-cell text-right">
                        <Link href={`/admin/vendors/applications/${app.id}`}>
                          <Button variant="outline" size="sm">
                            Review <ExternalLink className="w-3.5 h-3.5 ml-1" />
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
              <FileCheck className="empty-icon" />
              <p className="empty-text">No applications match the current criteria</p>
            </div>
          )}

          {totalPages > 1 && (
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
          .applications-page {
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
            width: 1.5rem;
            height: 1.5rem;
            color: rgb(37 99 235);
          }

          :global(.dark) .title-icon {
            color: rgb(96 165 250);
          }

          .page-description {
            font-size: 0.875rem;
            color: rgb(115 115 115);
            margin-top: 0.25rem;
          }

          :global(.dark) .page-description {
            color: rgb(163 163 163);
          }

          .page-meta {
            font-size: 0.875rem;
            font-weight: 500;
            color: rgb(115 115 115);
          }

          :global(.dark) .page-meta {
            color: rgb(163 163 163);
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
            border-top-color: rgb(37 99 235);
            border-radius: 50%;
            animation: spin 0.6s linear infinite;
          }

          :global(.dark) .spinner {
            border-color: rgb(38 38 38);
            border-top-color: rgb(96 165 250);
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }

          .loading-text,
          .error-text,
          .empty-text {
            font-size: 0.875rem;
            font-weight: 500;
            color: rgb(115 115 115);
            margin: 0;
          }

          :global(.dark) .loading-text,
          :global(.dark) .error-text,
          :global(.dark) .empty-text {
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
          }

          :global(.dark) .vendor-name {
            color: rgb(255 255 255);
          }

          .vendor-email {
            font-size: 0.75rem;
            color: rgb(115 115 115);
          }

          :global(.dark) .vendor-email {
            color: rgb(163 163 163);
          }

          .vendor-phone {
            font-size: 0.75rem;
            color: rgb(163 163 163);
          }

          .store-name {
            font-size: 0.875rem;
            font-weight: 500;
            color: rgb(37 99 235);
          }

          :global(.dark) .store-name {
            color: rgb(96 165 250);
          }

          .business-details {
            font-size: 0.75rem;
            color: rgb(115 115 115);
          }

          :global(.dark) .business-details {
            color: rgb(163 163 163);
          }

          .location {
            font-size: 0.75rem;
            color: rgb(163 163 163);
          }

          .categories-wrapper {
            display: flex;
            flex-wrap: wrap;
            gap: 0.25rem;
            max-width: 12rem;
          }

          .category-badge {
            padding: 0.25rem 0.5rem;
            font-size: 0.6875rem;
            font-weight: 500;
            background-color: rgb(245 245 245);
            color: rgb(64 64 64);
            border-radius: 0.25rem;
          }

          :global(.dark) .category-badge {
            background-color: rgb(38 38 38);
            color: rgb(212 212 212);
          }

          .date-text {
            font-size: 0.8125rem;
            color: rgb(115 115 115);
          }

          :global(.dark) .date-text {
            color: rgb(163 163 163);
          }

          .documents-wrapper {
            display: flex;
            align-items: center;
            gap: 0.375rem;
          }

          .doc-badge {
            padding: 0.25rem 0.5rem;
            font-size: 0.75rem;
            font-weight: 500;
            border-radius: 0.25rem;
            white-space: nowrap;
          }

          .doc-badge-present {
            background-color: rgb(236 253 245);
            color: rgb(5 150 105);
            display: inline-flex;
            align-items: center;
            gap: 0.25rem;
          }

          :global(.dark) .doc-badge-present {
            background-color: rgba(5, 150, 105, 0.1);
            color: rgb(52 211 153);
          }

          .doc-badge-missing {
            background-color: rgb(245 245 245);
            color: rgb(163 163 163);
          }

          :global(.dark) .doc-badge-missing {
            background-color: rgb(38 38 38);
            color: rgb(115 115 115);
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
            .applications-page {
              padding: 24px;
            }
          }

          @media (max-width: 991px) {
            .applications-page {
              padding: 20px;
            }

            .page-header {
              flex-direction: column;
            }
          }

          @media (max-width: 767px) {
            .applications-page {
              padding: 16px;
            }

            .search-form {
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
