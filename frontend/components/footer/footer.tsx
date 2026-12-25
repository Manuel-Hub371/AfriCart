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
      <div className="ac-container grid grid-cols-[1.5fr_repeat(4,1fr)] gap-[32px] py-[55px] pb-[45px] max-[1100px]:grid-cols-[1.3fr_repeat(2,1fr)] max-[1100px]:row-gap-[28px] max-[760px]:grid-cols-2 max-[760px]:gap-x-[15px] max-[760px]:gap-y-[23px] max-[760px]:py-[38px] max-[760px]:pb-[30px]">
        <div className="max-[760px]:col-span-2">
          <Link href="/" className="flex items-center gap-[9px] font-heading font-extrabold text-[22px] tracking-[-1px] text-white">
            <span className="w-[35px] h-[35px] grid place-items-center rounded-[11px_11px_11px_3px] -rotate-[4deg] bg-[#e8e8e1] text-africart-green text-[19px]">
              A
            </span>
            <span>africart<em className="not-italic text-africart-terra">.</em></span>
          </Link>
          <p className="max-w-[235px] text-white/60 text-[9px] leading-[1.8] my-[15px]">
            A marketplace for discovering products, independent sellers and brands worth knowing.
          </p>
          <div className="flex gap-2">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="w-[27px] h-[27px] grid place-items-center border border-white/30 rounded-full text-[8px] font-bold hover:border-white hover:text-white transition-colors"
              >
                {s.short}
              </a>
            ))}
          </div>
        </div>

        {linkGroups.map((group) => (
          <div key={group.title}>
            <h3 className="font-heading font-bold text-[10px] text-white mt-[5px] mb-[14px] max-[760px]:text-[10px] max-[760px]:mb-[9px]">
              {group.title}
            </h3>
            {group.links.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="block w-fit text-white/60 text-[8px] my-[8px] hover:text-white transition-colors max-[760px]:text-[8px] max-[760px]:my-[7px]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="ac-container min-h-[48px] flex items-center justify-between border-t border-white/15 text-white/50 text-[8px] max-[760px]:min-h-[53px] max-[760px]:flex-col max-[760px]:items-start max-[760px]:justify-center max-[760px]:gap-[4px]">
        <span>© 2026 AfriCart. All rights reserved.</span>
        <span>Made for discovery. Built for commerce.</span>
      </div>
    </footer>
  );
}
