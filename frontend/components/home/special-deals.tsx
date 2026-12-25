"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/products/product-card";
import { SectionHeader } from "@/components/home/section-header";
import { apiFetch } from "@/lib/api/client";

export function SpecialDeals() {
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    async function loadDeals() {
      try {
        const res = await apiFetch("/api/deals?limit=4&sortBy=discount_desc");
        if (res.ok) {
          const data = await res.json();
          setProducts(Array.isArray(data?.products) ? data.products : []);
        }
      } catch (err) {
        console.error("Failed to load deals:", err);
      }
    }
    loadDeals();
  }, []);

  return (
    <>
      <section className="bg-africart-green text-white overflow-hidden" id="deals">
        <div className="ac-container min-h-[295px] flex items-center justify-between max-[760px]:min-h-[250px]">
          <div>
            <span className="ac-eyebrow !text-[#e4c69d] before:!bg-[#e4c69d]">Good finds, great value</span>
            <h2 className="font-heading font-extrabold text-[41px] leading-[1.1] tracking-[-1.5px] my-[10px] max-[760px]:text-[32px]">
              Deals worth<br />looking into.
            </h2>
            <p className="text-[11px] text-white/70 mb-[20px] max-w-[340px] max-[760px]:max-w-[185px] max-[760px]:text-[9px]">
              Discover selected offers and special finds from marketplace sellers.
            </p>
            <Link href="/deals" className="ac-btn ac-btn-light">
              Explore deals &amp; offers ↗
            </Link>
          </div>
          <div className="relative w-[45%] h-[295px] grid place-items-center max-[760px]:w-[39%] max-[760px]:h-[245px] max-[380px]:w-[36%]">
            <div className="w-[200px] h-[200px] grid place-content-center text-center border border-white/45 rounded-full font-heading font-bold text-[25px] leading-[1.05] tracking-[3px] -rotate-[10deg] max-[760px]:w-[120px] max-[760px]:h-[120px] max-[760px]:text-[15px] max-[380px]:w-[105px] max-[380px]:h-[105px] max-[380px]:text-[13px]">
              AFRI<br /><b className="text-[#e4c69d]">FINDS</b>
            </div>
            <span className="absolute right-[12%] top-[40px] p-[14px] rounded-full bg-[#e4c69d] text-africart-green font-heading font-bold text-[9px] leading-[1.4] text-center rotate-[9deg] max-[760px]:right-[-4px] max-[760px]:top-[32px] max-[760px]:p-[10px] max-[760px]:text-[7px]">
              A little<br />something<br />special.
            </span>
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="ac-container py-[78px] max-[760px]:py-[53px]" id="featured-deals">
          <SectionHeader
            eyebrow="Live offers"
            title="Deals & offers"
            subtitle="Discounted products from active vendor campaigns."
            action={{ label: "See all deals →", href: "/deals" }}
          />
          <div className="grid grid-cols-4 gap-[18px] max-[1100px]:grid-cols-3 max-[760px]:grid-cols-2 max-[760px]:gap-x-3 max-[760px]:gap-y-5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                brand={product.brand}
                storeName={product.store?.name || "AfriCart Seller"}
                verified={true}
                rating={product.rating || 0}
                reviews={product.numReviews || 0}
                price={product.price}
                originalPrice={product.originalPrice}
                isDiscounted={product.isDiscounted}
                discountPercent={product.discountPercent}
                amountSaved={product.amountSaved}
                campaignBadge={product.campaignBadge}
                campaignColor={product.campaignColor}
                campaignName={product.campaignName}
                image={product.images}
                inStock={product.stock > 0}
                imagesCount={Array.isArray(product.images) ? product.images.length : 1}
                isBestSeller={product.isBestSeller}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
