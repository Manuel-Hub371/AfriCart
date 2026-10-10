// AfriCart coupon catalogue — single source of truth for promotion validation.
//
// These are intentionally code-managed for now. They are applied authoritatively
// on the server during checkout so a coupon shown in the storefront can never be
// forged from the browser. When the admin promotion module lands, this catalogue
// is the seam to replace with a `Coupon` table without changing callers.

export type CouponType = "PERCENTAGE" | "FIXED";

export interface CouponDefinition {
  code: string;
  type: CouponType;
  /** Percentage (0-100) for PERCENTAGE, or currency amount for FIXED. */
  value: number;
  /** Minimum cart subtotal required for the coupon to apply. */
  minSubtotal: number;
  /** Optional cap for percentage coupons. */
  maxDiscount: number | null;
  description: string;
  active: boolean;
}

export const COUPONS: CouponDefinition[] = [
  {
    code: "AFRICART10",
    type: "PERCENTAGE",
    value: 10,
    minSubtotal: 0,
    maxDiscount: null,
    description: "10% off your order",
    active: true,
  },
  {
    code: "WELCOME20",
    type: "PERCENTAGE",
    value: 20,
    minSubtotal: 50,
    maxDiscount: 100,
    description: "20% off orders over GH₵50 (max GH₵100)",
    active: true,
  },
  {
    code: "SAVE50",
    type: "FIXED",
    value: 50,
    minSubtotal: 200,
    maxDiscount: null,
    description: "GH₵50 off orders over GH₵200",
    active: true,
  },
];

export function normalizeCouponCode(code?: string | null): string {
  return (code || "").trim().toUpperCase();
}

export function findCoupon(code?: string | null): CouponDefinition | undefined {
  const normalized = normalizeCouponCode(code);
  if (!normalized) return undefined;
  return COUPONS.find((c) => c.code === normalized && c.active);
}

/**
 * Computes the discount for a coupon against a subtotal. Returns 0 when the
 * coupon is unknown, inactive, or the subtotal does not meet the minimum, so
 * callers can treat any non-positive result as "no discount".
 */
export function calculateCouponDiscount(
  coupon: CouponDefinition | undefined,
  subtotal: number,
): number {
  if (!coupon || !Number.isFinite(subtotal) || subtotal <= 0) return 0;
  if (subtotal < coupon.minSubtotal) return 0;

  let discount =
    coupon.type === "PERCENTAGE"
      ? (subtotal * coupon.value) / 100
      : coupon.value;

  if (coupon.maxDiscount != null) {
    discount = Math.min(discount, coupon.maxDiscount);
  }

  // Never discount more than the subtotal.
  discount = Math.min(discount, subtotal);
  return Math.round(discount * 100) / 100;
}
