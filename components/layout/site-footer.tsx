"use client";

import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { useI18n } from "@/components/providers/i18n-provider";
import { getCategoryNavItems } from "@/data/categories";
import { siteConfig } from "@/data/site";
import { translateCategoryFooterLabel } from "@/lib/i18n";

export function SiteFooter() {
  const { dict, f } = useI18n();
  const year = new Date().getFullYear();

  // Derived from the authoritative category data — no independent slug list.
  const collectionLinks = [
    { label: dict.nav.allFurniture, href: "/shop" },
    ...getCategoryNavItems((slug) =>
      translateCategoryFooterLabel(dict, slug),
    ).flatMap((item) =>
      item.label ? [{ label: item.label, href: item.href }] : [],
    ),
  ];

  const columns = [
    {
      heading: dict.nav.footerColCollections,
      links: collectionLinks,
    },
    {
      heading: dict.nav.footerColHouse,
      links: [
        { label: dict.nav.footerLinkAbout, href: "/about" },
        { label: dict.nav.footerLinkAtelier, href: "/custom-atelier" },
        { label: dict.nav.footerLinkJournal, href: "/journal" },
        { label: dict.nav.footerLinkShowroom, href: "/contact" },
      ],
    },
    {
      heading: dict.nav.footerColClientCare,
      links: [
        { label: dict.nav.trackOrder, href: "/track-order" },
        { label: dict.nav.footerLinkShipping, href: "/contact#shipping" },
        { label: dict.nav.footerLinkWhiteGlove, href: "/about#white-glove" },
        { label: dict.nav.footerLinkWarranty, href: "/about#warranty" },
        { label: dict.nav.wishlist, href: "/wishlist" },
        { label: dict.nav.shoppingBag, href: "/cart" },
      ],
    },
  ];

  return (
    <footer className="border-t border-border-default bg-bg-raised text-fg-primary">
      <div className="container-shell py-14 sm:py-16 lg:py-20">
        <div className="grid gap-10 border-b border-border-default pb-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow">{dict.nav.footerPrivateEyebrow}</p>
            <h2 className="mt-3 font-display text-3xl leading-[1.1] text-fg-primary sm:text-4xl">
              {dict.nav.footerPrivateTitle}
            </h2>
            <p className="mt-3 max-w-lg text-[13px] leading-relaxed text-fg-muted">
              {dict.nav.footerPrivateDesc}
            </p>
          </div>
          <NewsletterForm variant="footer" />
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr] lg:gap-12">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-[13px] leading-relaxed text-fg-muted">
              {siteConfig.description}
            </p>
            <ul className="mt-6 space-y-2.5 text-[12px] text-fg-secondary">
              <li className="flex items-start gap-2.5">
                <MapPin
                  size={14}
                  strokeWidth={1.4}
                  className="mt-0.5 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span>{siteConfig.contact.showroomAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone
                  size={14}
                  strokeWidth={1.4}
                  className="shrink-0 text-accent"
                  aria-hidden="true"
                />
                <a
                  href={siteConfig.contact.phoneHref}
                  className="transition-colors hover:text-accent"
                >
                  {siteConfig.contact.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail
                  size={14}
                  strokeWidth={1.4}
                  className="shrink-0 text-accent"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="transition-colors hover:text-accent"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock
                  size={14}
                  strokeWidth={1.4}
                  className="shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span>{siteConfig.contact.showroomHours}</span>
              </li>
            </ul>
          </div>

          {columns.map((column) => (
            <div key={column.heading}>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
                {column.heading}
              </h3>
              <ul className="mt-5 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[13px] text-fg-secondary transition-colors hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-4 border-t border-border-default py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <LanguageSwitcher variant="segmented" />
            <ThemeSwitcher variant="segmented" />
          </div>
          <p className="max-w-xl text-[11px] leading-relaxed text-fg-muted">
            {dict.nav.footerDemoNotice}
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-border-default pt-6 text-[11px] text-fg-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            {f(dict.nav.footerCopyright, { year, name: siteConfig.name })}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] uppercase tracking-[0.16em]">
            <span>
              {f(dict.nav.footerCraftedIn, {
                city: siteConfig.contact.city,
                country: siteConfig.contact.country,
              })}
            </span>
            <span>{dict.nav.footerPricesInRwf}</span>
            <a
              href={siteConfig.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-accent"
            >
              Instagram
            </a>
            <a
              href={siteConfig.social.pinterest}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-accent"
            >
              Pinterest
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
