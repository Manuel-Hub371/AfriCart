"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import CustomerAccountShell from "@/components/profile/customer-account-shell";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";
import { apiFetch } from "@/lib/api/client";

interface OrderDetail {
  id: string; status: string; paymentStatus: string; paymentMethod?: string | null;
  totalAmount: number; createdAt: string; shippingAddress?: any;
  orderItems: Array<{ id: string; productName: string; productImage?: string | null; quantity: number; price: number; storeName: string; }>;
}
function money(n: number) { return `GH₵${Number(n || 0).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }
function statusClass(status: string) {
  const s = String(status || "").toUpperCase();
  if (s === "DELIVERED") return "delivered";
  if (s === "SHIPPED") return "transit";
  if (s === "CANCELLED") return "cancelled";
  return "processing";
}

export default function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const orderId = use(params).id;
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      setOrder(null);
      try {
        setLoading(true); setError(null);
        const res = await apiFetch(`/api/orders/${orderId}`);
        if (!active) return;
        if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.error || "Failed to load order details"); }
        const data = await res.json();
        if (!active) return;
        setOrder(data.order || null);
      } catch (err: any) { if (active) setError(err.message || "Failed to load order details"); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [orderId, retryKey]);

  const title = order ? `Order #${order.id.slice(0, 8).toUpperCase()}` : "Order Details";
  const subtitle = order ? `Placed on ${new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}` : undefined;

  return (
    <CustomerAccountShell title={title} subtitle={subtitle} breadcrumb="Order Details"
      headerAction={<Link href="/profile/orders" className="btn-secondary">? Back to Orders</Link>}>
      {loading ? (
        <div className="empty-box">Loading order details...</div>
      ) : error || !order ? (
        <div className="empty-box">{error || "Unable to locate order information."} <button type="button" className="text-link" style={{background:"none",border:0,cursor:"pointer"}} onClick={() => setRetryKey((k) => k + 1)}>Try again</button> <Link href="/profile/orders" className="text-link">Back to Orders</Link></div>
      ) : (() => {
        let addr: any = {};
        if (typeof order.shippingAddress === "string") {
          try { addr = JSON.parse(order.shippingAddress) || {}; } catch { addr = {}; }
        } else if (order.shippingAddress && typeof order.shippingAddress === "object") {
          addr = order.shippingAddress;
        }
        return (
          <div className="detail-grid">
            <div className="panel panel-pad">
              <div className="row-between" style={{ borderBottom: "1px solid var(--border)", paddingBottom: 12, marginBottom: 12 }}>
                <h2 style={{ fontSize: 14, fontWeight: 700 }}>Order Items ({order.orderItems.length})</h2>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <span className={`status ${statusClass(order.status)}`}>{order.status}</span>
                  <span className="pill">{order.paymentStatus}</span>
                </div>
              </div>
              <div className="stack">
                {order.orderItems.map((item) => {
                  const img = extractCoverImage(item.productImage, item.productName) || getCategoryFallbackImage(item.productName);
                  return (
                    <div key={item.id} className="row-between" style={{ alignItems: "center", gap: 12 }}>
                      <div style={{ display: "flex", gap: 12, alignItems: "center", minWidth: 0 }}>
                        <img src={img} alt={item.productName} style={{ width: 56, height: 56, borderRadius: 6, objectFit: "cover", background: "#f1f2ef", flexShrink: 0 }} onError={(e) => { const t = e.currentTarget; const fb = getCategoryFallbackImage(item.productName); if (t.src !== fb) t.src = fb; }} />
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ fontSize: 12, display: "block" }}>{item.productName}</strong>
                          <div className="muted">{item.storeName ? `Store: ${item.storeName} · ` : ""}Qty: {item.quantity}</div>
                        </div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <strong style={{ fontSize: 12 }}>{money(item.price * item.quantity)}</strong>
                        <div className="muted">{money(item.price)} each</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="stack">
              <div className="panel panel-pad">
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Order Summary</h3>
                <div className="row-between" style={{ alignItems: "center" }}>
                  <span className="muted">Total Amount</span>
                  <strong style={{ fontSize: 16 }}>{money(order.totalAmount)}</strong>
                </div>
              </div>
              <div className="panel panel-pad">
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Payment Information</h3>
                <div className="muted">{order.paymentMethod || "Payment method not recorded"}</div>
              </div>
              <div className="panel panel-pad">
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Shipping Destination</h3>
                {addr.fullName || addr.name ? (
                  <div className="muted" style={{ lineHeight: 1.8 }}>
                    <strong style={{ color: "#252d28", display: "block" }}>{addr.fullName || addr.name}</strong>
                    {addr.phoneNumber && <div>{addr.phoneNumber}</div>}
                    <div>{addr.streetAddress || addr.address}</div>
                    <div>{addr.city}, {addr.region}</div>
                    <div>{addr.country}</div>
                  </div>
                ) : <div className="muted">Shipping address unavailable</div>}
              </div>
            </div>
          </div>
        );
      })()}
    </CustomerAccountShell>
  );
}
