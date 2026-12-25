import { getServerI18n } from "@/lib/i18n/server";

/**
 * Reference promo ticker: a single dark row of real service facts scrolling
 * continuously, dot-separated. The track is duplicated for a seamless loop;
 * reduced-motion freezes it on the first copy (globals).
 */
export async function Marquee() {
  const { dict } = await getServerI18n();

  const items = [
    dict.nav.announcement1,
    dict.nav.serviceWhiteGloveTitle,
    dict.nav.announcement2,
    dict.nav.serviceBespokeTitle,
    dict.nav.announcement3,
    dict.nav.serviceKilnTitle,
  ];

  const track = (
    <div className="flex shrink-0 items-center gap-8 pr-8 sm:gap-10 sm:pr-10">
      {items.map((item) => (
        <span
          key={item}
          className="flex shrink-0 items-center gap-8 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] text-cream/80 sm:gap-10"
        >
          {item}
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-cream/40" />
        </span>
      ))}
    </div>
  );

  return (
    <div className="overflow-hidden bg-espresso py-2.5" aria-label={dict.nav.announcement1}>
      <div className="flex w-max animate-marquee will-change-transform">
        <div className="flex" aria-hidden="true">
          {track}
          {track}
        </div>
        <span className="sr-only">{items.join(" · ")}</span>
      </div>
    </div>
  );
}
