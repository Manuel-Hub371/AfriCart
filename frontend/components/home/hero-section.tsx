"use client";

import Link from "next/link";
import { extractCoverImage, getCategoryFallbackImage } from "@/lib/image-utils";

export function HeroSection({ products = [] }: { products?: any[] }) {
  const mediaProducts = products.slice(0, 2);
  const mainProduct = mediaProducts[0];
  const sideProduct = mediaProducts[1];

  return (
    <section className="ac-container min-h-[525px] grid grid-cols-[.95fr_1.05fr] items-center gap-[42px] pt-12 pb-[55px] max-[1100px]:gap-[22px] max-[760px]:flex max-[760px]:flex-col max-[760px]:items-stretch max-[760px]:gap-[18px] max-[760px]:py-[34px]">
      <div className="pl-[15px] max-w-[600px] max-[760px]:p-0">
        <span className="ac-eyebrow">A marketplace made for discovery</span>
        <h1 className="font-heading font-extrabold text-[clamp(43px,4.6vw,64px)] leading-[1.08] tracking-[-2.6px] text-africart-ink mt-[18px] mb-[15px] max-[760px]:text-[clamp(36px,9.5vw,47px)] max-[760px]:tracking-[-1.8px] max-[760px]:my-[13px_10px] max-[380px]:text-[35px]">
          Discover more.<br />
          <em className="not-italic text-africart-green">Shop everything.</em>
        </h1>
        <p className="max-w-[430px] text-africart-muted text-[13px] leading-[1.85] max-[760px]:text-[11px]">
          Explore products from independent sellers, discover stores worth knowing and find everything you need in one
          marketplace.
        </p>
        <div className="flex items-center gap-[22px] mt-[25px] max-[760px]:gap-[14px] max-[760px]:mt-[18px]">
          <Link
            href="/products"
            className="ac-btn ac-btn-primary min-[760px]:min-h-[45px] max-[760px]:min-h-[42px] max-[760px]:px-[13px] max-[760px]:text-[9px]"
          >
            Browse all products ↗
          </Link>
          <Link
            href="/stores"
            className="text-[10px] font-bold text-africart-ink hover:text-africart-green transition-colors max-[760px]:text-[9px]"
          >
            Explore shops →
          </Link>
        </div>
        <div className="flex items-center gap-3 mt-[34px] text-[9px] max-[760px]:mt-[21px]">
          <span>
            <b className="block font-bold text-africart-ink">A marketplace built around discovery</b>
            <small className="block text-africart-muted">Bringing shoppers and independent sellers together.</small>
          </span>
        </div>
      </div>

      <div className="h-[420px] relative max-[760px]:h-[280px] max-[760px]:w-full">
        <div className="absolute w-[70%] h-[94%] right-[7%] overflow-hidden rounded-[47%_47%_12px_12px] bg-[#d9ded5] max-[760px]:w-[72%] max-[760px]:h-[92%]">
          {mainProduct && (
            <img
              src={extractCoverImage(mainProduct.images, mainProduct.name, mainProduct.category) || getCategoryFallbackImage(mainProduct.name, mainProduct.category)}
              alt={mainProduct.name || "Featured product"}
              className="w-full h-full object-cover"
              onError={(e) => {
                const fallback = getCategoryFallbackImage(mainProduct.name, mainProduct.category);
                if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
              }}
            />
          )}
        </div>
        <div className="absolute w-[36%] h-[44%] left-0 bottom-0 border-[7px] border-africart-ivory overflow-hidden rounded-[48%_48%_9px_9px] bg-[#d9ded5] max-[760px]:h-[43%]">
          {sideProduct && (
            <img
              src={extractCoverImage(sideProduct.images, sideProduct.name, sideProduct.category) || getCategoryFallbackImage(sideProduct.name, sideProduct.category)}
              alt={sideProduct.name || "Featured product"}
              className="w-full h-full object-cover"
              onError={(e) => {
                const fallback = getCategoryFallbackImage(sideProduct.name, sideProduct.category);
                if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
              }}
            />
          )}
        </div>
        <div className="absolute right-0 bottom-[42px] bg-white rounded-[8px] shadow-afri px-[15px] py-[12px] text-[10px] z-[2] max-[760px]:right-[-2px] max-[760px]:bottom-[17px] max-[760px]:px-[12px] max-[760px]:py-[10px] max-[760px]:text-[9px]">
          <b className="block font-bold">✳ &nbsp;Made to discover</b>
          <small className="block text-africart-muted text-[9px] max-[760px]:text-[8px]">Products with a story.</small>
        </div>
        <span className="absolute right-0 top-[15px] w-[75px] h-[75px] border border-africart-gold rounded-full max-[760px]:w-[53px] max-[760px]:h-[53px]" />
      </div>
    </section>
  );
}
