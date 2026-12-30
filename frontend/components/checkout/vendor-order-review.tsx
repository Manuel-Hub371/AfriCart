"use client";

import Link from "next/link";
import { MISSING_IMAGE_PLACEHOLDER } from "@/lib/image-utils";

interface Product {
  id: string;
  name: string;
  image: string;
  variant: string;
  quantity: number;
  price: number;
  originalPrice?: number;
}

interface VendorOrderReviewProps {
  vendor: {
    vendorId: string;
    vendorName: string;
    products: Product[];
  };
  index: number;
}

function formatCurrency(amount: number): string {
  const value = Number.isFinite(amount) ? amount : 0;
  return `GH₵${value.toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function VendorOrderReview({
  vendor,
  index,
}: VendorOrderReviewProps) {
  const vendorTotal = vendor.products.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      {/* Vendor Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-emerald-600 rounded-lg flex items-center justify-center text-white text-xl font-bold">
            {vendor.vendorName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {vendor.vendorName}
            </h3>
            {vendor.vendorId && (
              <Link
                href={`/stores/${vendor.vendorId}`}
                className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
              >
                Visit Store
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-700 text-sm">
          Delivery {index + 1} - {vendor.products.length} item
          {vendor.products.length > 1 ? "s" : ""}
        </h4>
        {vendor.products.map((product) => {
          const imageSrc = product.image || MISSING_IMAGE_PLACEHOLDER;
          return (
            <div key={product.id} className="flex gap-4">
              {/* Product Image */}
              <div className="w-20 h-20 rounded-lg flex-shrink-0 overflow-hidden bg-gray-100">
                <img
                  src={imageSrc}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    if (e.currentTarget.src !== MISSING_IMAGE_PLACEHOLDER) {
                      e.currentTarget.src = MISSING_IMAGE_PLACEHOLDER;
                    }
                  }}
                />
              </div>

              {/* Product Info */}
              <div className="flex-1 min-w-0">
                <h5 className="font-medium text-gray-900 truncate">
                  {product.name}
                </h5>
                {product.variant && <p className="text-sm text-gray-500 mt-1">{product.variant}</p>}
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-sm text-gray-600">
                    Qty: {product.quantity}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(product.price)}
                    </span>
                    {typeof product.originalPrice === "number" && product.originalPrice > product.price && (
                      <span className="text-sm text-gray-400 line-through">
                        {formatCurrency(product.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Item Total */}
              <div className="text-right">
                <span className="font-semibold text-gray-900">
                  {formatCurrency(product.price * product.quantity)}
                </span>
              </div>
            </div>
          );
        })}

        {/* Vendor Total */}
        <div className="pt-4 border-t flex items-center justify-between">
          <span className="font-medium text-gray-700">Vendor Subtotal</span>
          <span className="font-semibold text-gray-900">{formatCurrency(vendorTotal)}</span>
        </div>
      </div>
    </div>
  );
}
