import type { Metadata } from "next";
import Image from "next/image";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ServiceStrip } from "@/components/layout/service-strip";
import { Accordion } from "@/components/ui/accordion";
import { buttonStyles } from "@/components/ui/button";
import { siteConfig, whatsappLink } from "@/data/site";
import { getServerI18n } from "@/lib/i18n/server";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.pages.contactBreadcrumb,
    description: dict.pages.contactDesc,
    path: "/contact",
    image: "/images/rooms/outdoor-living.jpg",
  });
}

export default async function ContactPage() {
  const { dict } = await getServerI18n();
  const p = dict.pages;

  return (
    <>
      <div className="container-shell pt-5">
        <Breadcrumbs items={[{ label: p.contactBreadcrumb }]} />
      </div>

      <section className="container-shell pb-8 pt-6 sm:pt-8">
        <p className="eyebrow">{p.contactEyebrow}</p>
        <h1 className="mt-2 max-w-2xl display-title">{p.contactTitle}</h1>
        <p className="mt-4 max-w-xl text-[13.5px] leading-relaxed text-fg-secondary">
          {p.contactDesc}
        </p>
      </section>

      <section className="container-shell pb-14">
        <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <ContactForm />

          <div className="space-y-3">
            <div className="relative aspect-[16/10] overflow-hidden bg-espresso">
              <Image
                src="/images/rooms/outdoor-living.jpg"
                alt={p.contactShowroomTitle}
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/75 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-cream/75">
                  {p.contactShowroomSub}
                </p>
                <p className="mt-1 font-display text-xl text-cream">
                  {p.contactShowroomTitle}
                </p>
              </div>
            </div>

            <div className="border border-border-default bg-bg-card p-5">
              <h2 className="font-display text-xl text-fg-primary">
                {p.contactDetailsTitle}
              </h2>
              <ul className="mt-4 space-y-3.5 text-[12px] text-fg-secondary">
                <li className="flex gap-3">
                  <MapPin
                    size={15}
                    strokeWidth={1.4}
                    className="mt-0.5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-fg-primary">
                      {p.contactShowroomLabel}
                    </p>
                    <p className="mt-0.5 text-fg-muted">
                      {siteConfig.contact.showroomAddress}
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <Clock
                    size={15}
                    strokeWidth={1.4}
                    className="mt-0.5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-fg-primary">
                      {p.contactHoursLabel}
                    </p>
                    <p className="mt-0.5 text-fg-muted">
                      {siteConfig.contact.showroomHours}
                    </p>
                    <p className="mt-0.5 text-[11px] text-fg-muted/80">
                      {p.contactHoursNote}
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <Phone
                    size={15}
                    strokeWidth={1.4}
                    className="mt-0.5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-fg-primary">
                      {p.contactPhoneLabel}
                    </p>
                    <a
                      href={siteConfig.contact.phoneHref}
                      className="mt-0.5 block text-fg-muted transition-colors hover:text-accent"
                    >
                      {siteConfig.contact.phone}
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <Mail
                    size={15}
                    strokeWidth={1.4}
                    className="mt-0.5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-fg-primary">
                      {p.contactEmailLabel}
                    </p>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="mt-0.5 block text-fg-muted transition-colors hover:text-accent"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </div>
                </li>
              </ul>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles({ className: "mt-4 w-full" })}
              >
                <MessageCircle
                  size={13}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                {p.contactWhatsappBtn}
              </a>
              <p className="mt-2 text-center text-[11px] text-fg-muted">
                {p.contactWhatsappNote}
              </p>
            </div>

            <div className="border border-border-default bg-bg-subtle/50 p-4">
              <p className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {p.contactConciergeLabel}
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-fg-secondary">
                {p.contactConciergeBody}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        id="shipping"
        className="scroll-mt-24 border-y border-border-default bg-bg-subtle/35 py-14"
      >
        <div className="container-shell grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <p className="eyebrow">{p.contactShippingEyebrow}</p>
            <h2 className="mt-2 display-title">{p.contactShippingTitle}</h2>
            <p className="mt-4 max-w-md text-[13px] leading-relaxed text-fg-secondary">
              {p.contactShippingDesc}
            </p>
          </div>
          <div>
            <Accordion
              items={[
                {
                  title: p.contactShipFaq1Q,
                  defaultOpen: true,
                  content: p.contactShipFaq1A,
                },
                {
                  title: p.contactShipFaq2Q,
                  content: p.contactShipFaq2A,
                },
                {
                  title: p.contactShipFaq3Q,
                  content: p.contactShipFaq3A,
                },
                {
                  title: p.contactShipFaq4Q,
                  content: p.contactShipFaq4A,
                },
              ]}
            />
          </div>
        </div>
      </section>

      <ServiceStrip />
    </>
  );
}
