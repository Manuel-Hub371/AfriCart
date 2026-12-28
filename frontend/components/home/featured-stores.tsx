"use client";

import { StoreCard } from "@/components/stores/store-card";
import { SectionHeader } from "@/components/home/section-header";

export function FeaturedStores({ stores = [] }: { stores?: any[] }) {
  const list = stores.length > 3 ? stores.slice(3, 6) : stores.slice(0, 3);

  return (
    <section className="bg-africart-soft py-[78px] max-[760px]:py-[53px]" id="shops">
      <div className="ac-container">
        <SectionHeader
          eyebrow="Good businesses deserve to be found"
          title="Featured stores"
          subtitle="Meet some of the shops and brands on AfriCart."
          action={{ label: "Browse all shops →", href: "/stores" }}
        />
        {list.length > 0 ? (
          <div className="grid grid-cols-3 gap-[17px] max-[760px]:grid-cols-1 max-[760px]:gap-3">
            {list.map((store) => (
              <StoreCard
                key={store.id}
                id={store.id}
                name={store.name}
                slug={store.slug}
                description={store.description}
                shortDescription={store.shortDescription || store.description}
                banner={store.banner}
                logo={store.logo}
                rating={store.rating}
                productCount={store.productCount}
                category={store.category}
                location={store.city || store.location || store.country}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-[12px] text-africart-muted">No stores found.</div>
        )}
      </div>
    </section>
  );
}
