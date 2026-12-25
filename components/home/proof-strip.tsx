import { Hammer, MapPin, Ruler, Truck } from "lucide-react";
import { getServerI18n } from "@/lib/i18n/server";

/**
 * Reference proof band (dark strip before the showroom/footer): four real
 * service facts only — no invented metrics, logos, awards or testimonials.
 */
export async function ProofStrip() {
  const { dict } = await getServerI18n();

  const items = [
    { icon: Truck, label: dict.home.proofDelivery },
    { icon: Hammer, label: dict.home.proofAtelier },
    { icon: MapPin, label: dict.home.proofShowroom },
    { icon: Ruler, label: dict.home.proofCommission },
  ] as const;

  return (
    <div className="bg-espresso py-10 sm:py-12">
      <ul className="container-shell grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {items.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-3.5">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cream/25"
            >
              <Icon size={16} strokeWidth={1.5} className="text-cream/85" />
            </span>
            <p className="text-[13px] leading-snug text-cream/85 sm:text-[14px]">
              {label}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
