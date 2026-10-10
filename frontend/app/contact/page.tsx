import type { Metadata } from "next";
import { PageShell } from "@/components/static/page-shell";
import { Mail, MapPin, Phone, Clock, MessageCircle } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact Us - AfriCart",
  description: "Get in touch with the AfriCart team. We are here to help with orders, seller questions, and feedback.",
};

const methods = [
  {
    icon: Mail,
    title: "Email Support",
    detail: "support@africart.com",
    sub: "For order help and general questions — we reply within 1 business day.",
    href: "mailto:support@africart.com",
  },
  {
    icon: Phone,
    title: "Phone",
    detail: "+234 800 123 4567",
    sub: "Mon–Fri, 9am–6pm (WAT).",
    href: "tel:+2348001234567",
  },
  {
    icon: MapPin,
    title: "Head Office",
    detail: "123 Market Street",
    sub: "Lagos, Nigeria",
    href: "#",
  },
  {
    icon: Clock,
    title: "Support Hours",
    detail: "Mon–Fri, 9am–6pm",
    sub: "Weekend support via email only.",
    href: "#",
  },
];

export default function ContactPage() {
  return (
    <PageShell>
      {/* Hero */}
      <section className="gradient-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <h1 className="text-3xl sm:text-5xl font-black mb-4">Contact Us</h1>
          <p className="text-sm sm:text-lg text-white/90 max-w-2xl mx-auto leading-relaxed">
            Have a question about an order, a listing, or working with AfriCart?
            We are happy to help.
          </p>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {methods.map((method) => {
            const Icon = method.icon;
            const isLink = method.href && method.href !== "#";
            const content = (
              <>
                <div className="inline-flex items-center justify-center w-12 h-12 gradient-primary rounded-xl mb-4">
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-1">{method.title}</h3>
                <p
                  className={`text-sm font-semibold mb-1 ${
                    isLink ? "text-green-600" : "text-gray-800"
                  }`}
                >
                  {method.detail}
                </p>
                <p className="text-sm text-gray-500 leading-relaxed">{method.sub}</p>
              </>
            );
            const className =
              "bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center block transition-shadow hover:shadow-md";
            return isLink ? (
              <a
                key={method.title}
                href={method.href}
                className={className}
              >
                {content}
              </a>
            ) : (
              <div key={method.title} className={className}>
                {content}
              </div>
            );
          })}
        </div>

        {/* Common requests */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-50 rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              Order or Delivery Help
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              The fastest way to get answers is in{" "}
              <Link href="/help" className="text-green-600 font-semibold hover:underline">
                Help Center
              </Link>
              . You can also track any order from your{" "}
              <Link href="/profile/orders" className="text-green-600 font-semibold hover:underline">
                Orders
              </Link>{" "}
              page.
            </p>
            <Link
              href="/faq"
              className="inline-block px-5 py-2.5 gradient-primary rounded-xl text-white text-sm font-bold hover:opacity-90 transition-opacity"
            >
              Read the FAQs
            </Link>
          </div>
          <div className="bg-gray-50 rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              Selling on AfriCart
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Want to start selling? Create your store from the{" "}
              <Link
                href="/auth/vendor-registration"
                className="text-green-600 font-semibold hover:underline"
              >
                Seller Registration
              </Link>{" "}
              page, or read the{" "}
              <Link href="/help#selling" className="text-green-600 font-semibold hover:underline">
                Seller Guide
              </Link>
              . For account and payout questions, our seller support team is
              available at the email above.
            </p>
          </div>
        </div>

        {/* Live chat placeholder note */}
        <div className="mt-12 bg-gradient-to-br from-gray-900 to-slate-900 rounded-3xl p-6 sm:p-10 text-center text-white">
          <MessageCircle className="h-10 w-10 text-green-400 mx-auto mb-4" />
          <h2 className="text-xl sm:text-2xl font-bold mb-2">
            Prefer to talk it through?
          </h2>
          <p className="text-sm sm:text-base text-gray-300 max-w-xl mx-auto mb-6 leading-relaxed">
            Send us an email and we will get back to you within one business
            day with a real answer from a real person.
          </p>
          <a
            href="mailto:support@africart.com"
            className="inline-block px-6 py-3 gradient-primary rounded-xl font-bold text-sm hover:opacity-90 transition-opacity"
          >
            Email Support
          </a>
        </div>
      </section>
    </PageShell>
  );
}