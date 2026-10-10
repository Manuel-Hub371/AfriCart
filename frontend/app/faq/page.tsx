import type { Metadata } from "next";
import { PageShell } from "@/components/static/page-shell";
import FaqAccordion from "./faq-accordion";

export const metadata: Metadata = {
  title: "FAQs - AfriCart",
  description: "Frequently asked questions about ordering, shipping, returns, payments, and selling on AfriCart.",
};

const faqs = [
  {
    question: "How do I place an order?",
    answer:
      "Browse products, add items to your cart, then go to checkout. Choose a shipping address and a payment method, review your order totals (including any coupon discount), and confirm. You'll be given an order number you can track on your Orders page.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We support mobile money and major debit/credit cards. At checkout you'll see the available options for your selected address. Payment is taken when you place the order.",
  },
  {
    question: "How much does shipping cost?",
    answer:
      "Shipping is calculated at checkout based on your location and the items in your cart, and it's shown clearly before you confirm. See the Shipping section of the Help Center for details.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Delivery times depend on the seller's location and yours. Each order can contain items from several stores, so different parts of your order may arrive at different times. You can follow progress live on your Orders page.",
  },
  {
    question: "Can I use a coupon with my order?",
    answer:
      "Yes. In checkout, enter your coupon code in the coupon box. If it's valid for your cart, the discount is applied to your order total and can be entered. One coupon applies per order.",
  },
  {
    question: "What is your return policy?",
    answer:
      "If an item arrives damaged, is not what you ordered, or fails to match its listing, you can request a return. See the full Return Policy page for the steps and timeframes.",
  },
  {
    question: "Do you sell internationally?",
    answer:
      "AfriCart focuses on delivering across Africa. At checkout you'll see whether your address qualifies for delivery before you pay.",
  },
  {
    question: "How do I become a seller on AfriCart?",
    answer:
      "Apply from the Seller Registration page. Applications are reviewed for identity and product eligibility. You'll be notified by email when your store is approved, after which you can list products from your Seller Dashboard.",
  },
  {
    question: "How do I contact support?",
    answer:
      "Visit the Contact page — you can email support@africart.com and get a response within one business day. For order-specific questions, reach out from the order's detail page.",
  },
];

export default function FaqPage() {
  return (
    <PageShell>
      {/* Hero */}
      <section className="gradient-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <h1 className="text-3xl sm:text-5xl font-black mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-lg text-white/90 max-w-2xl mx-auto leading-relaxed">
            Quick answers to the questions we hear most often.
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <FaqAccordion items={faqs} />
      </section>
    </PageShell>
  );
}