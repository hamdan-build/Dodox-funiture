import { SectionHeading } from "@/components/ui/section-heading";
import { ServiceIcon } from "@/components/ui/service-icon";
import { getServerI18n } from "@/lib/i18n/server";

export async function Standard() {
  const { dict } = await getServerI18n();

  const items = [
    {
      icon: "compass",
      title: dict.home.standard1Title,
      description: dict.home.standard1Desc,
    },
    {
      icon: "leaf",
      title: dict.home.standard2Title,
      description: dict.home.standard2Desc,
    },
    {
      icon: "sparkles",
      title: dict.home.standard3Title,
      description: dict.home.standard3Desc,
    },
    {
      icon: "shield",
      title: dict.home.standard4Title,
      description: dict.home.standard4Desc,
    },
  ];

  return (
    <section className="border-y border-border-default/70 bg-bg-raised/50 py-16 sm:py-20 lg:py-24">
      <div className="container-shell">
        <SectionHeading
          eyebrow={dict.home.standardEyebrow}
          title={dict.home.standardTitle}
          description={dict.home.standardDescription}
          align="center"
        />

        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.title}
              className="group border border-border-default bg-bg-card p-6 transition-colors duration-300 hover:border-border-strong"
            >
              <span className="flex h-10 w-10 items-center justify-center border border-border-default bg-bg-app text-accent transition-colors group-hover:border-accent">
                <ServiceIcon name={item.icon} size={18} />
              </span>
              <h3 className="mt-5 font-display text-[21px] leading-tight text-fg-primary">
                {item.title}
              </h3>
              <p className="mt-2.5 text-[11.5px] leading-relaxed text-fg-muted">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
