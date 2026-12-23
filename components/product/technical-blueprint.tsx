import { Leaf, Layers, Ruler, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/data/site";
import { getServerI18n } from "@/lib/i18n/server";
import type { Product } from "@/types";

export async function TechnicalBlueprint({ product }: { product: Product }) {
  const { dict } = await getServerI18n();
  const dimensions = product.dimensions.slice(0, 5);

  const cards = [
    {
      id: "solid",
      icon: Leaf,
      title: dict.product.bp1Title,
      description: product.specs[0]?.value ?? dict.product.bp1Fallback,
      metaLabel: dict.product.bp1MetaLabel,
      metaValue: dict.product.bp1MetaValue,
    },
    {
      id: "comfort",
      icon: Layers,
      title: dict.product.bp2Title,
      description: product.specs[1]?.value ?? dict.product.bp2Fallback,
      metaLabel: dict.product.bp2MetaLabel,
      metaValue: product.materials.join(" · "),
    },
    {
      id: "dimensions",
      icon: Ruler,
      title: dict.product.bp3Title,
      description: dict.product.bp3Desc,
      metaLabel: dict.product.bp3MetaLabel,
      metaValue: dict.product.bp3MetaValue,
    },
    {
      id: "guarantee",
      icon: ShieldCheck,
      title: dict.product.bp4Title,
      description: dict.product.bp4Desc,
      metaLabel: dict.product.bp4MetaLabel,
      metaValue: siteConfig.contact.phone,
    },
  ];

  return (
    <section className="border-t border-border-default/70 bg-bg-raised/50 py-14 sm:py-16 lg:py-20">
      <div className="container-shell">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">{dict.product.blueprintEyebrow}</p>
            <h2 className="mt-2 display-title">{dict.product.blueprintTitle}</h2>
          </div>
          <p className="max-w-sm text-[12px] leading-relaxed text-fg-muted lg:text-right">
            {dict.product.blueprintDesc}
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <div
              key={card.id}
              className="flex flex-col border border-border-default bg-bg-card p-5"
            >
              <span className="flex h-9 w-9 items-center justify-center border border-border-default bg-bg-app text-accent">
                <card.icon size={15} strokeWidth={1.4} aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-[20px] leading-tight text-fg-primary">
                {card.title}
              </h3>
              <p className="mt-2 flex-1 text-[11px] leading-relaxed text-fg-muted">
                {card.description}
              </p>
              {card.id === "dimensions" ? (
                <dl className="mt-4 space-y-1.5 border-t border-border-default pt-3">
                  {dimensions.map((row) => (
                    <div
                      key={row.label}
                      className="flex justify-between gap-3 text-[11px]"
                    >
                      <dt className="text-fg-muted">{row.label}</dt>
                      <dd className="text-fg-primary">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-default pt-3 text-[11px] uppercase tracking-[0.08em] text-fg-muted">
                  <span>{card.metaLabel}</span>
                  <span className="text-right text-fg-primary">
                    {card.metaValue}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
