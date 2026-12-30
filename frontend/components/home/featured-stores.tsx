"use client";

import { useCallback, useEffect, useState } from "react";
import { SectionHeader } from "@/components/home/section-header";
import { StoreCarousel } from "@/components/home/store-carousel";
import { apiFetch } from "@/lib/api/client";

export function FeaturedStores({ stores: initialStores = [] }: { stores?: any[] }) {
  const [stores, setStores] = useState<any[]>(initialStores);
  const [isLoading, setIsLoading] = useState(initialStores.length === 0);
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
    if (initialStores.length > 0) return;
    loadStores();
  }, [initialStores.length, loadStores]);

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
        {isLoading ? (
          <div className="ac-home-store-carousel overflow-hidden" aria-hidden="true">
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
        ) : list.length > 0 ? (
          <StoreCarousel stores={list} />
        ) : (
          <div className="text-center py-8 text-[12px] text-africart-muted">No stores found.</div>
        )}
      </div>
    </section>
  );
}
