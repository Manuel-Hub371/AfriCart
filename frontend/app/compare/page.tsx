"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/ui/product-image";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";
import { apiFetch } from "@/lib/api/client";
import { Layers, Trash2, X, ShoppingCart, Loader2, Star } from "lucide-react";

const COMPARE_KEY = "africart_compare";

interface CompareProduct {
  id: string;
  name: string;
  slug: string;
  brand: string | null;
  category: string | null;
  price: number;
  originalPrice: number;
  isDiscounted: boolean;
  stock: number;
  rating: number;
  numReviews: number;
  images: string[];
  store?: { id: string; name: string; slug: string; logo: string | null } | null;
}

export default function ComparePage() {
  const [products, setProducts] = useState<CompareProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const persistIds = (ids: string[]) => {
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(ids));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    let ids: string[] = [];
    try {
      const stored = JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]");
      if (Array.isArray(stored)) ids = stored.filter((x) => typeof x === "string");
    } catch {
      ids = [];
    }

    if (ids.length === 0) {
      setIsLoading(false);
      return;
    }

    async function load() {
      try {
        const results = await Promise.all(
          ids.map(async (id) => {
            const res = await apiFetch(`/api/products/${id}`);
            if (!res.ok) return null;
            return (await res.json()) as CompareProduct;
          })
        );
        const valid = results.filter((p): p is CompareProduct => Boolean(p));
        setProducts(valid);
        persistIds(valid.map((p) => p.id));
      } catch (err) {
        console.error("Failed to load comparison products:", err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const handleRemove = (id: string) => {
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== id);
      persistIds(next.map((p) => p.id));
      return next;
    });
  };

  const handleClear = () => {
    setProducts([]);
    persistIds([]);
  };

  const handleAddToCart = async (id: string) => {
    try {
      await apiFetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id, quantity: 1 }),
      });
    } catch (err) {
      console.error("Failed to add to cart:", err);
    }
  };

  const rows: { label: string; render: (p: CompareProduct) => React.ReactNode }[] = [
    {
      label: "Price",
      render: (p) => (
        <div>
          <span className="font-black text-emerald-700">GH₵{Number(p.price || 0).toFixed(2)}</span>
          {p.isDiscounted && p.originalPrice > p.price && (
            <span className="block text-xs text-gray-400 line-through">
              GH₵{Number(p.originalPrice || 0).toFixed(2)}
            </span>
          )}
        </div>
      ),
    },
    { label: "Brand", render: (p) => p.brand || "—" },
    { label: "Category", render: (p) => p.category || "—" },
    {
      label: "Rating",
      render: (p) => (
        <span className="inline-flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {Number(p.rating || 0).toFixed(1)}
          <span className="text-gray-400">({p.numReviews || 0})</span>
        </span>
      ),
    },
    {
      label: "Availability",
      render: (p) =>
        p.stock > 0 ? (
          <span className="text-emerald-700 font-bold">In stock ({p.stock})</span>
        ) : (
          <span className="text-red-600 font-bold">Out of stock</span>
        ),
    },
    { label: "Store", render: (p) => p.store?.name || "—" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-6 max-w-6xl">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 flex items-center gap-2">
            <Layers className="h-6 w-6 text-emerald-600" />
            Compare Products
          </h1>
          {products.length > 0 && (
            <Button variant="outline" onClick={handleClear} className="gap-1.5 font-bold">
              <Trash2 className="h-4 w-4" />
              Clear all
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-gray-500 gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading comparison...
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-100 p-10 text-center max-w-md mx-auto">
            <Layers className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <h2 className="font-bold text-gray-900 mb-1">No products to compare</h2>
            <p className="text-sm text-gray-500 mb-5">
              Add products using the “Compare” button on any product page.
            </p>
            <Link href="/products">
              <Button className="gradient-primary text-white font-bold">Browse products</Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-2xl border border-gray-100 shadow-sm">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className="text-left p-4 align-top w-32 bg-gray-50 border-b border-gray-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                      Product
                    </span>
                  </th>
                  {products.map((p) => (
                    <th key={p.id} className="p-4 align-top border-b border-l border-gray-100 w-56">
                      <div className="relative">
                        <button
                          onClick={() => handleRemove(p.id)}
                          aria-label={`Remove ${p.name}`}
                          className="absolute -top-1 -right-1 z-10 bg-white border border-gray-200 rounded-full p-1 text-gray-400 hover:text-red-600 shadow-sm"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <Link href={`/products/${p.slug || p.id}`} className="block">
                          <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-gray-100 mb-2">
                            <ProductImage
                              src={extractCoverImage(p.images, p.name, p.category || p.brand || "")}
                              alt={p.name}
                              fallback={getCategoryFallbackImage(p.name, p.category || p.brand || "")}
                              sizes="224px"
                            />
                          </div>
                          <span className="font-bold text-gray-900 line-clamp-2 text-left block">
                            {p.name}
                          </span>
                        </Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-b border-gray-50">
                    <td className="p-4 font-bold text-xs uppercase tracking-wider text-gray-500 bg-gray-50 align-top">
                      {row.label}
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-4 border-l border-gray-50 align-top text-gray-700">
                        {row.render(p)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td className="p-4 bg-gray-50" />
                  {products.map((p) => (
                    <td key={p.id} className="p-4 border-l border-gray-50">
                      <Button
                        onClick={() => handleAddToCart(p.id)}
                        disabled={p.stock <= 0}
                        className="w-full gradient-primary text-white font-bold gap-1.5"
                      >
                        <ShoppingCart className="h-4 w-4" />
                        Add to Cart
                      </Button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
