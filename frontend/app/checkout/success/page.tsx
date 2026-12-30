"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle, Package, Truck, MessageCircle, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  storeId: string;
  storeName?: string;
  status?: string;
}

interface OrderDetails {
  id: string;
  totalAmount: number;
  paymentStatus?: string;
  status?: string;
  createdAt?: string;
  orderItems: OrderItem[];
}

interface StoreGroup {
  storeId: string;
  storeName: string;
  status: string;
  products: number;
  estimatedDelivery: string | null;
}

function OrderSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(10);

  // Auto redirect is only armed once a real order has loaded.
  useEffect(() => {
    if (loading || loadError || !order) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push("/");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, loadError, order, router]);

  const loadOrder = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    setLoadError(null);
    try {
      const res = await apiFetch(`/api/orders/${orderId}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "Order not found");
      }
      const data = await res.json();
      setOrder(data.order || null);
    } catch (e: any) {
      setLoadError(e?.message || "Could not load your order");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const storeGroups: StoreGroup[] = (order?.orderItems || []).reduce<StoreGroup[]>((acc, item) => {
    const existing = acc.find((g) => g.storeId === item.storeId);
    if (existing) {
      existing.products += item.quantity;
      return acc;
    }
    acc.push({
      storeId: item.storeId,
      storeName: item.storeName?.trim() || "Store name unavailable",
      status: item.status || order?.status || "Processing",
      products: item.quantity,
      estimatedDelivery: null,
    });
    return acc;
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Success Card */}
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          {!orderId || loadError ? (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6">
                <Package className="h-12 w-12 text-red-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {!orderId ? "Order reference missing" : "Unable to verify order"}
              </h1>
              <p className="text-gray-600 mb-6" role="alert">
                {!orderId
                  ? "No order reference was provided. Check your orders to view recent purchases."
                  : `${loadError}. You can still check your orders in My Orders.`}
              </p>
            </>
          ) : (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
                <CheckCircle className="h-12 w-12 text-emerald-600" />
              </div>

              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Order Successful!
              </h1>
              <p className="text-gray-600 mb-6">
                Thank you for your purchase. Your order has been placed successfully.
              </p>

              <div className="bg-gray-50 rounded-lg p-4 mb-8">
                <p className="text-sm text-gray-600 mb-1">Order Number</p>
                <p className="text-2xl font-bold text-emerald-600">#{orderId}</p>
              </div>

              {loading && (
                <p className="text-sm text-gray-500 py-8">Loading order details...</p>
              )}
            </>
          )}

          {/* Order Details — real data from the backend */}
          {!loading && !loadError && storeGroups.length > 0 && (
            <div className="text-left mb-8">
              <h2 className="font-semibold text-gray-900 mb-4">
                Order Tracking Preview
              </h2>
              <div className="space-y-3">
                {storeGroups.map((vendor) => (
                  <div
                    key={vendor.storeId}
                    className="border rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Package className="h-4 w-4 text-gray-400" />
                          <span className="font-medium text-gray-900">
                            {vendor.storeName}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <p>
                            {vendor.products} {vendor.products === 1 ? "item" : "items"}
                          </p>
                          <div className="flex items-center gap-2">
                            <Truck className="h-4 w-4" />
                            <span>Delivery details will update as your order ships</span>
                          </div>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                        {vendor.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && !loadError && order && (
            <div className="bg-gray-50 rounded-lg p-4 mb-8">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Order total</span>
                <span className="font-bold text-gray-900">
                  GH₵{Number(order.totalAmount).toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {order && !loadError && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
              <div className="flex items-start gap-3">
                <MessageCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="text-left">
                  <p className="text-sm text-blue-800">
                    You can track your order status in the{" "}
                    <Link href="/profile/orders" className="underline font-medium">
                      My Orders
                    </Link>{" "}
                    section.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button asChild variant="outline" className="flex-1">
              <Link href={orderId ? `/profile/orders/${orderId}` : "/profile/orders"}>
                <Package className="h-5 w-5 mr-2" />
                View Order
              </Link>
            </Button>
            <Button asChild className="flex-1">
              <Link href="/">
                <Home className="h-5 w-5 mr-2" />
                Continue Shopping
              </Link>
            </Button>
          </div>

          {/* Auto Redirect */}
          {!loading && !loadError && order && (
            <p className="text-sm text-gray-500 mt-6">
              Redirecting to homepage in {countdown} seconds...
            </p>
          )}
        </div>

        {/* Additional Info */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Need help? Contact our{" "}
            <Link href="/contact" className="text-emerald-600 hover:underline">
              customer support
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}