"use client";

import Link from "next/link";
import { SectionHeader } from "@/components/home/section-header";
import { ProductCard } from "@/components/products/product-card";
import { getCategoryFallbackImage } from "@/lib/image-utils";

export function NewArrivals({ categories = [], products = [] }: { categories?: any[]; products?: any[] }) {
  const tiles = categories.slice(0, 3).map((category: any) => {
    const slug = category.slug || String(category.name || "").toLowerCase().replace(/\s+/g, "-");
    return {
      id: category.id || slug,
      name: category.name || "Category",
      slug,
      image: category.image || getCategoryFallbackImage(category.name, category.name),
    };
  });

  return (
    <section className="bg-africart-soft py-[78px] max-[760px]:py-[53px]" id="best-arrivals">
      <div className="ac-container">
        <SectionHeader
          eyebrow="Just landed on AfriCart"
          title="Best arrivals"
          subtitle="Fresh discoveries selected from the latest additions."
          action={{ label: "View all new arrivals →", href: "/products?sort=newest" }}
        />
        {tiles.length > 0 && (
          <div className="ac-arrivals-tiles grid grid-cols-3 gap-[18px] max-[760px]:grid-cols-1 max-[760px]:gap-3">
            {tiles.map((tile) => (
              <Link
                key={tile.id}
                href={`/products?category=${encodeURIComponent(tile.slug)}`}
                className="group relative h-[280px] flex flex-col justify-end isolate overflow-hidden p-[22px] rounded-[8px] text-white max-[760px]:h-[215px]"
              >
                <img
                  src={tile.image}
                  alt={tile.name}
                  loading="lazy"
                  onError={(e) => {
                    const fallback = getCategoryFallbackImage(tile.name, tile.name);
                    if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                  }}
                  className="absolute inset-0 -z-10 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
                <span className="absolute inset-0 -z-[5] bg-gradient-to-t from-[#111b15c9] via-transparent to-transparent" />
                <span className="text-[8px] uppercase tracking-[0.13em]">Explore category</span>
                <b className="font-heading font-bold text-[18px] mt-[5px]">{tile.name}</b>
              </Link>
            ))}
          </div>
        )}
        {products.length > 0 && (
          <div className="ac-arrivals-mobile-grid grid grid-cols-2 gap-x-3 gap-y-5" aria-label="Best arrival products">
            {products.slice(0, 5).map((product: any) => (
              <ProductCard key={product.id} product={product} discoveryLabel="Best Arrival" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
