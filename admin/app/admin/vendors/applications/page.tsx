"use client";

import { useEffect, useState } from "react";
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
import { VendorApplicationItemDTO } from "@/shared/types/admin";
import { apiFetch } from "@/lib/api/client";

export default function VendorApplicationsPage() {
  const [applications, setApplications] = useState<VendorApplicationItemDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState("PENDING_APPROVAL");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({
        status: statusFilter,
        search: searchQuery,
        page: page.toString(),
        limit: "15",
      });

      const res = await apiFetch(`/api/admin/vendors/applications?${params.toString()}`);
      if (!res.ok) {
        throw new Error("Failed to fetch vendor applications");
      }

      const data = await res.json();
      setApplications(data.items || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalCount(data.pagination?.total || 0);
    } catch (err: any) {
      setError(err?.message || "Failed to load vendor applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchApplications();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING_APPROVAL":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 flex items-center gap-1 w-fit">
            <Clock className="w-3.5 h-3.5" /> Pending
          </span>
        );
      case "ACTIVE":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 flex items-center gap-1 w-fit">
            <CheckCircle2 className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case "REJECTED":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 flex items-center gap-1 w-fit">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      case "CHANGES_REQUESTED":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-700 flex items-center gap-1 w-fit">
            <AlertTriangle className="w-3.5 h-3.5" /> Changes Needed
          </span>
        );
      case "SUSPENDED":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-neutral-200 text-neutral-700 w-fit">
            Suspended
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-neutral-100 text-neutral-700 w-fit">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-primary-700" /> Vendor Applications
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Review and verify vendor applications
          </p>
        </div>
        <div className="text-sm font-medium text-neutral-600">
          {totalCount} {totalCount === 1 ? "Application" : "Applications"}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0">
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
              className={`px-4 py-2 rounded-md text-xs font-medium transition whitespace-nowrap ${
                statusFilter === tab.id
                  ? "bg-primary-700 text-white"
                  : "bg-white text-neutral-700 border border-neutral-300 hover:bg-neutral-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full lg:w-80">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              placeholder="Search applications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-sm"
            />
          </div>
          <Button type="submit" variant="outline">Search</Button>
        </form>
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary-700 rounded-full animate-spin" />
            <p className="text-sm font-medium text-neutral-600">Loading applications...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-600 text-sm">{error}</div>
        ) : applications.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-700 font-semibold text-xs uppercase">
                  <th className="py-3 px-6">Vendor</th>
                  <th className="py-3 px-6">Business & Store</th>
                  <th className="py-3 px-6">Categories</th>
                  <th className="py-3 px-6">Submitted</th>
                  <th className="py-3 px-6">Documents</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-semibold text-neutral-900">{app.vendorName}</div>
                      <div className="text-xs text-neutral-500">{app.vendorEmail}</div>
                      {app.vendorPhone && <div className="text-xs text-neutral-400">{app.vendorPhone}</div>}
                    </td>

                    <td className="py-4 px-6">
                      <div className="font-semibold text-primary-700">{app.storeName}</div>
                      <div className="text-xs text-neutral-600 mt-0.5">
                        {app.businessName} • {app.businessType || "Individual"}
                      </div>
                      <div className="text-xs text-neutral-500">
                        {app.city}, {app.country}
                      </div>
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {app.categories.map((cat) => (
                          <span
                            key={cat}
                            className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 text-xs font-medium"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-4 px-6 text-neutral-600 text-xs">
                      {new Date(app.submittedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5">
                        {app.hasIdDocument ? (
                          <span className="px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs font-medium flex items-center gap-1">
                            <FileText className="w-3 h-3" /> ID
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-500 text-xs">No ID</span>
                        )}

                        {app.hasBusinessCert ? (
                          <span className="px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs font-medium flex items-center gap-1">
                            <FileText className="w-3 h-3" /> Cert
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-500 text-xs">No Cert</span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-6">{getStatusBadge(app.status)}</td>

                    <td className="py-4 px-6 text-right">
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
          <div className="p-12 text-center text-neutral-500 space-y-3">
            <FileCheck className="w-12 h-12 mx-auto text-neutral-300" />
            <p className="text-sm">No applications match the current criteria</p>
          </div>
        )}

        {totalPages > 1 && (
          <div className="p-4 border-t border-neutral-200 bg-neutral-50 flex items-center justify-between text-sm">
            <span className="text-neutral-600">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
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
    </div>
  );
}
