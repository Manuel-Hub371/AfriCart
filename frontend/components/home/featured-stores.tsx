"use client";

import { SectionHeader } from "@/components/home/section-header";
import { StoreCarousel } from "@/components/home/store-carousel";

export function FeaturedStores({ stores = [] }: { stores?: any[] }) {
  const list = stores.length > 3 ? stores.slice(3, 8) : stores.slice(0, 5);

  return (
    <section className="bg-africart-soft py-[78px] max-[760px]:py-[53px]" id="shops">
      <div className="ac-container ac-home-store-section">
        <SectionHeader
          eyebrow="Good businesses deserve to be found"
          title="Featured stores"
          subtitle="Meet some of the shops and brands on AfriCart."
          action={{ label: "Browse all shops →", href: "/stores" }}
        />
        {list.length > 0 ? (
          <StoreCarousel stores={list} />
        ) : (
          <div className="text-center py-8 text-[12px] text-africart-muted">No stores found.</div>
        )}
      </div>
    </section>
  );
}
