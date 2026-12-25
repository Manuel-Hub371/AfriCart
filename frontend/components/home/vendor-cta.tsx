import Link from "next/link";

export function VendorCTA() {
  return (
    <section className="ac-container relative min-h-[310px] flex items-center justify-between gap-[30px] overflow-hidden my-[78px] px-[58px] py-[45px] rounded-[10px] bg-africart-terra text-white max-[760px]:block max-[760px]:min-h-0 max-[760px]:my-[52px] max-[760px]:px-[23px] max-[760px]:py-[31px]">
      <div>
        <span className="ac-eyebrow !text-[#e7c9a5] before:!bg-[#e7c9a5]">Your business belongs here</span>
        <h2 className="font-heading font-extrabold text-[41px] leading-[1.08] tracking-[-1.5px] my-[10px] max-[760px]:text-[33px]">
          Have something<br />great to sell?
        </h2>
        <p className="max-w-[430px] text-white/80 text-[11px] leading-[1.8] mb-[20px] max-[760px]:text-[10px]">
          Join AfriCart, showcase your products and connect your business with shoppers looking for their next discovery.
        </p>
        <Link href="/auth/vendor-registration" className="ac-btn ac-btn-light">
          Become a vendor ↗
        </Link>
      </div>
      <div className="min-w-[210px] pl-[32px] border-l border-white/40 max-[760px]:hidden">
        <span className="block text-[8px] tracking-[0.15em]">YOUR STORE.</span>
        <strong className="block font-heading font-extrabold text-[36px] leading-[1.05] my-[9px]">YOUR<br />STORY.</strong>
        <small className="block text-[8px] tracking-normal text-white/75">Grow your business on AfriCart.</small>
      </div>
      <span className="absolute left-[47%] top-[-43px] text-[200px] opacity-[0.08] pointer-events-none max-[760px]:left-[57%] max-[760px]:top-[-5px] max-[760px]:text-[125px]">
        ✳
      </span>
    </section>
  );
}
