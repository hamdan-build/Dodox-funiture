"use client";

import { useI18n } from "@/components/providers/i18n-provider";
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
        "border-y border-border-default bg-bg-subtle/40",
        className,
      )}
    >
      <div className="container-shell grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="border-t border-border-default px-0 py-5 first:border-t-0 sm:px-5 sm:py-6 sm:first:border-t sm:[&:nth-child(2)]:border-t lg:border-l lg:border-t-0 lg:px-6 lg:py-8 lg:first:border-l-0 lg:first:pl-0"
          >
            <p className="text-[13px] font-medium text-fg-primary">
              {feature.title}
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
