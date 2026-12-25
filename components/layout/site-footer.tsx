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

/**
 * Reference footer: dark in both themes, oversized wordmark, contact list with
 * circular icon buttons, newsletter, three link columns, composed bottom bar.
 * `.footer-inverse` re-points semantic tokens so forms/links follow.
 */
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

  const contacts = [
    {
      icon: MapPin,
      value: siteConfig.contact.showroomAddress,
      href: null,
    },
    {
      icon: Phone,
      value: siteConfig.contact.phone,
      href: siteConfig.contact.phoneHref,
    },
    {
      icon: Mail,
      value: siteConfig.contact.email,
      href: `mailto:${siteConfig.contact.email}`,
    },
    {
      icon: Clock,
      value: siteConfig.contact.showroomHours,
      href: null,
    },
  ];

  return (
    <footer className="footer-inverse bg-espresso">
      <div className="container-shell py-14 sm:py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* Brand block */}
          <div>
            <Logo variant="stacked" size="large" className="items-start" />
            <p className="mt-7 max-w-sm text-[13px] leading-relaxed text-[#c6c2b4]">
              {siteConfig.description}
            </p>

            <ul className="mt-8 space-y-3.5">
              {contacts.map((item) => {
                const Icon = item.icon;
                const body = (
                  <span className="flex items-center gap-3.5 text-[13px] text-[#c6c2b4] transition-colors duration-150 ease-out group-hover:text-[#f1efe7]">
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#47443a] text-[#f1efe7] transition-colors duration-150 ease-out group-hover:border-[#9dbfa8]"
                    >
                      <Icon size={15} strokeWidth={1.4} />
                    </span>
                    {item.value}
                  </span>
                );
                return (
                  <li key={item.value}>
                    {item.href ? (
                      <a href={item.href} className="group block">
                        {body}
                      </a>
                    ) : (
                      <span className="group block">{body}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Newsletter + columns */}
          <div>
            <div className="border-b border-[#33312a] pb-10">
              <p className="eyebrow text-[#9d9784]">
                {dict.nav.footerPrivateEyebrow}
              </p>
              <h2 className="mt-3 font-display text-[26px] font-semibold leading-[1.12] tracking-[-0.015em] text-[#f1efe7] sm:text-[30px]">
                {dict.nav.footerPrivateTitle}
              </h2>
              <p className="mt-3 max-w-md text-[13px] leading-relaxed text-[#9d9784]">
                {dict.nav.footerPrivateDesc}
              </p>
              <div className="mt-6 max-w-md">
                <NewsletterForm variant="footer" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 pt-10 sm:grid-cols-3">
              {columns.map((column) => (
                <div key={column.heading}>
                  <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#9d9784]">
                    {column.heading}
                  </h3>
                  <ul className="mt-5 space-y-3">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="text-[13px] text-[#c6c2b4] transition-colors duration-150 ease-out hover:text-[#f1efe7]"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-[#33312a] pt-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <LanguageSwitcher variant="segmented" />
            <ThemeSwitcher variant="segmented" />
          </div>
          <p className="max-w-xl text-[12px] leading-relaxed text-[#87816f]">
            {dict.nav.footerDemoNotice}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-[#33312a] pt-7 text-[12px] text-[#9d9784] sm:flex-row sm:items-center sm:justify-between">
          <p>
            {f(dict.nav.footerCopyright, { year, name: siteConfig.name })}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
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
              className="transition-colors hover:text-[#f1efe7]"
            >
              Instagram
            </a>
            <a
              href={siteConfig.social.pinterest}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#f1efe7]"
            >
              Pinterest
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
