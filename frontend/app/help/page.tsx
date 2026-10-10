import type { Metadata } from "next";
import { PageShell } from "@/components/static/page-shell";
import { Truck, RotateCcw, Store, LifeBuoy, ShieldCheck } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Help Center - AfriCart",
  description: "Everything you need to know about ordering, shipping, returns, selling, and security on AfriCart.",
};

const sections = [
  {
    id: "shipping",
    icon: Truck,
    title: "Shipping Information",
    body: [
      "Shipping is calculated at checkout based on your delivery address and the items in your cart. You'll always see the total before you pay.",
      "Your order may contain items from multiple stores, and each part ships separately from its own store. That's why different items can arrive at different times.",
      "Delivery estimates are shown per store on your order tracking page and update as items move through the delivery flow.",
    ],
  },
  {
    id: "returns",
    icon: RotateCcw,
    title: "Returns & Refunds",
    body: [
      "You can request a return if an item arrives damaged, is not what you ordered, or doesn't match its listing.",
      "To get started, open the order on your Orders page and follow the return flow, or read the full Return Policy.",
      "Refunds are issued back to the payment method used for the order once the return is approved.",
    ],
  },
  {
    id: "selling",
    icon: Store,
    title: "Seller Guide",
    body: [
      "Apply to sell from the Seller Registration page. We verify each applicant's identity and store details before approval so buyers can shop with confidence.",
      "Once approved, use the Seller Dashboard to add products, manage inventory, respond to questions, and process orders.",
      "Commission and payout details are shared when your store is approved. Keep your payout details up to date in your seller settings.",
    ],
  },
  {
    id: "support",
    icon: LifeBuoy,
    title: "Customer Support",
    body: [
      "Email support@africart.com and we'll get back to you within one business day.",
      "For order-specific issues, send the request from the order's detail page so we can move faster.",
      "Support hours are Monday–Friday, 9am–6pm (WAT). Weekend requests are answered the next working day.",
    ],
  },
  {
    id: "security",
    icon: ShieldCheck,
    title: "Security",
    body: [
      "Your account is protected by secure authentication, and payment details are handled safely. Never share your password or one-time codes with anyone.",
      "We verify sellers before they can list products, and orders are tracked end-to-end so suspicious activity is caught early.",
      "If you see something suspicious — a listing, a message, or an email claiming to be from AfriCart — report it to support@africart.com immediately.",
    ],
  },
];

export default function HelpPage() {
  return (
    <PageShell>
      {/* Hero */}
      <section className="gradient-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <h1 className="text-3xl sm:text-5xl font-black mb-4">Help Center</h1>
          <p className="text-sm sm:text-lg text-white/90 max-w-2xl mx-auto leading-relaxed">
            Guides for ordering, shipping, returns, selling, and staying secure
            on AfriCart.
          </p>
        </div>
      </section>

      {/* Quick topics nav */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap justify-center gap-3">
          {sections.map((section) => (
            <Link
              key={section.id}
              href={`#${section.id}`}
              className="bg-white border border-gray-100 shadow-sm rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-green-500 hover:text-green-700 transition-colors"
            >
              {section.title}
            </Link>
          ))}
        </div>
      </section>

      {/* Sections */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="space-y-6">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <div
                key={section.id}
                id={section.id}
                className="scroll-mt-24 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="inline-flex items-center justify-center w-10 h-10 gradient-primary rounded-xl">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                    {section.title}
                  </h2>
                </div>
                <ul className="space-y-3 text-sm text-gray-600 leading-relaxed">
                  {section.body.map((line, index) => (
                    <li key={index} className="flex gap-2">
                      <span className="text-green-600 font-bold flex-shrink-0">✓</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-10 bg-gray-50 rounded-2xl p-6 text-center">
          <p className="text-sm text-gray-600">
            Still stuck?{" "}
            <Link href="/contact" className="text-green-600 font-semibold hover:underline">
              Contact our support team
            </Link>{" "}
            and we&apos;ll help you out.
          </p>
        </div>
      </section>
    </PageShell>
  );
}