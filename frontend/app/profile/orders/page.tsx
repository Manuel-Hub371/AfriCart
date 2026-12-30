"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import CustomerAccountShell from "@/components/profile/customer-account-shell";
import { apiFetch } from "@/lib/api/client";

function toUIOrder(order: any) {
  const firstItem = order.orderItems?.[0];
  const vendorName = firstItem?.storeName || "Store information unavailable";
  let status: "Delivered" | "Shipped" | "Processing" | "Cancelled" | "Pending" = "Processing";
  if (order.status === "DELIVERED") status = "Delivered";
  else if (order.status === "SHIPPED") status = "Shipped";
  else if (order.status === "CANCELLED") status = "Cancelled";
  else if (order.status === "PENDING") status = "Pending";
  return {
    orderId: order.id.slice(0, 8).toUpperCase(),
    fullId: order.id,
    date: new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    vendor: { name: vendorName },
    products: (order.orderItems || []).map((item: any) => ({ name: item.productName || "Unavailable product", image: item.productImage || "", quantity: item.quantity })),
    total: Number(order.totalAmount || 0),
    status,
  };
}
function statusClass(status: string) {
  if (status === "Delivered") return "delivered";
  if (status === "Shipped") return "transit";
  if (status === "Cancelled") return "cancelled";
  return "processing";
}
function money(n: number) { return `GH₵${Number(n || 0).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const fetchOrders = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true); setError(null); setOrders([]);
    try {
      const res = await apiFetch("/api/orders");
      if (requestId !== requestIdRef.current) return;
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error ?? "Failed to load orders"); }
      const data = await res.json();
      if (requestId !== requestIdRef.current) return;
      setOrders((data.orders || []).map(toUIOrder));
    } catch (e: any) { if (requestId === requestIdRef.current) setError(e.message || "Failed to load orders"); }
    finally { if (requestId === requestIdRef.current) setLoading(false); }
  }, []);
  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const filteredOrders = orders.filter((order) => {
    const matchesTab = activeTab === "all" || order.status.toLowerCase() === activeTab.toLowerCase();
    const q = searchQuery.toLowerCase();
    const matchesSearch = order.orderId.toLowerCase().includes(q) || order.products.some((p: any) => p.name.toLowerCase().includes(q));
    return matchesTab && matchesSearch;
  });

  return (
    <CustomerAccountShell title="My Orders" subtitle="Track status and view details of your purchases." breadcrumb="My Orders">
      <div className="toolbar">
        <div className="tabs">
          {["all","pending","processing","shipped","delivered","cancelled"].map((t) => (
            <button key={t} type="button" className={activeTab===t?"tab active":"tab"} onClick={() => setActiveTab(t)}>{t[0].toUpperCase()+t.slice(1)}</button>
          ))}
        </div>
        <div className="search-inline">
          <span aria-hidden="true">?</span>
          <input type="text" placeholder="Search by order ID or item..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} aria-label="Search orders" />
        </div>
      </div>

      {error && <div className="empty-box" style={{marginBottom:16}}>{error} <button type="button" className="text-link" onClick={fetchOrders} style={{background:"none",border:0,cursor:"pointer"}}>Retry</button></div>}
      {loading ? (
        <div className="empty-box">Loading your orders...</div>
      ) : filteredOrders.length === 0 ? (
        <div className="empty-box">{searchQuery || activeTab !== "all" ? "No orders match your filters." : <>No orders yet. <Link href="/products" className="text-link">Start shopping</Link></>}</div>
      ) : (
        <div className="table-container">
          <table className="orders-table">
            <thead><tr><th>ORDER</th><th>DATE</th><th>ITEMS</th><th>AMOUNT</th><th>STATUS</th><th>ACTION</th></tr></thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.fullId}>
                  <td><div className="order-id">#{order.orderId}</div><div className="order-date">{order.vendor.name}</div></td>
                  <td>{order.date}</td>
                  <td>{order.products.length} item{order.products.length === 1 ? "" : "s"}</td>
                  <td><strong>{money(order.total)}</strong></td>
                  <td><span className={`status ${statusClass(order.status)}`}>{order.status === "Shipped" ? "In Transit" : order.status}</span></td>
                  <td><Link href={`/profile/orders/${order.fullId}`} className="order-details">{order.status === "Shipped" ? "Track ?" : "Details ?"}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </CustomerAccountShell>
  );
}
