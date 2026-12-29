"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, Store, Tag, ShoppingCart } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  if (pathname?.startsWith("/vendor")) {
    return null;
  }

  const navItems = [
    { label: "Home", href: "/", icon: Home },
    { label: "Products", href: "/products", icon: ShoppingBag },
    { label: "Shops", href: "/stores", icon: Store },
    { label: "Deals", href: "/deals", icon: Tag },
    { label: "Cart", href: "/cart", icon: ShoppingCart },
  ];

  return (
    <nav
      aria-label="Mobile shortcuts"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 min-h-[62px] grid grid-cols-5 px-1 pt-[5px] pb-[max(5px,env(safe-area-inset-bottom))] bg-white/95 border-t border-africart-line shadow-[0_-5px_18px_#2029230e]"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
        return (
          <Link
            key={item.label}
            href={item.href}
            className={`ac-nav-text flex flex-col items-center justify-center gap-[2px] font-semibold ${
              isActive ? "text-africart-green" : "text-[#7a847c]"
            }`}
          >
            <Icon className="h-[20px] w-[20px]" strokeWidth={isActive ? 2.1 : 1.8} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
