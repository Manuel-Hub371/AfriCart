"use client";

import { ProductCard } from "./product-card";

interface ProductGridProps {
  products?: any[];
  totalProducts?: number;
  showCount?: boolean;
}

export function ProductGrid({ products = [], totalProducts = 0, showCount = true }: ProductGridProps) {
  return (
    <div className="space-y-6">
      {showCount && (
        <div className="text-sm text-gray-600">
          Showing <span className="font-semibold text-gray-900">{products.length}</span> of{" "}
          <span className="font-semibold text-gray-900">{totalProducts || products.length}</span> products
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
