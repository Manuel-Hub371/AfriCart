import type { Metadata } from "next";
import { PageShell } from "@/components/static/page-shell";

export const metadata: Metadata = {
  title: "Terms & Conditions - AfriCart",
  description: "The terms that govern your use of the AfriCart marketplace.",
};

export default function TermsPage() {
  return (
    <PageShell>
      <section className="gradient-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <h1 className="text-3xl sm:text-5xl font-black mb-4">
            Terms & Conditions
          </h1>
          <p className="text-sm sm:text-lg text-white/90 max-w-2xl mx-auto">
            Effective date: October 2026
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-10 space-y-8 text-sm text-gray-600 leading-relaxed">
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">1. Acceptance of Terms</h2>
            <p>
              By accessing or using AfriCart, you agree to these Terms &
              Conditions and our Privacy Policy. If you do not agree, please do
              not use the Service.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">2. Your Account</h2>
            <p>
              You are responsible for keeping your login credentials secure and
              for everything that happens under your account. Notify support
              immediately if you suspect unauthorised use.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">3. Orders & Payments</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Prices are shown in the marketplace currency (GH₵).</li>
              <li>Placing an order confirms your agreement to purchase the listed items at the shown total.</li>
              <li>Coupons are subject to their terms (minimum spend, discount caps, single use).</li>
              <li>We may cancel an order if payment cannot be processed or if a listing is materially incorrect, and will refund as appropriate.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">4. Marketplace Role</h2>
            <p>
              AfriCart is a marketplace connecting independent sellers with
              buyers. Products are sold by the stores listed on each product
              page. Orders are fulfilled by those sellers, and AfriCart
              facilitates ordering, payment, and tracking.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">5. Returns & Refunds</h2>
            <p>
              Returns are covered by our Return Policy. Refunds are processed to
              the original payment method once approved. Digital or
              personalised items may be non-returnable.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">6. Acceptable Use</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Do not attempt to disrupt, overload, or gain unauthorised access to the Service.</li>
              <li>Do not misuse discounts, coupons, or referral systems.</li>
              <li>Do not list, sell, or advertise prohibited or illegal goods.</li>
              <li>Do not harass sellers, buyers, or staff.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">7. Intellectual Property</h2>
            <p>
              AfriCart branding, designs, and text are our property. Product
              listings, images, and descriptions belong to the sellers who
              provide them.
            </p>
          </div>

          <div id="disclaimer" className="scroll-mt-24">
            <h2 className="text-lg font-bold text-gray-900 mb-3">8. Disclaimer</h2>
            <p>
              The Service is provided &quot;as is&quot; and &quot;as available&quot; without
              warranties of any kind, to the extent permitted by law. We do not
              guarantee that the Service will be uninterrupted or error-free, or
              that listings are always accurate — but we work hard to keep them
              that way, and our support team will help resolve genuine issues.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">9. Liability</h2>
            <p>
              To the maximum extent permitted by law, AfriCart&apos;s total
              liability arising from your use of the Service is limited to the
              amount you paid for the order in question. Nothing in these terms
              limits liability that cannot be limited by law.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">10. Changes to These Terms</h2>
            <p>
              We may update these terms from time to time. Material changes will
              be communicated through the Service. Continued use after changes
              takes effect means you accept the updated terms.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">11. Contact</h2>
            <p>
              Questions about these terms? Email support@africart.com.
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}