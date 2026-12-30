import { NextResponse } from "next/server";
import { SUPPORTED_PAYMENT_METHODS, PAYMENT_CHECKOUT_SECURITY } from "@/lib/payments/config";

// Public checkout capability metadata shared by storefront and checkout UI.
export async function GET() {
  return NextResponse.json({
    methods: SUPPORTED_PAYMENT_METHODS,
    security: PAYMENT_CHECKOUT_SECURITY,
  });
}
