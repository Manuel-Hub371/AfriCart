"use client";

import { useEffect, useState } from "react";
import { ProductCard } from "@/components/products/product-card";
import { apiFetch } from "@/lib/api/client";
import { SectionHeader } from "@/components/home/section-header";

export function FeaturedProducts({ initialProducts }: { initialProducts?: any[] }) {
  const [products, setProducts] = useState<any[]>(initialProducts || []);
  const [isLoading, setIsLoading] = useState(!initialProducts || initialProducts.length === 0);

  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) return;
    async function loadFeaturedProducts() {
      try {
        setIsLoading(true);
        const res = await apiFetch("/api/products?limit=8&isFeatured=true");
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
        }
      } catch (err) {
        console.error("Failed to load featured products:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadFeaturedProducts();
  }, [initialProducts]);

  return (
    <section className="ac-container py-[78px] max-[760px]:py-[53px]" id="marketplace">
      <SectionHeader
        eyebrow="The marketplace"
        title="Featured products"
        subtitle="Explore handpicked products from across AfriCart."
        action={{ label: "Browse all products →", href: "/products" }}
      />
      {isLoading ? (
        <div className="grid grid-cols-4 gap-[18px] max-[1100px]:grid-cols-3 max-[760px]:grid-cols-2 max-[760px]:gap-x-3 max-[760px]:gap-y-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-[250px] rounded-[8px] bg-africart-line" />
              <div className="h-3 w-2/3 rounded bg-africart-line mt-3" />
              <div className="h-3 w-1/3 rounded bg-africart-line mt-2" />
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-4 gap-[18px] max-[1100px]:grid-cols-3 max-[760px]:grid-cols-2 max-[760px]:gap-x-3 max-[760px]:gap-y-5">
          {products.slice(0, 8).map((product) => (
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
      ) : (
        <div className="text-center py-12 text-[12px] text-africart-muted">
          No products available yet.
        </div>
      )}
    </section>
  );
}
