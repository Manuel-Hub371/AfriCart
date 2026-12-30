"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";
import { SectionHeader } from "@/components/home/section-header";
import { getCategoryFallbackImage } from "@/lib/image-utils";

export function FeaturedCategories({ initialCategories }: { initialCategories?: any[] }) {
  const [categories, setCategories] = useState<any[]>(initialCategories || []);
  const [isLoading, setIsLoading] = useState(!initialCategories || initialCategories.length === 0);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/api/categories");
      if (!res.ok) throw new Error("Unable to load categories right now.");
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error("Failed to load categories:", err);
      setCategories([]);
      setError(err?.message || "Unable to load categories right now.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCategories && initialCategories.length > 0) return;
    loadCategories();
  }, [initialCategories, loadCategories]);

  return (
    <section className="ac-container py-[78px] max-[760px]:py-[53px]" id="categories">
      <SectionHeader
        eyebrow="Shop what you love"
        title="Browse by category"
        subtitle="Find the right place to start exploring."
        action={{ label: "View all categories →", href: "/products" }}
      />
      {isLoading ? (
        <div className="flex flex-nowrap gap-[15px] overflow-x-scroll w-full max-[1100px]:gap-[12px] max-[760px]:gap-[10px]">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="animate-pulse shrink-0 w-[180px] max-[1100px]:w-[165px] max-[760px]:w-[142px]">
              <div className="h-[165px] rounded-[8px] bg-africart-line max-[1100px]:h-[155px] max-[760px]:h-[125px]" />
              <div className="h-3 w-2/3 rounded bg-africart-line mt-3" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-8 text-[12px] text-africart-muted">
          <p>{error}</p>
          <button type="button" className="mt-2 underline" onClick={() => loadCategories()}>Try again</button>
        </div>
      ) : categories.length > 0 ? (
        <div className="flex flex-nowrap gap-[15px] overflow-x-scroll w-full max-[1100px]:gap-[12px] max-[760px]:gap-[10px]">
          {categories.slice(0, 12).map((category) => {
            const slug = category.slug || String(category.name || "").toLowerCase().replace(/\s+/g, "-");
            const image = category.image || getCategoryFallbackImage(category.name, category.name);
            return (
              <Link
                key={category.id}
                href={`/products?category=${encodeURIComponent(slug)}`}
                className="group block shrink-0 w-[180px] max-[1100px]:w-[165px] max-[760px]:w-[142px]"
              >
                <img
                  src={image}
                  alt={category.name}
                  loading="lazy"
                  onError={(e) => {
                    const fallback = getCategoryFallbackImage(category.name, category.name);
                    if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                  }}
                  className="h-[165px] w-full object-cover rounded-[8px] bg-[#e6e7e1] transition-transform duration-300 group-hover:scale-[1.04] max-[1100px]:h-[155px] max-[760px]:h-[125px]"
                />
                <b className="block truncate font-heading font-bold text-[11px] text-africart-ink mt-[9px] max-[760px]:text-[10px]">
                  {category.name}
                </b>
                <small className="block text-[8px] text-africart-muted">Explore →</small>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8 text-[12px] text-africart-muted">No categories found.</div>
      )}
    </section>
  );
}
