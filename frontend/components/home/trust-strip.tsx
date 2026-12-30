const trustItems = [
  { icon: "✓", title: "Discover independent sellers", sub: "Explore shops across AfriCart" },
  { icon: "◇", title: "More products, one place", sub: "Shop across categories" },
  { icon: "◎", title: "Simple shopping", sub: "A convenient marketplace" },
  { icon: "↗", title: "Support local business", sub: "Discover emerging brands" },
];

export function TrustStrip() {
  return (
    <section className="bg-africart-soft border-y border-africart-line">
      <div className="ac-container min-h-[88px] grid grid-cols-4 items-center max-[760px]:grid-cols-2 max-[760px]:py-[11px] max-[760px]:gap-y-[9px]">
        {trustItems.map((item) => (
          <div
            key={item.title}
            className="flex items-center gap-[10px] px-[18px] border-r border-[#dce0d8] first:pl-0 last:border-r-0 max-[760px]:border-r-0 max-[760px]:px-[6px] max-[760px]:gap-2"
          >
            <i className="w-[33px] h-[33px] flex-[0_0_33px] grid place-items-center border border-[#c8d2c8] rounded-full text-africart-green text-[14px] not-italic">
              {item.icon}
            </i>
            <span>
              <b className="block font-heading font-bold text-[10px] text-africart-ink max-[760px]:text-[9px]">{item.title}</b>
              <small className="block text-[8px] text-africart-muted max-[760px]:text-[7px]">{item.sub}</small>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
