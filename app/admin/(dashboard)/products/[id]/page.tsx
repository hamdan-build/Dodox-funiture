"use client";

import { use, useEffect, useState } from "react";
import { adminFetch } from "@/components/admin/api-client";
import { ProductEditor } from "@/components/admin/product-editor";
import { useI18n } from "@/components/providers/i18n-provider";
import type { Product } from "@/types";

export default function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { dict } = useI18n();
  const [data, setData] = useState<{
    product: Product;
    categories: Array<{ id: string; name: string; slug: string }>;
    collections: Array<{ id: string; name: string; slug: string }>;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<{
      product: Product;
      categories: Array<{ id: string; name: string; slug: string }>;
      collections: Array<{ id: string; name: string; slug: string }>;
    }>(`/api/admin/products/${id}`)
      .then(setData)
      .catch((err) =>
        setError(
          err instanceof Error
            ? err.message
            : dict.admin.products.toastLoadError,
        ),
      );
  }, [id, dict.admin.products.toastLoadError]);

  if (error) {
    return (
      <div className="border border-status-error-border bg-status-error-bg p-5 text-sm text-status-error-fg">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-80 animate-pulse border border-border-default bg-bg-card" />
    );
  }

  return (
    <ProductEditor
      mode="edit"
      initialProduct={data.product}
      categories={data.categories}
      collections={data.collections}
    />
  );
}
