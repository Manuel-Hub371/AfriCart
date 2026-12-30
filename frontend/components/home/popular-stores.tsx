"use client";

import { useEffect, useState } from "react";
import { SectionHeader } from "@/components/home/section-header";
import { apiFetch } from "@/lib/api/client";
import { StoreCarousel } from "@/components/home/store-carousel";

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
    <section className="ac-container ac-home-store-section py-[78px] max-[760px]:py-[53px]" id="nearby-stores">
      <SectionHeader
        eyebrow="Discover sellers around you"
        title="Stores near you"
        subtitle="Explore nearby businesses and local marketplace sellers."
        right={<span className="ac-more max-[760px]:text-[8px]">⌖ &nbsp;Ghana</span>}
      />
      {isLoading ? (
        <div className="ac-shop-card-scope ac-home-store-carousel overflow-hidden" aria-hidden="true">
          {[1, 2, 3].map((i) => (
            <div key={i} className="ac-home-store-card shop-card animate-pulse">
              <div className="shop-cover" />
              <div className="shop-card-body">
                <div className="shop-card-title">&nbsp;</div>
                <div className="shop-description">&nbsp;</div>
                <div className="shop-information">&nbsp;</div>
              </div>
            </div>
          ))}
        </div>
      ) : stores.length > 0 ? (
        <StoreCarousel stores={stores.slice(0, 5)} />
      ) : (
        <div className="text-center py-8 text-[12px] text-africart-muted">No stores found.</div>
      )}
    </section>
  );
}
