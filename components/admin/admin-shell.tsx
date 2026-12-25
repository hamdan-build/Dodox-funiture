"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  Bell,
  Boxes,
  ChevronRight,
  Compass,
  ExternalLink,
  FileText,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  Tag,
  Users,
  X,
} from "lucide-react";
import { apiRequest } from "@/components/admin/api-client";
import { useI18n } from "@/components/providers/i18n-provider";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { siteConfig } from "@/data/site";
import { translateRole } from "@/lib/i18n";
import type { PermissionKey } from "@/lib/server/permissions/definitions";
import { cn, initials } from "@/lib/utils";
import { useUiStore } from "@/store/ui";

export interface AdminProfileSummary {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  roleNames: string[];
  permissions: PermissionKey[];
}

interface NotificationItem {
  id: string;
  category: string;
  title: string;
  body: string;
  href: string | null;
  isRead: boolean;
  createdAt: string;
}

interface SearchResults {
  orders: {
    id: string;
    reference: string;
    customerFirstName: string;
    customerLastName: string;
    status: string;
    totalAmount: number;
  }[];
  products: {
    id: string;
    name: string;
    slug: string;
    sku: string;
    basePrice: number;
  }[];
  customers: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  }[];
  enquiries: {
    id: string;
    reference: string;
    name: string;
    furnitureType: string;
  }[];
}

export function AdminShell({
  admin,
  children,
}: {
  admin: AdminProfileSummary;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { dict, f, formatRwf } = useI18n();
  const pushToast = useUiStore((s) => s.pushToast);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResults | null>(
    null,
  );
  const [loggingOut, setLoggingOut] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Reference behaviour: ⌘K / Ctrl+K focuses the global search from anywhere
  // in the admin. The visible kbd hint advertises exactly this shortcut.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isSuper = admin.roles.includes("super_admin");
  const canAccess = (perm?: PermissionKey) =>
    !perm || isSuper || admin.permissions.includes(perm);

  const navGroups = [
    {
      title: dict.admin.shell.groupOverview,
      items: [
        {
          label: dict.admin.shell.navDashboard,
          href: "/admin",
          icon: LayoutDashboard,
        },
        {
          label: dict.admin.shell.navReports,
          href: "/admin/reports",
          icon: BarChart3,
          permission: "reports.read" as PermissionKey,
        },
      ],
    },
    {
      title: dict.admin.shell.groupCommerce,
      items: [
        {
          label: dict.admin.shell.navOrders,
          href: "/admin/orders",
          icon: ShoppingBag,
          permission: "orders.read" as PermissionKey,
        },
        {
          label: dict.admin.shell.navProducts,
          href: "/admin/products",
          icon: Package,
          permission: "products.read" as PermissionKey,
        },
        {
          label: dict.admin.shell.navCategories,
          href: "/admin/categories",
          icon: FolderTree,
          permission: "categories.manage" as PermissionKey,
        },
        {
          label: dict.admin.shell.navInventory,
          href: "/admin/inventory",
          icon: Boxes,
          permission: "inventory.manage" as PermissionKey,
        },
        {
          label: dict.admin.shell.navCustomers,
          href: "/admin/customers",
          icon: Users,
          permission: "customers.read" as PermissionKey,
        },
        {
          label: dict.admin.shell.navPromotions,
          href: "/admin/promotions",
          icon: Tag,
          permission: "promotions.manage" as PermissionKey,
        },
      ],
    },
    {
      title: dict.admin.shell.groupConcierge,
      items: [
        {
          label: dict.admin.shell.navAtelier,
          href: "/admin/enquiries/atelier",
          icon: Compass,
          permission: "enquiries.manage" as PermissionKey,
        },
        {
          label: dict.admin.shell.navContact,
          href: "/admin/enquiries/contact",
          icon: MessageSquare,
          permission: "enquiries.manage" as PermissionKey,
        },
        {
          label: dict.admin.shell.navNewsletter,
          href: "/admin/newsletter",
          icon: Mail,
          permission: "enquiries.manage" as PermissionKey,
        },
      ],
    },
    {
      title: dict.admin.shell.groupContent,
      items: [
        {
          label: dict.admin.shell.navContent,
          href: "/admin/content",
          icon: FileText,
          permission: "content.manage" as PermissionKey,
        },
        {
          label: dict.admin.shell.navMedia,
          href: "/admin/media",
          icon: ImageIcon,
          permission: "media.manage" as PermissionKey,
        },
      ],
    },
    {
      title: dict.admin.shell.groupAdmin,
      items: [
        {
          label: dict.admin.shell.navSettings,
          href: "/admin/settings",
          icon: Settings,
          permission: "settings.manage" as PermissionKey,
        },
        {
          label: dict.admin.shell.navStaff,
          href: "/admin/staff",
          icon: Shield,
          permission: "staff.manage" as PermissionKey,
        },
      ],
    },
  ];

  const segmentLabelMap: Record<string, string> = {
    admin: dict.admin.shell.navDashboard,
    reports: dict.admin.shell.navReports,
    orders: dict.admin.shell.navOrders,
    products: dict.admin.shell.navProducts,
    new: dict.admin.products.addPiece,
    categories: dict.admin.shell.navCategories,
    inventory: dict.admin.shell.navInventory,
    customers: dict.admin.shell.navCustomers,
    promotions: dict.admin.shell.navPromotions,
    enquiries: dict.admin.shell.groupConcierge,
    atelier: dict.admin.shell.navAtelier,
    contact: dict.admin.shell.navContact,
    newsletter: dict.admin.shell.navNewsletter,
    content: dict.admin.shell.navContent,
    media: dict.admin.shell.navMedia,
    settings: dict.admin.shell.navSettings,
    staff: dict.admin.shell.navStaff,
  };
  // Sidebar hrefs = the only routes breadcrumbs may link to.
  const linkableAdminRoutes = new Set<string>(
    navGroups.flatMap((group) => group.items.map((item) => item.href)),
  );


  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
      }
    };

    const desktopMedia = window.matchMedia("(min-width: 1024px)");
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    desktopMedia.addEventListener("change", handleMediaChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      desktopMedia.removeEventListener("change", handleMediaChange);
    };
  }, [mobileOpen]);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{ notifications: NotificationItem[]; unreadCount: number }>(
      "/api/admin/notifications",
    )
      .then((res) => {
        if (!cancelled) {
          setNotifications(res.notifications);
          setUnreadCount(res.unreadCount);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    const q = searchTerm.trim();
    if (q.length < 2) {
      setSearchResults(null);
      return;
    }
    const timer = window.setTimeout(() => {
      apiRequest<SearchResults>(
        `/api/admin/search?q=${encodeURIComponent(q)}`,
      )
        .then((data) => {
          setSearchResults(data);
          setSearchOpen(true);
        })
        .catch(() => undefined);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  const handleMarkAllRead = async () => {
    try {
      await apiRequest("/api/admin/notifications", {
        method: "PATCH",
        body: JSON.stringify({ markAll: true }),
      });
      setNotifications((list) => list.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await apiRequest("/api/admin/auth/logout", { method: "POST" });
      pushToast({
        title: dict.admin.shell.signedOutTitle,
        description: dict.admin.shell.signedOutDesc,
        variant: "info",
      });
      router.push("/admin/login");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  };

  const isActiveLink = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  // Reference motion (A): a single indicator that slides between nav items —
  // position leads, height settles after (lead/trail feel), CSS only.
  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef(new Map<string, HTMLAnchorElement>());
  const [navPill, setNavPill] = useState({ top: 0, height: 0, show: false });
  // The pill must land instantly on first paint (no slide from the top of the
  // nav on a slow hydration) and only animate for subsequent route changes.
  const [pillAnimated, setPillAnimated] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setPillAnimated(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const measure = () => {
      const nav = navRef.current;
      if (!nav) return;
      const activeHref = navGroups
        .flatMap((group) => group.items)
        .find((item) => isActiveLink(item.href))?.href;
      const el = activeHref ? itemRefs.current.get(activeHref) : undefined;
      if (!el) {
        setNavPill((prev) => ({ ...prev, show: false }));
        return;
      }
      const navRect = nav.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      // Ignore a measurement taken before the nav has its final metrics —
      // a half-styled row would park a hairline pill on the wrong item.
      if (elRect.height < 20) return;
      setNavPill({
        top: elRect.top - navRect.top + nav.scrollTop,
        height: elRect.height,
        show: true,
      });
    };
    measure();
    // Re-measure across the hydration/font window so the pill can never keep
    // an early, pre-layout position.
    const raf = requestAnimationFrame(measure);
    const timers = [setTimeout(measure, 250), setTimeout(measure, 900)];
    window.addEventListener("resize", measure);
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    fonts?.ready.then(measure).catch(() => undefined);
    // Re-measure whenever the nav reflows (fonts, sidebar copy, drawer).
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => measure());
    if (observer && navRef.current) observer.observe(navRef.current);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((timer) => clearTimeout(timer));
      window.removeEventListener("resize", measure);
      observer?.disconnect();
    };
    // Re-measure only when the route or drawer changes; navGroups/isActiveLink
    // are stable for a given pathname (same derived items).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, mobileOpen]);

  const segments = pathname.split("/").filter(Boolean);
  const primaryRoleLabel = admin.roles[0]
    ? translateRole(dict, admin.roles[0])
    : (admin.roleNames[0] ?? "Staff");

  const renderSidebarContent = () => (
    <div className="flex h-full max-h-dvh flex-col overflow-hidden border-r border-border-sidebar bg-bg-sidebar text-fg-sidebar">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-border-sidebar px-5">
        <Link
          href="/admin"
          onClick={() => setMobileOpen(false)}
          className="flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-accent"
        >
          <span className="font-display text-xl text-fg-sidebar">
            {siteConfig.wordmark}
          </span>
          <span className="text-[12px] text-fg-sidebar-muted">
            {dict.admin.shell.subtitle}
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="flex h-8 w-8 shrink-0 items-center justify-center border border-border-sidebar bg-bg-sidebar-footer text-fg-sidebar-secondary transition-colors hover:border-sidebar-accent hover:bg-bg-sidebar-hover hover:text-fg-sidebar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-accent lg:hidden"
          aria-label={dict.admin.shell.closeSidebar}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <nav
        ref={navRef}
        aria-label={dict.admin.shell.subtitle}
        className="relative flex-1 space-y-5 overflow-y-auto overscroll-contain px-3 py-5"
      >
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-3 right-3 top-0 z-0 rounded-md bg-bg-sidebar-active",
            pillAnimated &&
              "transition-[transform,height] duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
          )}
          style={{
            transform: `translateY(${navPill.top}px)`,
            height: navPill.height,
            opacity: navPill.show ? 1 : 0,
          }}
        />
        {navGroups.map((group) => {
          const visibleItems = group.items.filter((item) =>
            canAccess(item.permission),
          );
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.title} className="relative z-10">
              <p className="mb-1.5 px-2.5 text-[12px] font-semibold text-fg-sidebar-muted">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {visibleItems.map((item) => {
                  const active = isActiveLink(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        ref={(el) => {
                          if (el) itemRefs.current.set(item.href, el);
                          else itemRefs.current.delete(item.href);
                        }}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group relative z-10 flex items-center gap-2.5 px-2.5 py-2 text-[12.5px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-accent",
                          active
                            ? "bg-transparent font-medium text-fg-sidebar"
                            : "text-fg-sidebar-secondary hover:bg-bg-sidebar-hover hover:text-fg-sidebar",
                        )}
                      >
                        <item.icon
                          size={15}
                          strokeWidth={1.6}
                          className={cn(
                            "shrink-0 transition-colors duration-200",
                            active
                              ? "text-sidebar-accent"
                              : "text-fg-sidebar-icon group-hover:text-fg-sidebar",
                          )}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-border-sidebar bg-bg-sidebar-footer p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between border border-border-sidebar bg-bg-sidebar px-3 py-2 text-[12px] font-medium text-fg-sidebar-secondary transition-colors duration-200 hover:border-sidebar-accent hover:bg-bg-sidebar-hover hover:text-fg-sidebar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-accent"
        >
          <span>{dict.admin.shell.publicStorefront}</span>
          <ExternalLink
            size={12}
            className="text-fg-sidebar-icon"
            aria-hidden="true"
          />
        </Link>
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[12px] font-medium text-fg-sidebar">
              {admin.firstName} {admin.lastName}
            </p>
            <p className="truncate text-[12px] text-fg-sidebar-muted">
              {primaryRoleLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex h-8 w-8 shrink-0 items-center justify-center border border-border-sidebar bg-bg-sidebar text-fg-sidebar-secondary transition-colors duration-200 hover:border-sidebar-accent hover:bg-bg-sidebar-hover hover:text-fg-sidebar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-accent disabled:opacity-50"
            title={dict.admin.shell.signOut}
            aria-label={dict.admin.shell.signOut}
          >
            <LogOut size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );

  // .admin-scope neutralizes the admin palette to the reference light shell
  // (docs/reference-specification.md §D.0); storefront keeps warm paper.
  return (
    <div className="admin-scope min-h-dvh bg-[var(--surface-app)] text-[var(--fg-primary)]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        {renderSidebarContent()}
      </aside>

      {mobileOpen ? (
        <div
          id="admin-mobile-sidebar"
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={dict.admin.shell.subtitle}
        >
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-overlay backdrop-blur-[1px]"
          />
          <div className="relative z-10 h-full w-[82vw] max-w-[320px] shadow-[var(--shadow-modal)] animate-slide-in-left">
            {renderSidebarContent()}
          </div>
        </div>
      ) : null}

      <div className="flex min-h-dvh flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border-default bg-bg-surface/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-controls="admin-mobile-sidebar"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-border-default bg-bg-input text-fg-primary transition-colors duration-200 hover:border-border-strong hover:bg-bg-hover lg:hidden"
              aria-label={dict.admin.shell.openNav}
            >
              <Menu size={17} aria-hidden="true" />
            </button>

            <nav
              aria-label={dict.admin.shell.breadcrumbAria}
              className="hidden items-center gap-1.5 truncate text-[12px] text-fg-muted sm:flex"
            >
              {segments.map((seg, index) => {
                const href = "/" + segments.slice(0, index + 1).join("/");
                const isLast = index === segments.length - 1;
                const displayLabel =
                  segmentLabelMap[seg] ?? seg.replace(/-/g, " ");
                // Only crumb routes that exist in the sidebar — intermediate
                // path parts like /admin/enquiries are grouping segments, not
                // pages, and must never render as links.
                const linkable = linkableAdminRoutes.has(href);
                return (
                  <span key={href} className="flex items-center gap-1.5">
                    {index > 0 ? (
                      <ChevronRight size={11} aria-hidden="true" />
                    ) : null}
                    {isLast || !linkable ? (
                      <span
                        className={
                          isLast
                            ? "truncate font-medium text-fg-primary"
                            : "truncate text-fg-muted"
                        }
                      >
                        {displayLabel}
                      </span>
                    ) : (
                      <Link
                        href={href}
                        className="transition-colors hover:text-accent"
                      >
                        {displayLabel}
                      </Link>
                    )}
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Global Quick Search */}
            <div className="relative">
              <div className="flex h-9 w-36 items-center gap-2 border border-border-input bg-bg-input px-2.5 transition-colors focus-within:border-border-focus sm:w-56 xl:w-64">
                <Search
                  size={13}
                  className="shrink-0 text-fg-muted"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => {
                    if (searchResults) setSearchOpen(true);
                  }}
                  placeholder={dict.admin.shell.searchPlaceholder}
                  className="w-full bg-transparent text-[11.5px] text-fg-primary placeholder:text-fg-muted/70 focus:outline-none"
                  aria-label={dict.admin.shell.searchAria}
                />
                {searchTerm ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      setSearchOpen(false);
                    }}
                    className="text-fg-muted transition-colors hover:text-fg-primary"
                    aria-label={dict.admin.shell.clearSearch}
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                ) : (
                  <kbd
                    aria-hidden="true"
                    className="ml-auto hidden shrink-0 items-center rounded-[3px] border border-border-default bg-bg-raised px-1.5 py-0.5 font-sans text-[10px] font-medium leading-4 text-fg-muted sm:inline-flex"
                  >
                    {dict.admin.shell.searchKbd}
                  </kbd>
                )}
              </div>

              {searchOpen && searchResults ? (
                <div className="absolute right-0 top-11 z-50 w-80 border border-border-default bg-bg-elevated p-3 shadow-xl sm:w-96">
                  <div className="flex items-center justify-between border-b border-border-default pb-2">
                    <span className="text-[12px] text-fg-muted">
                      {dict.admin.shell.quickJump}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      className="px-1.5 py-0.5 text-[12px] text-fg-muted transition-colors hover:bg-bg-hover hover:text-fg-primary"
                    >
                      {dict.common.close}
                    </button>
                  </div>

                  <div className="max-h-80 space-y-3 overflow-y-auto pt-2 text-[12px]">
                    {searchResults.orders.length > 0 ? (
                      <div>
                        <p className="text-[12px] text-accent">
                          {dict.admin.shell.searchOrders}
                        </p>
                        {searchResults.orders.map((ord) => (
                          <Link
                            key={ord.id}
                            href={`/admin/orders/${ord.id}`}
                            className="mt-1 flex items-center justify-between px-1.5 py-1 text-fg-primary transition-colors hover:bg-bg-hover"
                          >
                            <span>
                              {ord.reference} · {ord.customerFirstName}{" "}
                              {ord.customerLastName}
                            </span>
                            <span className="text-[12px] text-fg-muted">
                              {formatRwf(ord.totalAmount)}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : null}

                    {searchResults.products.length > 0 ? (
                      <div>
                        <p className="text-[12px] text-accent">
                          {dict.admin.shell.searchProducts}
                        </p>
                        {searchResults.products.map((prod) => (
                          <Link
                            key={prod.id}
                            href={`/admin/products/${prod.id}`}
                            className="mt-1 flex items-center justify-between px-1.5 py-1 text-fg-primary transition-colors hover:bg-bg-hover"
                          >
                            <span className="truncate">{prod.name}</span>
                            <span className="text-[12px] text-fg-muted">
                              {prod.sku}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : null}

                    {searchResults.customers.length > 0 ? (
                      <div>
                        <p className="text-[12px] text-accent">
                          {dict.admin.shell.searchCustomers}
                        </p>
                        {searchResults.customers.map((c) => (
                          <Link
                            key={c.id}
                            href={`/admin/customers/${c.id}`}
                            className="mt-1 block px-1.5 py-1 text-fg-primary transition-colors hover:bg-bg-hover"
                          >
                            {c.firstName} {c.lastName} · {c.email}
                          </Link>
                        ))}
                      </div>
                    ) : null}

                    {searchResults.enquiries.length > 0 ? (
                      <div>
                        <p className="text-[12px] text-accent">
                          {dict.admin.shell.searchEnquiries}
                        </p>
                        {searchResults.enquiries.map((e) => (
                          <Link
                            key={e.id}
                            href="/admin/enquiries/atelier"
                            className="mt-1 block px-1.5 py-1 text-fg-primary transition-colors hover:bg-bg-hover"
                          >
                            {e.reference} · {e.name} ({e.furnitureType})
                          </Link>
                        ))}
                      </div>
                    ) : null}

                    {searchResults.orders.length === 0 &&
                    searchResults.products.length === 0 &&
                    searchResults.customers.length === 0 &&
                    searchResults.enquiries.length === 0 ? (
                      <p className="py-4 text-center text-[11.5px] text-fg-muted">
                        {f(dict.admin.shell.noMatches, { query: searchTerm })}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>

            <LanguageSwitcher variant="popover" />
            <ThemeSwitcher variant="popover" />

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-expanded={notifOpen}
                className="relative flex h-9 w-9 items-center justify-center border border-border-default bg-bg-input text-fg-primary transition-colors duration-200 hover:border-border-strong hover:bg-bg-hover"
                aria-label={dict.admin.shell.notifications}
              >
                <Bell size={15} aria-hidden="true" />
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[12px] font-semibold text-fg-on-accent">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div className="absolute right-0 top-11 z-50 w-80 border border-border-default bg-bg-elevated p-4 shadow-xl sm:w-96">
                  <div className="flex items-center justify-between border-b border-border-default pb-2.5">
                    <p className="text-[12px] font-medium text-fg-primary">
                      {dict.admin.shell.notifications}
                    </p>
                    {unreadCount > 0 ? (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[12px] text-accent hover:underline"
                      >
                        {dict.admin.shell.markAllRead}
                      </button>
                    ) : null}
                  </div>
                  <div className="max-h-72 divide-y divide-border-subtle overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-[11.5px] text-fg-muted">
                        {dict.admin.shell.noNotifications}
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={cn(
                            "py-2.5 text-[11.5px]",
                            !n.isRead && "-mx-2 bg-bg-selected px-2",
                          )}
                        >
                          {n.href ? (
                            <Link
                              href={n.href}
                              className="font-medium text-fg-primary hover:text-accent"
                            >
                              {n.title}
                            </Link>
                          ) : (
                            <p className="font-medium text-fg-primary">
                              {n.title}
                            </p>
                          )}
                          <p className="mt-0.5 text-[12px] text-fg-muted">
                            {n.body}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Staff Initials Badge */}
            <div className="hidden items-center gap-2 border border-border-default bg-bg-input px-2.5 py-1.5 xl:flex">
              <span className="flex h-6 w-6 items-center justify-center bg-accent text-[12px] font-medium text-fg-on-accent">
                {initials(`${admin.firstName} ${admin.lastName}`)}
              </span>
              <span className="text-[12px] font-medium text-fg-primary">
                {admin.firstName}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
