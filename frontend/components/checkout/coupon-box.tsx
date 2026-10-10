"use client";

import { useState } from "react";
import { Tag, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api/client";

export interface AppliedCoupon {
  code: string;
  discount: number;
}

interface CouponBoxProps {
  appliedCoupon: AppliedCoupon | null;
  onApplyCoupon: (coupon: AppliedCoupon | null) => void;
  subtotal: number;
}

export default function CouponBox({
  appliedCoupon,
  onApplyCoupon,
  subtotal,
}: CouponBoxProps) {
  const [couponCode, setCouponCode] = useState("");
  const [error, setError] = useState("");
  const [isValidating, setIsValidating] = useState(false);

  const handleApplyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      setError("Please enter a valid promo or coupon code");
      return;
    }

    setIsValidating(true);
    setError("");
    try {
      const res = await apiFetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();

      if (res.ok && data.valid && data.discount > 0) {
        onApplyCoupon({ code, discount: data.discount });
        setCouponCode("");
      } else if (res.ok) {
        setError(data.error || "Invalid or expired coupon code");
      } else {
        setError(data.error || data.message || "Could not validate coupon");
      }
    } catch (err: any) {
      setError(err?.message || "Could not validate coupon");
    } finally {
      setIsValidating(false);
    }
  };

  const handleRemoveCoupon = () => {
    onApplyCoupon(null);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6">
      <div className="flex items-center gap-2 mb-4">
        <Tag className="h-5 w-5 text-emerald-600" />
        <h3 className="font-bold text-gray-900">Apply Promo Coupon</h3>
      </div>

      {appliedCoupon ? (
        <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl">
          <div>
            <p className="text-sm font-bold text-emerald-800">
              Coupon Code Applied: {appliedCoupon.code}
            </p>
            <p className="text-xs text-emerald-600 mt-0.5 font-medium">
              You save GH₵{appliedCoupon.discount.toFixed(2)}
            </p>
          </div>
          <button
            onClick={handleRemoveCoupon}
            className="text-emerald-700 hover:text-emerald-900 p-1 rounded-lg hover:bg-emerald-100"
            aria-label="Remove coupon"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      ) : (
        <div>
          <div className="flex gap-2">
            <Input
              value={couponCode}
              onChange={(e) => {
                setCouponCode(e.target.value);
                setError("");
              }}
              placeholder="Enter coupon code (e.g. AFRICART10)"
              className="flex-1 rounded-xl"
              disabled={isValidating}
            />
            <Button
              onClick={handleApplyCoupon}
              disabled={isValidating}
              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl"
            >
              {isValidating ? "Checking..." : "Apply"}
            </Button>
          </div>
          {error && <p className="text-xs font-semibold text-red-600 mt-2">{error}</p>}
        </div>
      )}
    </div>
  );
}