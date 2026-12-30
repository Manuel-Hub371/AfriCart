"use client";

import { Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  category: string | null;
  units: number;
  revenue: number;
}

interface TopProductsTableProps {
  products?: Product[];
}

export function TopProductsTable({ products = [] }: TopProductsTableProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">Top Store Products</h3>
          <p className="text-xs text-gray-500 font-medium">Best-selling products by units sold and revenue from completed orders</p>
        </div>
        <Link
          href="/vendor/products"
          className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
        >
          View All Products →
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="p-8 text-center bg-gray-50 rounded-xl border border-dashed text-gray-500 text-sm">
          No product sales yet. Top products will appear once your store has completed orders.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                <th className="text-xs font-bold text-gray-600 uppercase py-3 px-4">
                  Product
                </th>
                <th className="text-left text-xs font-bold text-gray-600 uppercase py-3 px-4">
                  Category
                </th>
                <th className="text-right text-xs font-bold text-gray-600 uppercase py-3 px-4">
                  Units Sold
                </th>
                <th className="text-right text-xs font-bold text-gray-600 uppercase py-3 px-4">
                  Revenue
                </th>
              </tr>
            </thead>
            <tbody>
              {products.slice(0, 5).map((product, index) => (
                <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 relative rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center border">
                        <Package className="h-5 w-5 text-gray-400" />
                      </div>
                      <div>
                        <Link href={`/vendor/products/${product.id}`} className="font-bold text-gray-900 text-sm hover:text-emerald-600">
                          {product.name}
                        </Link>
                        {index === 0 && (
                          <Badge className="ml-2 bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            Top Product
                          </Badge>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-left text-sm text-gray-700">
                    {product.category || "—"}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-gray-900 text-sm">
                    {product.units} units
                  </td>
                  <td className="py-3.5 px-4 text-right font-extrabold text-gray-900 text-sm">
                    GH₵{Number(product.revenue || 0).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
