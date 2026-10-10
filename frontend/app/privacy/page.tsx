import type { Metadata } from "next";
import { PageShell } from "@/components/static/page-shell";
import { Cookie } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy - AfriCart",
  description: "How AfriCart collects, uses, and protects your personal information.",
};

export default function PrivacyPage() {
  return (
    <PageShell>
      <section className="gradient-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <h1 className="text-3xl sm:text-5xl font-black mb-4">Privacy Policy</h1>
          <p className="text-sm sm:text-lg text-white/90 max-w-2xl mx-auto">
            Effective date: October 2026
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-10 space-y-8 text-sm text-gray-600 leading-relaxed">
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">1. Who We Are</h2>
            <p>
              AfriCart is a multi-vendor marketplace (&quot;the Service&quot;). This
              policy explains what personal information we collect when you use
              the Service, why we collect it, and how we protect it.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">
              2. Information We Collect
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Account information</strong> — name, email address,
                phone number, and password (stored securely, never in plain
                text).
              </li>
              <li>
                <strong>Profile information</strong> — addresses, payment
                methods you save, and any details you add to your profile.
              </li>
              <li>
                <strong>Order information</strong> — what you buy, the seller,
                delivery address, and order history.
              </li>
              <li>
                <strong>Communications</strong> — messages between you and
                sellers, support requests, and newsletter preferences.
              </li>
              <li>
                <strong>Technical information</strong> — device type, browser,
                and basic usage data that helps us keep the Service secure and
                working.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">
              3. How We Use Your Information
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>To provide and improve the Service — including orders, delivery, and support.</li>
              <li>To verify sellers and keep the marketplace safe.</li>
              <li>To communicate about your orders and account.</li>
              <li>To send news and offers you&apos;ve opted into.</li>
              <li>To meet legal and security obligations.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">
              4. Sharing With Sellers
            </h2>
            <p>
              To fulfil your orders, sellers receive the information they need —
              such as your delivery address and order contents. They do not
              receive your payment card details.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">
              5. Data Security
            </h2>
            <p>
              We use encryption in transit, secure password storage, and
              access controls to protect your data. Payment processing is
              handled by trusted providers; we do not store full card numbers.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">
              6. Your Choices
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Update your info</strong> — profile and address changes
                are available in your account settings.
              </li>
              <li>
                <strong>Unsubscribe</strong> — every marketing email includes an
                unsubscribe option.
              </li>
              <li>
                <strong>Delete your account</strong> — you may request account
                closure through our contact page.
              </li>
            </ul>
          </div>

          <div id="cookies" className="scroll-mt-24">
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Cookie className="h-5 w-5 text-green-600" />
              7. Cookies
            </h2>
            <p>
              We use essential cookies and local storage to keep you signed in
              and remember your cart. We may use analytics cookies to
              understand how the Service is used and to improve it. You can
              clear cookies through your browser at any time; essential
              features such as sign-in may require them.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">
              8. Contact
            </h2>
            <p>
              Questions about this policy? Email support@africart.com or use the{" "}
              <a href="/contact" className="text-green-600 font-semibold hover:underline">
                contact page
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}