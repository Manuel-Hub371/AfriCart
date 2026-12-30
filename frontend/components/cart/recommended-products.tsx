"use client";

import { useEffect, useState } from "react";
import { ProductCard } from "@/components/products/product-card";
import { apiFetch } from "@/lib/api/client";

export function RecommendedProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadRecommended() {
      try {
        setIsLoading(true);
        const res = await apiFetch("/api/products?limit=4");
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
        }
      } catch (err) {
        console.error("Failed to load recommended products:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadRecommended();
  }, []);

  return (
    <div className="space-y-6 pt-8 border-t">
      <h2 className="text-2xl font-extrabold text-gray-900">
        You May Also Like
      </h2>
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl border p-2.5 space-y-2 animate-pulse">
              <div className="h-32 bg-gray-200 rounded-lg"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
