import Link from "next/link";

const linkGroups: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Marketplace",
    links: [
      { label: "Browse products", href: "/products" },
      { label: "Categories", href: "/#categories" },
      { label: "Best arrivals", href: "/#best-arrivals" },
      { label: "Deals & offers", href: "/deals" },
    ],
  },
  {
    title: "Discover shops",
    links: [
      { label: "Browse shops", href: "/stores" },
      { label: "Stores near you", href: "/#nearby-stores" },
      { label: "Featured stores", href: "/#shops" },
      { label: "Become a vendor", href: "/auth/vendor-registration" },
    ],
  },
  {
    title: "Customer care",
    links: [
      { label: "Help centre", href: "/help" },
      { label: "Contact us", href: "/contact" },
      { label: "FAQs", href: "/faq" },
      { label: "Returns & refunds", href: "/return-policy" },
    ],
  },
  {
    title: "About AfriCart",
    links: [
      { label: "Our story", href: "/about" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms & conditions", href: "/terms" },
      { label: "Seller guidelines", href: "/help#selling" },
    ],
  },
];

const socials = [
  { label: "Instagram", short: "ig", href: "https://instagram.com/africart" },
  { label: "Facebook", short: "f", href: "https://facebook.com/africart" },
  { label: "TikTok", short: "tk", href: "https://tiktok.com/@africart" },
];

export function Footer() {
  return (
    <footer className="bg-africart-ink text-white">
      <div className="ac-container grid grid-cols-[1.5fr_repeat(4,1fr)] gap-[36px] py-[58px] pb-[48px] max-[1100px]:grid-cols-[1.3fr_repeat(2,1fr)] max-[1100px]:row-gap-[32px] max-[760px]:grid-cols-2 max-[760px]:gap-x-[18px] max-[760px]:gap-y-[28px] max-[760px]:py-[42px] max-[760px]:pb-[34px]">
        <div className="max-[760px]:col-span-2">
          <Link href="/" className="flex items-center gap-[9px] font-heading font-extrabold text-[23px] tracking-[-1px] text-white">
            <span className="w-[36px] h-[36px] grid place-items-center rounded-[11px_11px_11px_3px] -rotate-[4deg] bg-africart-soft text-africart-green text-[19px]">
              A
            </span>
            <span>africart<em className="not-italic text-africart-terra">.</em></span>
          </Link>
          <p className="max-w-[260px] text-white/70 text-[12.5px] leading-[1.7] my-[18px]">
            A marketplace for discovering products, independent sellers and brands worth knowing.
          </p>
          <div className="flex gap-2.5">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="w-[32px] h-[32px] grid place-items-center border border-white/30 rounded-full text-[10px] font-bold hover:border-white hover:text-white hover:bg-white/10 transition-colors"
              >
                {s.short}
              </a>
            ))}
          </div>
        </div>

        {linkGroups.map((group) => (
          <div key={group.title}>
            <h3 className="font-heading font-bold text-[12px] uppercase tracking-[0.08em] text-white mt-[2px] mb-[16px] max-[760px]:text-[11.5px] max-[760px]:mb-[10px]">
              {group.title}
            </h3>
            {group.links.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="block w-fit text-white/70 text-[12.5px] leading-[1.5] my-[10px] hover:text-white transition-colors max-[760px]:text-[12px] max-[760px]:my-[8px]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="ac-container min-h-[52px] py-3 flex items-center justify-between border-t border-white/15 text-white/65 text-[11.5px] max-[760px]:min-h-[56px] max-[760px]:flex-col max-[760px]:items-start max-[760px]:justify-center max-[760px]:gap-[5px]">
        <span>© 2026 AfriCart. All rights reserved.</span>
        <span>Made for discovery. Built for commerce.</span>
      </div>
    </footer>
  );
}
