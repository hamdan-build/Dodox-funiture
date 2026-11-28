"use client";

import { Heart } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { useWishlistStore } from "@/store/wishlist";
import { useUiStore } from "@/store/ui";
import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";
import type { WishlistItem } from "@/types";

export function WishlistButton({
  item,
  className,
  size = 16,
  variant = "icon",
  label,
}: {
  item: WishlistItem;
  className?: string;
  size?: number;
  variant?: "icon" | "inline";
  label?: string;
}) {
  const { dict, f } = useI18n();
  const mounted = useMounted();
  const toggle = useWishlistStore((state) => state.toggle);
  const items = useWishlistStore((state) => state.items);
  const pushToast = useUiStore((state) => state.pushToast);

  const saved =
    mounted && items.some((entry) => entry.productId === item.productId);
  const buttonLabel = label ?? dict.catalog.wishlistSaveBtn;

  const handleClick = () => {
    const added = toggle(item);
    pushToast({
      title: added
        ? dict.catalog.wishlistSavedToast
        : dict.catalog.wishlistRemovedToast,
      description: added ? item.name : undefined,
      variant: "success",
    });
  };

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "inline-flex min-h-9 items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-fg-secondary transition-colors hover:text-accent",
          className,
        )}
        aria-pressed={saved}
      >
        <Heart
          size={size}
          strokeWidth={1.4}
          className={saved ? "fill-accent text-accent" : ""}
          aria-hidden="true"
        />
        {saved ? dict.catalog.wishlistSavedBtn : buttonLabel}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={
        saved
          ? f(dict.catalog.wishlistRemoveAria, { name: item.name })
          : `${buttonLabel}: ${item.name}`
      }
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full border border-border-default bg-bg-card/90 text-fg-primary backdrop-blur-sm transition-colors hover:border-accent hover:bg-bg-hover hover:text-accent",
        className,
      )}
    >
      <Heart
        size={size}
        strokeWidth={1.4}
        className={saved ? "fill-accent text-accent" : ""}
        aria-hidden="true"
      />
    </button>
  );
}
