"use client";

import { useCallback, useEffect, useState } from "react";
import { SectionHeader } from "@/components/home/section-header";
import { apiFetch } from "@/lib/api/client";
import { StoreCarousel } from "@/components/home/store-carousel";

export function PopularStores({ initialStores }: { initialStores?: any[] }) {
  const [stores, setStores] = useState<any[]>(initialStores || []);
  const [isLoading, setIsLoading] = useState(!initialStores || initialStores.length === 0);
  const [error, setError] = useState<string | null>(null);

  const loadStores = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/api/stores");
      if (!res.ok) throw new Error("Unable to load stores right now.");
      const data = await res.json();
      setStores(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error("Failed to load stores:", err);
      setStores([]);
      setError(err?.message || "Unable to load stores right now.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialStores && initialStores.length > 0) return;
    loadStores();
  }, [initialStores, loadStores]);

  return (
    <section className="ac-container ac-home-store-section py-[78px] max-[760px]:py-[53px]" id="nearby-stores">
      <SectionHeader
        eyebrow="Discover sellers around you"
        title="Stores near you"
        subtitle="Explore nearby businesses and local marketplace sellers."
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
      ) : error ? (
        <div className="text-center py-8 text-[12px] text-africart-muted">
          <p>{error}</p>
          <button type="button" className="mt-2 underline" onClick={() => loadStores()}>Try again</button>
        </div>
      ) : stores.length > 0 ? (
        <StoreCarousel stores={stores.slice(0, 5)} />
      ) : (
        <div className="text-center py-8 text-[12px] text-africart-muted">No stores found.</div>
      )}
    </section>
  );
}
