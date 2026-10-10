import type { Metadata } from "next";
import { PageShell } from "@/components/static/page-shell";
import { Target, HeartHandshake, ShieldCheck, Users, Sparkles, Accessibility } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us - AfriCart",
  description: "Learn about AfriCart, our mission, values, and how we connect buyers with verified sellers across Africa.",
};

const values = [
  {
    icon: Users,
    title: "Community First",
    description:
      "We put buyers and sellers first in every decision. A thriving marketplace means trusted sellers reach more customers and buyers shop with confidence.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Safety",
    description:
      "Every seller goes through a verification process before they can open a store, and every order is tracked end-to-end so you always know where things stand.",
  },
  {
    icon: HeartHandshake,
    title: "Fair For Everyone",
    description:
      "Transparent commission, clear delivery expectations, and honest product listings. No hidden fees, no surprises.",
  },
  {
    icon: Sparkles,
    title: "Quality You Can Count On",
    description:
      "We curate products and sellers so you get dependable quality and real value on everything you buy.",
  },
];

export default function AboutPage() {
  return (
    <PageShell>
      {/* Hero */}
      <section className="gradient-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <h1 className="text-3xl sm:text-5xl font-black mb-4">
            About AfriCart
          </h1>
          <p className="text-sm sm:text-lg text-white/90 max-w-2xl mx-auto leading-relaxed">
            AfriCart is a multi-vendor marketplace that makes it easy for buyers
            to discover quality products and for entrepreneurs to reach
            customers across Africa.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="inline-flex items-center justify-center w-14 h-14 gradient-primary rounded-2xl mb-4">
              <Target className="h-7 w-7 text-white" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
              Our Mission
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Our mission is to build the most trusted shopping destination in
              Africa — a place where anyone can buy with confidence and any
              entrepreneur can grow a business without needing their own
              online store.
            </p>
            <p className="text-gray-600 leading-relaxed">
              We do this by combining verified sellers, secure ordering,
              transparent delivery, and support that is genuinely useful.
            </p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              What we stand for
            </h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex gap-2">
                <span className="text-green-600 font-bold">✓</span>
                Verified sellers only — every store is reviewed before opening.
              </li>
              <li className="flex gap-2">
                <span className="text-green-600 font-bold">✓</span>
                Honest listings with real product details and images.
              </li>
              <li className="flex gap-2">
                <span className="text-green-600 font-bold">✓</span>
                Order tracking from checkout to delivery.
              </li>
              <li className="flex gap-2">
                <span className="text-green-600 font-bold">✓</span>
                Local sellers supporting local economies.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Values */}
      <section id="values" className="bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-10">
            Our Values
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <div
                  key={value.title}
                  className="bg-gray-50 rounded-2xl p-6 text-center"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 gradient-primary rounded-xl mb-4">
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{value.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Careers */}
      <section id="careers" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="bg-gradient-to-br from-gray-900 to-slate-900 rounded-3xl p-6 sm:p-10 text-center text-white">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">Work With Us</h2>
          <p className="text-sm sm:text-base text-gray-300 max-w-xl mx-auto mb-6 leading-relaxed">
            We are always looking for passionate people to help build the
            future of commerce in Africa.
          </p>
          <Link
            href="/contact"
            className="inline-block px-6 py-3 gradient-primary rounded-xl font-bold text-sm hover:opacity-90 transition-opacity"
          >
            Get in Touch
          </Link>
        </div>
      </section>

      {/* Accessibility */}
      <section id="accessibility" className="bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex items-start gap-4">
            <div className="inline-flex items-center justify-center w-12 h-12 gradient-primary rounded-xl flex-shrink-0">
              <Accessibility className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                Accessibility
              </h2>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-3xl">
                We aim to make AfriCart usable for everyone. This includes
                readable text sizes, clear contrast, keyboard-friendly
                navigation, and descriptive labels on interactive elements. If
                you run into anything that makes the experience hard for you,
                please tell us through our{" "}
                <Link href="/contact" className="text-green-600 font-semibold hover:underline">
                  contact page
                </Link>{" "}
                so we can fix it.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}