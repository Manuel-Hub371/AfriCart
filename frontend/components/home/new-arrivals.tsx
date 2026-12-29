import Link from "next/link";
import { SectionHeader } from "@/components/home/section-header";
import { ProductCard } from "@/components/products/product-card";

const arrivalTiles = [
  {
    image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80",
    alt: "Camera",
    label: "Technology & gadgets",
    title: "New ways to create",
    keywords: ["electronic", "tech", "gadget", "phone", "camera"],
  },
  {
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80",
    alt: "Modern home interior",
    label: "Home & living",
    title: "Refresh your space",
    keywords: ["home", "living", "decor", "furniture"],
  },
  {
    image: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=900&q=80",
    alt: "Fashion collection",
    label: "Fashion",
    title: "Find your next look",
    keywords: ["fashion", "apparel", "clothing", "wear"],
  },
];

export function NewArrivals({ categories = [], products = [] }: { categories?: any[]; products?: any[] }) {
  return (
    <section className="bg-africart-soft py-[78px] max-[760px]:py-[53px]" id="best-arrivals">
      <div className="ac-container">
        <SectionHeader
          eyebrow="Just landed on AfriCart"
          title="Best arrivals"
          subtitle="Fresh discoveries selected from the latest additions."
          action={{ label: "View all new arrivals →", href: "/products?sort=newest" }}
        />
        <div className="ac-arrivals-tiles grid grid-cols-3 gap-[18px] max-[760px]:grid-cols-1 max-[760px]:gap-3">
          {arrivalTiles.map((tile) => {
            const match = categories.find((c) => {
              const text = `${c.slug || ""} ${c.name || ""}`.toLowerCase();
              return tile.keywords.some((k) => text.includes(k));
            });
            const href = match
              ? `/products?category=${encodeURIComponent(match.slug || match.name)}`
              : "/products?sort=newest";
            return (
              <Link
                key={tile.title}
                href={href}
                className="group relative h-[280px] flex flex-col justify-end isolate overflow-hidden p-[22px] rounded-[8px] text-white max-[760px]:h-[215px]"
              >
                <img
                  src={tile.image}
                  alt={tile.alt}
                  loading="lazy"
                  className="absolute inset-0 -z-10 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
                <span className="absolute inset-0 -z-[5] bg-gradient-to-t from-[#111b15c9] via-transparent to-transparent" />
                <span className="text-[8px] uppercase tracking-[0.13em]">{tile.label}</span>
                <b className="font-heading font-bold text-[18px] mt-[5px]">{tile.title}</b>
              </Link>
            );
          })}
        </div>
        {products.length > 0 && (
          <div className="ac-arrivals-mobile-carousel" aria-label="Best arrival products">
            <div className="ac-arrivals-mobile-track">
              {products.slice(0, 8).map((product: any) => (
                <div className="ac-arrivals-mobile-card" key={product.id}>
                  <ProductCard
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
                    campaignBadge={product.campaignBadge}
                    campaignColor={product.campaignColor}
                    campaignName={product.campaignName}
                    image={product.images}
                    inStock={product.stock > 0}
                    imagesCount={Array.isArray(product.images) ? product.images.length : 1}
                    isBestSeller={product.isBestSeller}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
