import { NextResponse } from "next/server";
import { findCoupon, calculateCouponDiscount, normalizeCouponCode } from "@/lib/constants/coupons";

// POST /api/coupons/validate — validates a coupon code against a subtotal.
// The discount is recomputed authoritatively on the server at checkout; this
// endpoint only lets the storefront reflect the correct line item while typing.
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { code, subtotal } = (body ?? {}) as { code?: unknown; subtotal?: unknown };
  const cleaned = typeof code === "string" ? code : "";
  const amount = typeof subtotal === "number" ? subtotal : Number(subtotal);

  if (!normalizeCouponCode(cleaned)) {
    return NextResponse.json(
      { valid: false, error: "Enter a promo or coupon code" },
      { status: 200 }
    );
  }

  if (!Number.isFinite(amount) || amount < 0) {
    return NextResponse.json({ error: "subtotal must be a non-negative number" }, { status: 400 });
  }

  const coupon = findCoupon(cleaned);
  const discount = calculateCouponDiscount(coupon, amount);

  if (!coupon || discount <= 0) {
    return NextResponse.json(
      {
        valid: false,
        code: normalizeCouponCode(cleaned),
        error: coupon && amount < coupon.minSubtotal
          ? `Spend GH₵${coupon.minSubtotal.toFixed(2)} to use this code`
          : "Invalid or expired coupon code",
      },
      { status: 200 }
    );
  }

  return NextResponse.json({
    valid: true,
    code: coupon.code,
    discount,
    description: coupon.description,
  });
}