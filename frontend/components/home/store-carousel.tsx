"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { StoreCard } from "@/components/stores/store-card";

interface StoreCarouselProps {
  stores?: any[];
}

export function StoreCarousel({ stores = [] }: StoreCarouselProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateScrollState = () => {
      const maxScrollLeft = viewport.scrollWidth - viewport.clientWidth;
      setCanScrollBack(viewport.scrollLeft > 1);
      setCanScrollForward(maxScrollLeft - viewport.scrollLeft > 1);
    };

    updateScrollState();
    viewport.addEventListener("scroll", updateScrollState, { passive: true });
    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(viewport);

    return () => {
      viewport.removeEventListener("scroll", updateScrollState);
      resizeObserver.disconnect();
    };
  }, [stores.length]);

  const scrollByPage = (direction: 1 | -1) => {
    viewportRef.current?.scrollBy({
      left: direction * (viewportRef.current.clientWidth - 1),
      behavior: "smooth",
    });
  };

  return (
    <div className="relative">
      {stores.length > 0 && (canScrollBack || canScrollForward) && (
        <div className="flex justify-end gap-2 mb-3 max-[760px]:hidden">
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            disabled={!canScrollBack}
            aria-label="Previous stores"
            className="grid h-9 w-9 place-items-center rounded-full border border-africart-line bg-white text-africart-green transition-colors hover:bg-africart-soft disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            disabled={!canScrollForward}
            aria-label="Next stores"
            className="grid h-9 w-9 place-items-center rounded-full border border-africart-line bg-white text-africart-green transition-colors hover:bg-africart-soft disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div ref={viewportRef} className="ac-store-carousel ac-home-store-carousel" aria-label="Stores">
        <div className="ac-store-carousel-track">
          {stores.map((store) => (
            <div className="ac-store-carousel-card" key={store.id}>
              <StoreCard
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
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
