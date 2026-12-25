import { NewsletterForm } from "./newsletter-form";

export function Newsletter() {
  return (
    <section className="ac-container mb-[78px] px-[42px] py-[36px] flex items-center justify-between gap-[25px] border border-africart-line rounded-[10px] bg-white/70 max-[760px]:block max-[760px]:mb-[52px] max-[760px]:px-[19px] max-[760px]:py-[24px]">
      <div>
        <span className="ac-eyebrow">Stay in the loop</span>
        <h2 className="font-heading font-extrabold text-[22px] my-[6px] max-[760px]:text-[19px]">
          Good finds, straight to your inbox.
        </h2>
        <p className="text-[10px] text-africart-muted m-0 max-[760px]:text-[9px] max-[760px]:mb-[15px]">
          Get updates on new arrivals, featured shops and marketplace highlights.
        </p>
      </div>
      <div className="w-[min(100%,440px)] max-[760px]:w-full">
        <NewsletterForm variant="light" source="home-newsletter" />
      </div>
    </section>
  );
}
