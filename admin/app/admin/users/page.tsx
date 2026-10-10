"use client";

import { useEffect, useState } from "react";
import { Users, Search, Trash2, AlertTriangle, X } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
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

  const filteredUsers = users.filter((user) =>
    searchQuery
      ? user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-primary-700" /> User Management
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Registered user accounts and authentication statuses
          </p>
        </div>
        <div className="text-sm font-medium text-neutral-600">
          {users.length} {users.length === 1 ? "User" : "Users"}
        </div>
      </div>

      {notice && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800 flex items-center justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice(null)} className="text-green-700 hover:text-green-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-700 hover:text-red-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white border border-neutral-200 rounded-lg p-4 flex items-center gap-3">
        <Search className="w-5 h-5 text-neutral-400" />
        <input
          type="search"
          placeholder="Search users by name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 outline-none text-sm"
        />
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary-700 rounded-full animate-spin" />
            <p className="text-sm font-medium text-neutral-600">Loading users...</p>
          </div>
        ) : filteredUsers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-700 font-semibold text-xs uppercase">
                  <th className="py-3 px-6">Name</th>
                  <th className="py-3 px-6">Email</th>
                  <th className="py-3 px-6">Phone</th>
                  <th className="py-3 px-6">Roles</th>
                  <th className="py-3 px-6">Store</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Registered</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-4 px-6 font-semibold text-neutral-900">{u.name}</td>
                    <td className="py-4 px-6 text-neutral-700">{u.email}</td>
                    <td className="py-4 px-6 text-neutral-600">{u.phone || "—"}</td>
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1">
                        {(u.roles || []).map((role: string) => (
                          <span
                            key={`${u.id}-${role}`}
                            className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                              role.toUpperCase() === "ADMIN"
                                ? "bg-primary-100 text-primary-700"
                                : role.toUpperCase() === "VENDOR"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-neutral-100 text-neutral-700"
                            }`}
                          >
                            {role}
                          </span>
                        ))}
                        {(!u.roles || u.roles.length === 0) && (
                          <span className="text-neutral-500 italic">None</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-neutral-700">
                      {u.storeName ? (
                        <span>
                          {u.storeName}
                          {u.productCount ? (
                            <span className="text-neutral-500"> ({u.productCount} products)</span>
                          ) : null}
                        </span>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                        {u.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-neutral-600">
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
                        title={isAdmin(u) ? "Cannot delete admin accounts" : "Delete user"}
                        className="inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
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
          <div className="p-12 text-center text-neutral-500 text-sm">
            {searchQuery ? "No users match your search" : "No user accounts found"}
          </div>
        )}
      </div>

      {confirmUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-neutral-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-red-100 p-2">
                <AlertTriangle className="w-5 h-5 text-red-700" />
              </div>
              <div className="flex-1">
                <h2 className="text-base font-bold text-neutral-900">Delete User?</h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Permanently deleting <span className="font-semibold">{confirmUser.name}</span> will also remove:
                </p>
                <ul className="mt-2 space-y-1 text-sm text-neutral-600 list-disc list-inside">
                  <li>Account and login access</li>
                  <li>Store {confirmUser.storeName ? `"${confirmUser.storeName}"` : ""}</li>
                  <li>{confirmUser.productCount || 0} products and orders</li>
                </ul>
              </div>
              <button
                onClick={() => !deleting && setConfirmUser(null)}
                className="text-neutral-500 hover:text-neutral-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setConfirmUser(null)}
                disabled={deleting}
                className="rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
