"use client";

import Link from "next/link";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { useI18n } from "@/components/providers/i18n-provider";
import { getCategoryNavItems } from "@/data/categories";
import { siteConfig } from "@/data/site";
import { translateCategoryNavLabel } from "@/lib/i18n";
import { useUiStore } from "@/store/ui";

export function MobileNav() {
  const { dict } = useI18n();
  const open = useUiStore((state) => state.mobileNavOpen);
  const setOpen = useUiStore((state) => state.setMobileNavOpen);

  // Same authoritative category source as the desktop header and footer.
  const categoryLinks = getCategoryNavItems((slug) =>
    translateCategoryNavLabel(dict, slug),
  ).flatMap((item) =>
    item.label ? [{ label: item.label, href: item.href }] : [],
  );

  const primaryLinks = [
    { label: dict.nav.allFurniture, href: "/shop" },
    ...categoryLinks,
    { label: dict.nav.atelier, href: "/custom-atelier" },
    { label: dict.nav.journal, href: "/journal" },
    { label: dict.nav.about, href: "/about" },
    { label: dict.nav.contact, href: "/contact" },
  ];

  const secondaryLinks = [
    { label: dict.nav.trackOrder, href: "/track-order" },
    { label: dict.nav.wishlist, href: "/wishlist" },
    { label: dict.nav.shoppingBag, href: "/cart" },
  ];

  return (
    <Drawer
      open={open}
      onClose={() => setOpen(false)}
      title={dict.nav.atelierNavigationTitle}
      side="left"
      widthClass="max-w-sm"
    >
      <div className="flex flex-col justify-between px-6 py-6">
        <div className="space-y-4 border-b border-border-default pb-5">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-muted">
              {dict.common.languageLabel}
            </p>
            <LanguageSwitcher variant="segmented" />
          </div>
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-muted">
              {dict.common.themeLabel}
            </p>
            <ThemeSwitcher variant="segmented" />
          </div>
        </div>

        <ul className="mt-2 divide-y divide-border-default/70">
          {primaryLinks.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between py-3.5 font-display text-[22px] text-fg-primary transition-colors hover:text-accent"
              >
                {item.label}
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.3}
                  className="text-fg-muted"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-6 space-y-2 border-t border-border-default pt-5">
          {secondaryLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block py-1.5 text-[11px] uppercase tracking-[0.16em] text-fg-secondary transition-colors hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="mt-8 border border-border-default bg-bg-card p-4">
          <p className="eyebrow mb-2">{dict.nav.atelierConciergeLabel}</p>
          <p className="flex items-start gap-2 text-[12px] leading-relaxed text-fg-secondary">
            <MapPin
              size={13}
              strokeWidth={1.4}
              className="mt-0.5 shrink-0 text-accent"
              aria-hidden="true"
            />
            {siteConfig.contact.showroomAddress}
          </p>
          <a
            href={siteConfig.contact.phoneHref}
            className="mt-2 flex items-center gap-2 text-[12px] text-fg-primary hover:text-accent"
          >
            <Phone
              size={13}
              strokeWidth={1.4}
              className="text-accent"
              aria-hidden="true"
            />
            {siteConfig.contact.phone}
          </a>
          <p className="mt-2 text-[11px] uppercase tracking-[0.12em] text-fg-muted">
            {siteConfig.contact.showroomHours}
          </p>
        </div>
      </div>
    </Drawer>
  );
}
