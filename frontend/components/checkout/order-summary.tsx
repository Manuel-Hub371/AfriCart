"use client";

interface OrderSummaryProps {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  shippingPending?: boolean;
  shippingUnavailable?: boolean;
}

function formatCurrency(amount: number): string {
  const value = Number.isFinite(amount) ? amount : 0;
  return `GH₵${value.toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function OrderSummary({
  subtotal,
  shipping,
  discount,
  total,
  shippingPending = false,
  shippingUnavailable = false,
}: OrderSummaryProps) {
  const totalsUnavailable = shippingPending || shippingUnavailable;
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h3 className="text-lg font-semibold mb-4">Order Summary</h3>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-gray-600">
          <span>Subtotal</span>
          <span className="font-medium">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-gray-600">
          <span>Shipping</span>
          <span className="font-medium">
            {shippingPending
              ? "Calculating..."
              : shippingUnavailable
              ? "Unavailable"
              : formatCurrency(shipping)}
          </span>
        </div>
        {discount > 0 && (
          <div className="flex items-center justify-between text-emerald-600">
            <span>Discount</span>
            <span className="font-medium">-{formatCurrency(discount)}</span>
          </div>
        )}

        <div className="border-t pt-3">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-gray-900">Total</span>
            <span className="text-2xl font-bold text-emerald-600">
              {totalsUnavailable ? "—" : formatCurrency(total)}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-6 pt-6 border-t text-xs text-gray-600">
        Shipping is calculated from each store&apos;s active delivery policies. Final order totals are
        validated by the server when you place your order.
      </p>
    </div>
  );
}
