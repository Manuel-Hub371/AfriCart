"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";
import { SectionHeader } from "@/components/home/section-header";

const editorialImages: Record<string, string> = {
  fashion: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=650&q=80",
  apparel: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=650&q=80",
  home: "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=650&q=80",
  living: "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=650&q=80",
  electronic: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=650&q=80",
  tech: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=650&q=80",
  beauty: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=650&q=80",
  sport: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=650&q=80",
  accessor: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=650&q=80",
};

const defaultImage = "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=650&q=80";

function categoryImage(category: any): string {
  if (category.image) return category.image;
  const key = `${category.slug || ""} ${category.name || ""}`.toLowerCase();
  for (const [match, url] of Object.entries(editorialImages)) {
    if (key.includes(match)) return url;
  }
  return defaultImage;
}

export function FeaturedCategories({ initialCategories }: { initialCategories?: any[] }) {
  const [categories, setCategories] = useState<any[]>(initialCategories || []);
  const [isLoading, setIsLoading] = useState(!initialCategories || initialCategories.length === 0);

  useEffect(() => {
    if (initialCategories && initialCategories.length > 0) return;
    async function loadCategories() {
      try {
        setIsLoading(true);
        const res = await apiFetch("/api/categories");
        if (res.ok) {
          const data = await res.json();
          setCategories(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadCategories();
  }, [initialCategories]);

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
      ) : categories.length > 0 ? (
        <div className="flex flex-nowrap gap-[15px] overflow-x-scroll w-full max-[1100px]:gap-[12px] max-[760px]:gap-[10px]">
          {categories.slice(0, 12).map((category) => {
            const slug = category.slug || String(category.name || "").toLowerCase().replace(/\s+/g, "-");
            return (
              <Link
                key={category.id}
                href={`/products?category=${encodeURIComponent(slug)}`}
                className="group block shrink-0 w-[180px] max-[1100px]:w-[165px] max-[760px]:w-[142px]"
              >
                <img
                  src={categoryImage(category)}
                  alt={category.name}
                  loading="lazy"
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
