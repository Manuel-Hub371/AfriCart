"use client";

import { useEffect, useState } from "react";
import { Package, Search } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

function formatAmount(value: unknown) {
  const amount = Number(value);
  return Number.isFinite(amount) ? `GH₵${amount.toFixed(2)}` : "—";
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        const res = await apiFetch("/api/admin/products?limit=50");
        if (res.ok) {
          const data = await res.json();
          setProducts(Array.isArray(data?.items) ? data.items : []);
        }
      } catch (err) {
        console.error("Failed to fetch products:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  const filteredProducts = products.filter((product) =>
    searchQuery
      ? product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.sku?.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
            <Package className="w-6 h-6 text-primary-700" /> Product Catalog
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Marketplace product listings and inventory
          </p>
        </div>
        <div className="text-sm font-medium text-neutral-600">
          {products.length} {products.length === 1 ? "Product" : "Products"}
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg p-4 flex items-center gap-3">
        <Search className="w-5 h-5 text-neutral-400" />
        <input
          type="search"
          placeholder="Search products by name or SKU..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 outline-none text-sm"
        />
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-4 border-neutral-200 border-t-primary-700 rounded-full animate-spin" />
            <p className="text-sm font-medium text-neutral-600">Loading products...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-700 font-semibold text-xs uppercase">
                  <th className="py-3 px-6">Product</th>
                  <th className="py-3 px-6">SKU</th>
                  <th className="py-3 px-6">Store</th>
                  <th className="py-3 px-6">Category</th>
                  <th className="py-3 px-6">Price</th>
                  <th className="py-3 px-6">Stock</th>
                  <th className="py-3 px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-neutral-100 flex items-center justify-center shrink-0">
                          <Package className="w-5 h-5 text-neutral-400" />
                        </div>
                        <div className="font-medium text-neutral-900">{p.name}</div>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-mono text-neutral-600">{p.sku || "—"}</td>
                    <td className="py-4 px-6 font-medium text-primary-700">{p.storeName || "—"}</td>
                    <td className="py-4 px-6 text-neutral-600">{p.category || "—"}</td>
                    <td className="py-4 px-6 font-mono font-semibold text-neutral-900">
                      {formatAmount(p.price)}
                    </td>
                    <td className="py-4 px-6 text-neutral-700">{p.stock ?? "—"}</td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        p.status === "ACTIVE" || p.status === "PUBLISHED"
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}>
                        {p.status || "UNKNOWN"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-neutral-500 text-sm">
            {searchQuery ? "No products match your search" : "No products found"}
          </div>
        )}
      </div>
    </div>
  );
}
