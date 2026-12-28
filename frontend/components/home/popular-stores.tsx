"use client";

import { useEffect, useState } from "react";
import { StoreCard } from "@/components/stores/store-card";
import { SectionHeader } from "@/components/home/section-header";
import { apiFetch } from "@/lib/api/client";

export function PopularStores({ initialStores }: { initialStores?: any[] }) {
  const [stores, setStores] = useState<any[]>(initialStores || []);
  const [isLoading, setIsLoading] = useState(!initialStores || initialStores.length === 0);

  useEffect(() => {
    if (initialStores && initialStores.length > 0) return;
    async function loadStores() {
      try {
        setIsLoading(true);
        const res = await apiFetch("/api/stores");
        if (res.ok) {
          const data = await res.json();
          setStores(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Failed to load stores:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadStores();
  }, [initialStores]);

  return (
    <section className="ac-container py-[78px] max-[760px]:py-[53px]" id="nearby-stores">
      <SectionHeader
        eyebrow="Discover sellers around you"
        title="Stores near you"
        subtitle="Explore nearby businesses and local marketplace sellers."
        right={<span className="ac-more max-[760px]:text-[8px]">⌖ &nbsp;Ghana</span>}
      />
      {isLoading ? (
        <div className="grid grid-cols-3 gap-[17px] max-[760px]:grid-cols-1 max-[760px]:gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-[310px] rounded-[9px] bg-africart-line animate-pulse" />
          ))}
        </div>
      ) : stores.length > 0 ? (
        <div className="grid grid-cols-3 gap-[17px] max-[760px]:grid-cols-1 max-[760px]:gap-3">
          {stores.slice(0, 3).map((store) => (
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
    </section>
  );
}
