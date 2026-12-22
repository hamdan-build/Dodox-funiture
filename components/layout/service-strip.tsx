"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { ServiceIcon } from "@/components/ui/service-icon";
import { cn } from "@/lib/utils";

export function ServiceStrip({ className }: { className?: string }) {
  const { dict } = useI18n();

  const features = [
    {
      icon: "truck",
      title: dict.nav.serviceWhiteGloveTitle,
      description: dict.nav.serviceWhiteGloveDesc,
    },
    {
      icon: "tree",
      title: dict.nav.serviceKilnTitle,
      description: dict.nav.serviceKilnDesc,
    },
    {
      icon: "ruler",
      title: dict.nav.serviceBespokeTitle,
      description: dict.nav.serviceBespokeDesc,
    },
    {
      icon: "concierge",
      title: dict.nav.serviceConciergeTitle,
      description: dict.nav.serviceConciergeDesc,
    },
  ];

  return (
    <section
      className={cn(
        "border-y border-border-default bg-bg-card/85",
        className,
      )}
    >
      <div className="container-shell grid grid-cols-1 gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8 lg:py-10">
        {features.map((feature) => (
          <div key={feature.title} className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-border-default bg-bg-app text-accent">
              <ServiceIcon name={feature.icon} size={16} />
            </span>
            <div>
              <p className="text-[12px] font-medium tracking-[0.02em] text-fg-primary">
                {feature.title}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-fg-muted">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
