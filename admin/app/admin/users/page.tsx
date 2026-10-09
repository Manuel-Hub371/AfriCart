"use client";

import { useEffect, useState } from "react";
import { Users, ShieldCheck, Loader2, Trash2, AlertTriangle, X } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmUser, setConfirmUser] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function loadUsers() {
    try {
      setLoading(true);
      const res = await apiFetch("/api/admin/users?limit=50");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.items || []);
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function isAdmin(user: any) {
    return (user.roles || []).some((r: string) => r.toUpperCase() === "ADMIN");
  }

  async function confirmDelete() {
    if (!confirmUser) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch(`/api/admin/users/${confirmUser.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || `Failed to delete user (HTTP ${res.status})`);
        return;
      }
      setUsers((prev) => prev.filter((u) => u.id !== confirmUser.id));
      setNotice(
        `Deleted ${confirmUser.name}${data?.deletedStores ? `, ${data.deletedStores} store(s)` : ""}` +
        `${data?.deletedProducts ? `, ${data.deletedProducts} product(s)` : ""}.`
      );
      setConfirmUser(null);
    } catch (err) {
      console.error("Delete user failed:", err);
      setError("Network error while deleting the user.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 flex items-center gap-3">
            <Users className="w-6 h-6 text-emerald-400" /> Platform User Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Registered user accounts, assigned RBAC roles, and authentication statuses.
          </p>
        </div>
        <div className="text-xs text-slate-400 font-mono bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
          Total Users: {users.length}
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl border border-emerald-800 bg-emerald-950/40 px-4 py-3 text-xs font-semibold text-emerald-300 flex items-center justify-between gap-4">
          <span>{notice}</span>
          <button onClick={() => setNotice(null)} className="text-emerald-400 hover:text-emerald-200">
            <span className="sr-only">Dismiss</span>&times;
          </button>
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-red-800 bg-red-950/40 px-4 py-3 text-xs font-semibold text-red-300 flex items-center justify-between gap-4">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-200">
            <span className="sr-only">Dismiss</span>&times;
          </button>
        </div>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            <p className="text-xs font-semibold text-slate-400">Loading user accounts...</p>
          </div>
        ) : users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/80 text-slate-400 uppercase font-bold text-[10px] tracking-wider border-b border-slate-800">
                  <th className="py-4 px-6">User Name</th>
                  <th className="py-4 px-6">Email Address</th>
                  <th className="py-4 px-6">Phone</th>
                  <th className="py-4 px-6">Assigned Roles</th>
                  <th className="py-4 px-6">Store</th>
                  <th className="py-4 px-6">Account Status</th>
                  <th className="py-4 px-6">Registered Date</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-100 font-bold">{u.name}</span>
                        {(u.roles || []).some((r: string) => r.toUpperCase() === "ADMIN") && (
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-300">{u.email}</td>
                    <td className="py-4 px-6 text-slate-400">{u.phone || "—"}</td>
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1">
                        {(u.roles || []).map((role: string) => (
                          <span
                            key={`${u.id}-${role}`}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                              role.toUpperCase() === "ADMIN"
                                ? "bg-emerald-950 text-emerald-300"
                                : role.toUpperCase() === "VENDOR"
                                ? "bg-purple-950 text-purple-300"
                                : "bg-slate-800 text-slate-300"
                            }`}
                          >
                            {role}
                          </span>
                        ))}
                        {(!u.roles || u.roles.length === 0) && (
                          <span className="text-slate-500 italic">no roles</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-300">
                      {u.storeName ? (
                        <span>
                          {u.storeName}
                          {u.productCount ? (
                            <span className="text-slate-500"> ({u.productCount} products)</span>
                          ) : null}
                        </span>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="py-4 px-6 font-bold text-emerald-400">{u.status}</td>
                    <td className="py-4 px-6 text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => {
                          setError(null);
                          setNotice(null);
                          setConfirmUser(u);
                        }}
                        disabled={isAdmin(u)}
                        title={isAdmin(u) ? "Administrator accounts cannot be deleted" : "Delete user and all their data"}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-900/60 bg-red-950/30 px-3 py-1.5 text-[11px] font-bold text-red-300 transition hover:bg-red-900/50 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-red-950/30"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500 text-xs">No user accounts found.</div>
        )}
      </div>

      {confirmUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="rounded-2xl bg-red-950/60 p-2.5">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-sm font-extrabold text-slate-100">Permanently delete user?</h2>
                <p className="mt-1 text-xs text-slate-400">
                  This cannot be undone. Deleting{" "}
                  <span className="font-bold text-slate-200">{confirmUser.name}</span> (
                  {confirmUser.email}) will also permanently remove:
                </p>
                <ul className="mt-3 space-y-1 text-xs text-slate-400 list-disc list-inside">
                  <li>Their account, profile, sessions and login access</li>
                  <li>
                    Their store
                    {confirmUser.storeName ? ` "${confirmUser.storeName}"` : ""}
                    {confirmUser.storeCount > 1 ? ` and ${confirmUser.storeCount - 1} more` : ""}
                  </li>
                  <li>
                    {confirmUser.productCount || 0} product{(confirmUser.productCount || 0) === 1 ? "" : "s"} and all
                    associated policies, campaigns and orders
                  </li>
                </ul>
              </div>
              <button
                onClick={() => !deleting && setConfirmUser(null)}
                className="text-slate-500 hover:text-slate-300"
              >
                <span className="sr-only">Close</span>&times;
              </button>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setConfirmUser(null)}
                disabled={deleting}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-700 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                {deleting ? "Deleting..." : "Delete permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}