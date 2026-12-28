"use client";

import { useEffect, useState } from "react";
import { ShoppingBag, Search, Filter } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

function formatAmount(value: unknown) {
  const amount = Number(value);
  return Number.isFinite(amount) ? `GH₵${amount.toFixed(2)}` : "—";
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        setLoading(true);
        const res = await apiFetch("/api/admin/orders?limit=50");
        if (res.ok) {
          const data = await res.json();
          setOrders(Array.isArray(data?.items) ? data.items : []);
        }
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  const filteredOrders = orders.filter((order) =>
    searchQuery
      ? order.orderId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName?.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-primary-700" /> Order Management
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Platform order flow and fulfillment tracking
          </p>
        </div>
        <div className="text-sm font-medium text-neutral-600">
          {orders.length} {orders.length === 1 ? "Order" : "Orders"}
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg p-4 flex items-center gap-3">
        <Search className="w-5 h-5 text-neutral-400" />
        <input
          type="search"
          placeholder="Search by order ID or customer..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 outline-none text-sm"
        />
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary-700 rounded-full animate-spin" />
            <p className="text-sm font-medium text-neutral-600">Loading orders...</p>
          </div>
        ) : filteredOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-700 font-semibold text-xs uppercase">
                  <th className="py-3 px-6">Order ID</th>
                  <th className="py-3 px-6">Customer</th>
                  <th className="py-3 px-6">Store</th>
                  <th className="py-3 px-6">Items</th>
                  <th className="py-3 px-6">Total</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-4 px-6 font-mono font-semibold text-neutral-900">#{o.orderId}</td>
                    <td className="py-4 px-6">
                      <div className="font-medium text-neutral-900">{o.customerName}</div>
                      <div className="text-xs text-neutral-500">{o.customerEmail}</div>
                    </td>
                    <td className="py-4 px-6 font-medium text-primary-700">{o.storeName}</td>
                    <td className="py-4 px-6 text-neutral-700">{o.itemCount} items</td>
                    <td className="py-4 px-6 font-mono font-semibold text-neutral-900">
                      {formatAmount(o.totalAmount)}
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                        {o.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-neutral-600">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-neutral-500 text-sm">
            {searchQuery ? "No orders match your search" : "No orders in system"}
          </div>
        )}
      </div>
    </div>
  );
}
