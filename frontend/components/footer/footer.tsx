import Link from "next/link";
import { Facebook, Twitter, Instagram, Linkedin, Youtube, Mail, MapPin, Phone } from "lucide-react";
import { NewsletterForm } from "@/components/home/newsletter-form";

const socialLinks = [
  { icon: Facebook, href: "https://facebook.com/africart", label: "Facebook" },
  { icon: Twitter, href: "https://x.com/africart", label: "Twitter / X" },
  { icon: Instagram, href: "https://instagram.com/africart", label: "Instagram" },
  { icon: Linkedin, href: "https://linkedin.com/company/africart", label: "LinkedIn" },
  { icon: Youtube, href: "https://youtube.com/@africart", label: "YouTube" },
];

const linkGroups: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Marketplace",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Careers", href: "/about#careers" },
      { label: "FAQs", href: "/faq" },
    ],
  },
  {
    title: "Customer",
    links: [
      { label: "Help Center", href: "/help" },
      { label: "Shipping Info", href: "/help#shipping" },
      { label: "Returns", href: "/return-policy" },
      { label: "Track Order", href: "/profile/orders" },
    ],
  },
  {
    title: "Seller",
    links: [
      { label: "Become a Seller", href: "/auth/vendor-registration" },
      { label: "Seller Guide", href: "/help#selling" },
      { label: "Seller Dashboard", href: "/vendor" },
      { label: "Seller Support", href: "/help#support" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Cookie Policy", href: "/privacy#cookies" },
      { label: "Disclaimer", href: "/terms#disclaimer" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-gray-300">
      {/* Newsletter Section */}
      <div className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-8">
            <div className="text-center md:text-left space-y-1">
              <h3 className="text-lg sm:text-2xl font-black text-white">
                Subscribe to Our Newsletter
              </h3>
              <p className="text-xs sm:text-base text-gray-400">
                Get the latest updates on new products and exclusive deals!
              </p>
            </div>
            <div className="w-full md:w-auto">
              <NewsletterForm variant="dark" source="footer" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-6 gap-6 sm:gap-8 mb-8 sm:mb-12">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-2 mb-2 lg:mb-0">
            <Link href="/" className="flex items-center gap-2 mb-3 sm:mb-6 group">
              <div className="w-8 h-8 sm:w-11 sm:h-11 gradient-primary rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-base sm:text-xl">A</span>
              </div>
              <span className="text-lg sm:text-2xl font-bold text-white">AfriCart</span>
            </Link>
            <p className="text-xs sm:text-sm text-gray-400 mb-4 sm:mb-6 leading-relaxed max-w-sm">
              Your trusted multi-vendor marketplace for quality products from
              verified sellers across Africa.
            </p>

            {/* Contact Info */}
            <div className="space-y-2 mb-4 sm:mb-6">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-400">
                <MapPin className="h-3.5 w-3.5 text-green-400 flex-shrink-0" />
                <span>123 Market Street, Lagos, Nigeria</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-400">
                <Phone className="h-3.5 w-3.5 text-green-400 flex-shrink-0" />
                <span>+234 800 123 4567</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-400">
                <Mail className="h-3.5 w-3.5 text-green-400 flex-shrink-0" />
                <a href="mailto:support@africart.com" className="hover:text-green-400 transition-colors">
                  support@africart.com
                </a>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex gap-2 sm:gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-800 hover:bg-gradient-to-br hover:from-green-600 hover:to-emerald-600 rounded-lg sm:rounded-xl flex items-center justify-center transition-all duration-300 group"
                  >
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-400 group-hover:text-white transition-colors" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Link Columns */}
          {linkGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-white font-bold mb-3 sm:mb-5 text-xs sm:text-sm uppercase tracking-wider">
                {group.title}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-gray-400">
                {group.links.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:text-green-400 transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-gray-800">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-xs text-gray-400 text-center sm:text-left">
              © {new Date().getFullYear()} AfriCart. All rights reserved.
            </p>
            <div className="flex gap-4 text-xs text-gray-400">
              <Link href="/about#accessibility" className="hover:text-green-400 transition-colors">
                Accessibility
              </Link>
              <Link href="/help#security" className="hover:text-green-400 transition-colors">
                Security
              </Link>
              <Link href="/help" className="hover:text-green-400 transition-colors">
                Sitemap
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}