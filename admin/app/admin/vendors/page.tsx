"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Store, Search, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api/client";

export default function AllVendorsPage() {
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function loadStores() {
      try {
        setLoading(true);
        const res = await apiFetch("/api/admin/stores?limit=50");
        if (res.ok) {
          const data = await res.json();
          setStores(data.items || []);
        }
      } catch (err) {
        console.error("Failed to fetch stores:", err);
      } finally {
        setLoading(false);
      }
    }
    loadStores();
  }, []);

  const filteredStores = stores.filter((store) =>
    searchQuery ? store.name?.toLowerCase().includes(searchQuery.toLowerCase()) : true
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
            <Store className="w-6 h-6 text-primary-700" /> All Vendor Stores
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Registered merchant stores and operational statuses
          </p>
        </div>
        <div className="text-sm font-medium text-neutral-600">
          {stores.length} {stores.length === 1 ? "Store" : "Stores"}
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg p-4 flex items-center gap-3">
        <Search className="w-5 h-5 text-neutral-400" />
        <input
          type="search"
          placeholder="Search stores..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 outline-none text-sm"
        />
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary-700 rounded-full animate-spin" />
            <p className="text-sm font-medium text-neutral-600">Loading stores...</p>
          </div>
        ) : filteredStores.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-700 font-semibold text-xs uppercase">
                  <th className="py-3 px-6">Store Name</th>
                  <th className="py-3 px-6">Owner</th>
                  <th className="py-3 px-6">Category</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Visibility</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredStores.map((s) => (
                  <tr key={s.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-4 px-6 font-semibold text-neutral-900">{s.name}</td>
                    <td className="py-4 px-6 text-neutral-700">{s.owner}</td>
                    <td className="py-4 px-6 text-neutral-600">{s.category}</td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        s.status === "ACTIVE" 
                          ? "bg-green-100 text-green-700" 
                          : "bg-amber-100 text-amber-700"
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      {s.isPublic ? (
                        <span className="text-green-700 font-medium">Public</span>
                      ) : (
                        <span className="text-neutral-500">Private</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link href={`/admin/vendors/applications/${s.id}`}>
                        <Button variant="outline" size="sm">
                          View <ExternalLink className="w-3 h-3 ml-1" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-neutral-500 text-sm">
            {searchQuery ? "No stores match your search" : "No stores registered in system"}
          </div>
        )}
      </div>
    </div>
  );
}
