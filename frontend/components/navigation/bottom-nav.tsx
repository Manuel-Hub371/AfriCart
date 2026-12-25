"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth/context";

export function BottomNav() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();

  if (pathname?.startsWith("/vendor")) {
    return null;
  }

  const navItems = [
    { label: "Home", href: "/", symbol: "⌂" },
    { label: "Products", href: "/products", symbol: "▦" },
    { label: "Shops", href: "/stores", symbol: "⌂" },
    { label: "Wishlist", href: isAuthenticated ? "/profile/wishlist" : "/auth/login", symbol: "♡" },
    { label: "Cart", href: "/cart", symbol: "▢" },
  ];

  return (
    <nav
      aria-label="Mobile shortcuts"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 min-h-[62px] grid grid-cols-5 px-1 pt-[5px] pb-[max(5px,env(safe-area-inset-bottom))] bg-white/95 border-t border-africart-line shadow-[0_-5px_18px_#2029230e]"
    >
      {navItems.map((item) => {
        const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
        return (
          <Link
            key={item.label}
            href={item.href}
            className={`flex flex-col items-center justify-center gap-[1px] text-[7px] font-semibold ${
              isActive ? "text-africart-green" : "text-[#7a847c]"
            }`}
          >
            <b className="text-[19px] leading-[1.2] font-normal">{item.symbol}</b>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
