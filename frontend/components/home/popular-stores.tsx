"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, Package, CheckCircle, MapPin, ArrowRight } from "lucide-react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";

export function PopularStores({ initialStores }: { initialStores?: any[] }) {
  const [stores, setStores] = useState<any[]>((initialStores || []).slice(0, 5));
  const [isLoading, setIsLoading] = useState(!initialStores || initialStores.length === 0);

  useEffect(() => {
    if (initialStores && initialStores.length > 0) return;
    async function loadStores() {
      try {
        setIsLoading(true);
        const res = await apiFetch("/api/stores");
        if (res.ok) {
          const data = await res.json();
          setStores(data.slice(0, 5));
        }
      } catch (err) {
        console.error("Failed to load popular stores:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadStores();
  }, [initialStores]);

  return (
    <section className="py-8 sm:py-12 md:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-block mb-2 sm:mb-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-800 text-xs sm:text-sm font-bold">
              Shop With Vendors
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">
            Discover Stores <span className="text-gradient">Worth Knowing</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-600">
            Shop directly from trusted and verified sellers on AfriCart
          </p>
        </div>

        {isLoading ? (
          <div className="flex gap-3 sm:gap-6 overflow-x-auto no-scrollbar pb-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-36 sm:h-44 bg-gray-100 rounded-2xl animate-pulse flex-shrink-0 w-[70%] sm:w-[45%] lg:w-[calc((100%-3rem)/3)]"></div>
            ))}
          </div>
        ) : stores.length > 0 ? (
          <div className="flex gap-3 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2">
            {stores.map((store) => {
              const isLogoUrl = Boolean(
                store.logo && (store.logo.startsWith("http") || store.logo.startsWith("/") || store.logo.startsWith("data:image/"))
              );
              const isBannerUrl = Boolean(
                store.banner && (store.banner.startsWith("http") || store.banner.startsWith("/") || store.banner.startsWith("data:image/"))
              );
              const storeHref = `/stores/${store.slug || store.id}`;

              return (
                <Card
                  key={store.id}
                  className="overflow-hidden border border-gray-200 rounded-2xl sm:rounded-3xl hover:shadow-xl transition-all group bg-white flex flex-col justify-between flex-shrink-0 snap-start w-[70%] sm:w-[45%] lg:w-[calc((100%-3rem)/3)]"
                >
                  {/* Store Banner */}
                  <div className="h-16 sm:h-28 relative bg-gradient-to-r from-emerald-500 via-teal-600 to-green-600 overflow-hidden">
                    {isBannerUrl ? (
                      <img
                        src={store.banner}
                        alt={`${store.name} Banner`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-r from-emerald-600 to-teal-700 opacity-90"></div>
                    )}
                  </div>

                  <div className="p-2.5 sm:p-5 relative">
                    <div className="flex items-start gap-2 sm:gap-4">
                      {/* Store Logo Avatar */}
                      <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-white border-2 sm:border-4 border-white shadow-md overflow-hidden -mt-6 sm:-mt-12 flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-emerald-500 to-emerald-600 text-white font-black text-sm sm:text-2xl z-10">
                        {isLogoUrl ? (
                          <img
                            src={store.logo}
                            alt={`${store.name} Logo`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>{store.name.charAt(0).toUpperCase()}</span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <Link href={storeHref}>
                          <div className="flex items-center gap-0.5 mb-0.5">
                            <h3 className="text-xs sm:text-xl font-extrabold text-gray-900 group-hover:text-emerald-600 transition-colors truncate">
                              {store.name}
                            </h3>
                            <CheckCircle className="h-3 w-3 sm:h-5 sm:w-5 text-emerald-600 flex-shrink-0" />
                          </div>
                        </Link>

                        <div className="flex items-center gap-1 sm:gap-3 text-[9px] sm:text-xs text-gray-600 flex-wrap">
                          <div className="flex items-center gap-0.5 font-bold text-gray-900">
                            <Star className={`h-2.5 w-2.5 sm:h-4 sm:w-4 ${store.rating > 0 ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
                            <span>{store.rating > 0 ? Number(store.rating).toFixed(1) : "New"}</span>
                          </div>
                          <span className="hidden sm:inline">•</span>
                          <div className="flex items-center gap-0.5">
                            <Package className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 text-gray-400" />
                            <span className="font-semibold text-gray-700">{store.productCount || 0} items</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-2.5 pb-2.5 sm:px-5 sm:pb-5 flex items-center justify-between border-t pt-2 sm:pt-3 gap-1">
                    <div className="flex items-center gap-0.5 text-[9px] sm:text-xs text-gray-500 truncate">
                      <MapPin className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 text-emerald-600 flex-shrink-0" />
                      <span className="truncate">{store.location || "Ghana"}</span>
                    </div>

                    <Link href={storeHref} className="flex-shrink-0">
                      <Button
                        size="sm"
                        className="h-7 sm:h-10 text-[10px] sm:text-xs font-bold gap-1 bg-emerald-600 text-white rounded-lg sm:rounded-xl shadow-xs hover:shadow transition-all px-2 sm:px-3"
                      >
                        Visit
                        <ArrowRight className="h-2.5 w-2.5 sm:h-4 sm:w-4" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">No stores found.</div>
        )}
      </div>
    </section>
  );
}
