import type { Metadata } from "next";
import { PageShell } from "@/components/static/page-shell";
import { RotateCcw, Clock, AlertCircle, Wallet } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Return Policy - AfriCart",
  description: "AfriCart's return and refund policy — how to return an item and get your money back.",
};

export default function ReturnPolicyPage() {
  return (
    <PageShell>
      <section className="gradient-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <h1 className="text-3xl sm:text-5xl font-black mb-4">Return Policy</h1>
          <p className="text-sm sm:text-lg text-white/90 max-w-2xl mx-auto">
            What you can return, how to start a return, and how refunds work.
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
        {/* When you can return */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="inline-flex items-center justify-center w-10 h-10 gradient-primary rounded-xl">
              <RotateCcw className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              When Can You Return an Item?
            </h2>
          </div>
          <ul className="space-y-3 text-sm text-gray-600 leading-relaxed">
            <li className="flex gap-2">
              <span className="text-green-600 font-bold flex-shrink-0">✓</span>
              <span>
                <strong>Wrong item</strong> — it isn&apos;t what you ordered.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-green-600 font-bold flex-shrink-0">✓</span>
              <span>
                <strong>Damaged on arrival</strong> — the item arrived broken or
                defective.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-green-600 font-bold flex-shrink-0">✓</span>
              <span>
                <strong>Not as described</strong> — the item clearly doesn&apos;t
                match its listing (size, colour, condition, or key features).
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-green-600 font-bold flex-shrink-0">✓</span>
              <span>
                <strong>Non-delivery</strong> — the item never arrives after the
                expected delivery window.
              </span>
            </li>
          </ul>
        </div>

        {/* Timeframe */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="inline-flex items-center justify-center w-10 h-10 gradient-primary rounded-xl">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              How Long Do I Have?
            </h2>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed mb-3">
            Request your return within <strong>14 days</strong> of delivery for
            damaged, wrong, or not-as-described items. For non-delivery, wait for
            the item&apos;s expected delivery window to pass, then request within 14
            days of that window ending.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed">
            Digital or personalised items can&apos;t be returned once delivered, unless
            they are defective.
          </p>
        </div>

        {/* How to start */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="inline-flex items-center justify-center w-10 h-10 gradient-primary rounded-xl">
              <AlertCircle className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              How to Start a Return
            </h2>
          </div>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-600 leading-relaxed">
            <li>
              Go to your{" "}
              <Link href="/profile/orders" className="text-green-600 font-semibold hover:underline">
                Orders page
              </Link>{" "}
              and open the order containing the item.
            </li>
            <li>Choose the item and select &quot;Request Return&quot;.</li>
            <li>
              Pick a reason and add any helpful photos or notes.
            </li>
            <li>
              Submit the request. The seller will review it and you&apos;ll be
              notified of the decision.
            </li>
          </ol>
        </div>

        {/* Refunds */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="inline-flex items-center justify-center w-10 h-10 gradient-primary rounded-xl">
              <Wallet className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              Refunds
            </h2>
          </div>
          <ul className="space-y-3 text-sm text-gray-600 leading-relaxed">
            <li className="flex gap-2">
              <span className="text-green-600 font-bold flex-shrink-0">✓</span>
              <span>
                Refunds go back to the payment method used for the order.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-green-600 font-bold flex-shrink-0">✓</span>
              <span>
                Once a return is approved, refunds typically appear within 3–7
                business days depending on your payment provider.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-green-600 font-bold flex-shrink-0">✓</span>
              <span>
                If the refund covers an order where a coupon discount was
                applied, the discounted amount is what&apos;s refunded.
              </span>
            </li>
          </ul>
        </div>

        <div className="bg-gray-50 rounded-2xl p-6 text-center">
          <p className="text-sm text-gray-600">
            Questions about a specific order?{" "}
            <Link href="/contact" className="text-green-600 font-semibold hover:underline">
              Contact support
            </Link>
            .
          </p>
        </div>
      </section>
    </PageShell>
  );
}