"use client";

import { useEffect, useState } from "react";
import { ScrollText, Search, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function loadLogs() {
      try {
        setLoading(true);
        const res = await apiFetch("/api/admin/audit-logs?limit=100");
        if (res.ok) {
          const data = await res.json();
          setLogs(data.logs || []);
        }
      } catch (err) {
        console.error("Failed to fetch audit logs:", err);
      } finally {
        setLoading(false);
      }
    }
    loadLogs();
  }, []);

  const filteredLogs = logs.filter((log) =>
    searchQuery
      ? log.action?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.actor?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.targetResource?.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-primary-700" /> Admin Activity Logs
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Security audit trail and administrative actions
          </p>
        </div>
        <div className="text-sm font-medium text-neutral-600">
          {logs.length} {logs.length === 1 ? "Entry" : "Entries"}
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg p-4 flex items-center gap-3">
        <Search className="w-5 h-5 text-neutral-400" />
        <input
          type="search"
          placeholder="Search logs by action, actor, or resource..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 outline-none text-sm"
        />
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary-700 rounded-full animate-spin" />
            <p className="text-sm font-medium text-neutral-600">Loading audit logs...</p>
          </div>
        ) : filteredLogs.length > 0 ? (
          <div className="divide-y divide-neutral-200">
            {filteredLogs.map((log) => (
              <div key={log.id} className="p-5 hover:bg-neutral-50 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center shrink-0 mt-0.5">
                      <ScrollText className="w-4 h-4 text-primary-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-md bg-primary-100 text-primary-700 font-semibold text-xs uppercase">
                          {log.action}
                        </span>
                        <span className="font-semibold text-neutral-900">{log.actor}</span>
                      </div>
                      <p className="text-sm text-neutral-600 mt-1">
                        <span className="text-neutral-500">Resource:</span>{" "}
                        <span className="font-mono">{log.targetResource}</span>
                      </p>
                      {log.metadata && (
                        <p className="text-xs text-neutral-500 mt-1">
                          {JSON.stringify(log.metadata)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-medium text-neutral-600">
                      {new Date(log.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-neutral-500 text-sm">
            {searchQuery ? "No logs match your search" : "No audit logs recorded"}
          </div>
        )}
      </div>
    </div>
  );
}
