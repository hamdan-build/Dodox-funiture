"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { adminFetch, adminUploadFile } from "@/components/admin/api-client";
import {
  adminDangerIconBtn,
  adminDarkBtn,
  adminIconBtn,
  adminInputClass,
  AdminModal,
  AdminPageHeader,
  adminSecondaryBtn,
  adminSelectClass,
  adminTabClass,
  adminTextareaClass,
  ConfirmDialog,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { useUiStore } from "@/store/ui";
import type { Product } from "@/types";

interface AdminCategory {
  id: string;
  slug: string;
  parentId: string | null;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  sortOrder: number;
  isPublished: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  productCount: number;
}

interface AdminCollection {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  heroImageUrl: string | null;
  heroImageAlt: string | null;
  sortOrder: number;
  isFeatured: boolean;
  isPublished: boolean;
  productIds: string[];
  productCount: number;
}

export default function AdminCategoriesAndCollectionsPage() {
  const { dict, f } = useI18n();
  const c = dict.admin.categories;
  const pushToast = useUiStore((s) => s.pushToast);
  const addToast = useCallback(
    (t: { title: string; description?: string; tone?: "error" | "success" }) =>
      pushToast({
        title: t.title,
        description: t.description,
        variant: t.tone === "error" ? "error" : "success",
      }),
    [pushToast],
  );
  const [tab, setTab] = useState<"categories" | "collections">("categories");
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [catModal, setCatModal] = useState<{
    mode: "create" | "edit";
    id?: string;
    name: string;
    shortName: string;
    slug: string;
    parentId: string;
    tagline: string;
    description: string;
    imageUrl: string;
    imageAlt: string;
    sortOrder: number;
    isPublished: boolean;
  } | null>(null);

  const [colModal, setColModal] = useState<{
    mode: "create" | "edit";
    id?: string;
    name: string;
    slug: string;
    tagline: string;
    description: string;
    heroImageUrl: string;
    sortOrder: number;
    isFeatured: boolean;
    isPublished: boolean;
    productIds: string[];
  } | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "category" | "collection";
    id: string;
    name: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{
        products: Product[];
        categories: AdminCategory[];
        collections: AdminCollection[];
      }>("/api/admin/products");
      setCategories(res.categories);
      setCollections(res.collections);
      setProducts(res.products);
    } catch (err) {
      addToast({
        title: c.toastLoadError,
        description: err instanceof Error ? err.message : undefined,
        tone: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [addToast, c.toastLoadError]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catModal) return;
    setBusy(true);
    try {
      const payload = {
        name: catModal.name,
        shortName: catModal.shortName || catModal.name,
        slug: catModal.slug,
        parentId: catModal.parentId || null,
        tagline: catModal.tagline,
        description: catModal.description,
        imageUrl: catModal.imageUrl,
        imageAlt: catModal.imageAlt || catModal.name,
        sortOrder: Number(catModal.sortOrder) || 0,
        isPublished: catModal.isPublished,
      };
      if (catModal.mode === "create") {
        await adminFetch("/api/admin/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        addToast({ title: c.toastCatCreated });
      } else {
        await adminFetch(`/api/admin/categories/${catModal.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        addToast({ title: c.toastCatUpdated });
      }
      setCatModal(null);
      await loadAll();
    } catch (err) {
      addToast({
        title: dict.admin.productEditor.toastSaveFailed,
        description: err instanceof Error ? err.message : undefined,
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!colModal) return;
    setBusy(true);
    try {
      const payload = {
        name: colModal.name,
        slug: colModal.slug,
        tagline: colModal.tagline,
        description: colModal.description,
        heroImageUrl: colModal.heroImageUrl || null,
        sortOrder: Number(colModal.sortOrder) || 0,
        isFeatured: colModal.isFeatured,
        isPublished: colModal.isPublished,
        productIds: colModal.productIds,
      };
      if (colModal.mode === "create") {
        await adminFetch("/api/admin/collections", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        addToast({ title: c.toastColCreated });
      } else {
        await adminFetch(`/api/admin/collections/${colModal.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        addToast({ title: c.toastColUpdated });
      }
      setColModal(null);
      await loadAll();
    } catch (err) {
      addToast({
        title: dict.admin.productEditor.toastSaveFailed,
        description: err instanceof Error ? err.message : undefined,
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const path =
        deleteTarget.kind === "category"
          ? `/api/admin/categories/${deleteTarget.id}`
          : `/api/admin/collections/${deleteTarget.id}`;
      await adminFetch(path, { method: "DELETE" });
      addToast({
        title: f(c.toastDeleted, { name: deleteTarget.name }),
      });
      setDeleteTarget(null);
      await loadAll();
    } catch (err) {
      addToast({
        title: c.toastDeleteBlocked,
        description: err instanceof Error ? err.message : undefined,
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow={c.eyebrow}
        title={c.title}
        description={c.desc}
        actions={
          tab === "categories" ? (
            <button
              type="button"
              onClick={() =>
                setCatModal({
                  mode: "create",
                  name: "",
                  shortName: "",
                  slug: "",
                  parentId: "",
                  tagline: "",
                  description: "",
                  imageUrl: "/images/categories/living-room.jpg",
                  imageAlt: "",
                  sortOrder: categories.length + 1,
                  isPublished: true,
                })
              }
              className={adminDarkBtn}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {c.newCategory}
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                setColModal({
                  mode: "create",
                  name: "",
                  slug: "",
                  tagline: "",
                  description: "",
                  heroImageUrl: "",
                  sortOrder: collections.length + 1,
                  isFeatured: false,
                  isPublished: true,
                  productIds: [],
                })
              }
              className={adminDarkBtn}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {c.newCollection}
            </button>
          )
        }
      />

      {/* Tabs */}
      <div
        className="flex flex-wrap gap-1.5 border-b border-border-default pb-3"
        role="tablist"
        aria-label={c.title}
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "categories"}
          onClick={() => setTab("categories")}
          className={adminTabClass(tab === "categories")}
        >
          {f(c.tabCategories, { count: categories.length })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "collections"}
          onClick={() => setTab("collections")}
          className={adminTabClass(tab === "collections")}
        >
          {f(c.tabCollections, { count: collections.length })}
        </button>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse border border-border-default bg-bg-card" />
      ) : tab === "categories" ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col overflow-hidden border border-border-default bg-bg-card"
            >
              <div className="relative h-40 bg-bg-raised">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.imageUrl}
                  alt={cat.imageAlt || cat.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3">
                  <StatusBadge
                    status={cat.isPublished ? "published" : "draft"}
                  />
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl text-fg-primary">
                      {cat.name}
                    </h3>
                    <span className="font-mono text-[11px] text-fg-muted">
                      #{cat.sortOrder}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-accent">
                    /shop?category={cat.slug}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs text-fg-secondary">
                    {cat.tagline || cat.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3 text-xs">
                  <span className="text-fg-muted">
                    {f(
                      cat.productCount === 1
                        ? dict.admin.orders.piecesSingular
                        : dict.admin.orders.piecesPlural,
                      { count: cat.productCount },
                    )}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`${dict.common.edit}: ${cat.name}`}
                      onClick={() =>
                        setCatModal({
                          mode: "edit",
                          id: cat.id,
                          name: cat.name,
                          shortName: cat.shortName,
                          slug: cat.slug,
                          parentId: cat.parentId ?? "",
                          tagline: cat.tagline,
                          description: cat.description,
                          imageUrl: cat.imageUrl,
                          imageAlt: cat.imageAlt,
                          sortOrder: cat.sortOrder,
                          isPublished: cat.isPublished,
                        })
                      }
                      className={adminIconBtn}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`${dict.common.delete}: ${cat.name}`}
                      onClick={() =>
                        setDeleteTarget({
                          kind: "category",
                          id: cat.id,
                          name: cat.name,
                        })
                      }
                      className={adminDangerIconBtn}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {collections.map((col) => (
            <div
              key={col.id}
              className="flex flex-col justify-between border border-border-default bg-bg-card p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-2xl text-fg-primary">
                    {col.name}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    {col.isFeatured && (
                      <span className="border border-accent/35 bg-bg-raised px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-fg-primary">
                        {dict.admin.products.featuredBadge}
                      </span>
                    )}
                    <StatusBadge
                      status={col.isPublished ? "published" : "draft"}
                    />
                  </div>
                </div>
                <p className="mt-1 font-mono text-[11px] text-accent">
                  /shop?collection={col.slug}
                </p>
                <p className="mt-2 text-xs text-fg-secondary">
                  {col.description || col.tagline}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3 text-xs">
                <span className="text-fg-muted">
                  {f(c.assignedPieces, { count: col.productCount })}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`${dict.common.edit}: ${col.name}`}
                    onClick={() =>
                      setColModal({
                        mode: "edit",
                        id: col.id,
                        name: col.name,
                        slug: col.slug,
                        tagline: col.tagline,
                        description: col.description,
                        heroImageUrl: col.heroImageUrl ?? "",
                        sortOrder: col.sortOrder,
                        isFeatured: col.isFeatured,
                        isPublished: col.isPublished,
                        productIds: col.productIds,
                      })
                    }
                    className={adminIconBtn}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${dict.common.delete}: ${col.name}`}
                    onClick={() =>
                      setDeleteTarget({
                        kind: "collection",
                        id: col.id,
                        name: col.name,
                      })
                    }
                    className={adminDangerIconBtn}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Category Modal */}
      <AdminModal
        open={Boolean(catModal)}
        title={
          catModal?.mode === "create"
            ? c.createCategoryTitle
            : c.editCategoryTitle
        }
        onClose={() => setCatModal(null)}
      >
        {catModal && (
          <form onSubmit={handleSaveCategory} className="space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                  {c.nameLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={catModal.name}
                  onChange={(e) =>
                    setCatModal({ ...catModal, name: e.target.value })
                  }
                  className={adminInputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                  {c.shortNavLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={catModal.shortName}
                  onChange={(e) =>
                    setCatModal({ ...catModal, shortName: e.target.value })
                  }
                  placeholder="Living"
                  className={adminInputClass}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                  {c.slugLabel}
                </label>
                <input
                  type="text"
                  value={catModal.slug}
                  onChange={(e) =>
                    setCatModal({ ...catModal, slug: e.target.value })
                  }
                  className={`font-mono ${adminInputClass}`}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                  {c.parentCategory}
                </label>
                <select
                  value={catModal.parentId}
                  onChange={(e) =>
                    setCatModal({ ...catModal, parentId: e.target.value })
                  }
                  className={adminSelectClass}
                >
                  <option value="">{c.topLevel}</option>
                  {categories
                    .filter((cat) => cat.id !== catModal.id)
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                  {c.sortOrder}
                </label>
                <input
                  type="number"
                  value={catModal.sortOrder}
                  onChange={(e) =>
                    setCatModal({
                      ...catModal,
                      sortOrder: Number(e.target.value) || 0,
                    })
                  }
                  className={adminInputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                {c.tagline}
              </label>
              <input
                type="text"
                value={catModal.tagline}
                onChange={(e) =>
                  setCatModal({ ...catModal, tagline: e.target.value })
                }
                className={adminInputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                {c.description}
              </label>
              <textarea
                rows={2}
                value={catModal.description}
                onChange={(e) =>
                  setCatModal({ ...catModal, description: e.target.value })
                }
                className={adminTextareaClass}
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                  {c.heroImageUrl} *
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1 text-xs text-accent underline transition-colors hover:text-accent-hover">
                  <Upload className="h-3 w-3" aria-hidden="true" />
                  {c.uploadToR2}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const fd = new FormData();
                      fd.append("file", file);
                      fd.append("folder", "categories");
                      const res = await adminUploadFile<{
                        asset: { publicUrl: string };
                      }>("/api/admin/media", fd);
                      setCatModal({
                        ...catModal,
                        imageUrl: res.asset.publicUrl,
                      });
                    }}
                    className="sr-only"
                  />
                </label>
              </div>
              <input
                type="text"
                required
                value={catModal.imageUrl}
                onChange={(e) =>
                  setCatModal({ ...catModal, imageUrl: e.target.value })
                }
                className={`font-mono ${adminInputClass}`}
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-fg-primary">
              <input
                type="checkbox"
                checked={catModal.isPublished}
                onChange={(e) =>
                  setCatModal({ ...catModal, isPublished: e.target.checked })
                }
                className="accent-accent"
              />
              {c.publishedOnStorefront}
            </label>

            <div className="flex justify-end gap-2 border-t border-border-default pt-4">
              <button
                type="button"
                onClick={() => setCatModal(null)}
                className={adminSecondaryBtn}
              >
                {dict.common.cancel}
              </button>
              <button type="submit" disabled={busy} className={adminDarkBtn}>
                {busy ? dict.common.saving : c.saveCategory}
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      {/* Collection Modal */}
      <AdminModal
        open={Boolean(colModal)}
        title={
          colModal?.mode === "create"
            ? c.createCollectionTitle
            : c.editCollectionTitle
        }
        onClose={() => setColModal(null)}
      >
        {colModal && (
          <form onSubmit={handleSaveCollection} className="space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                  {c.collectionName} *
                </label>
                <input
                  type="text"
                  required
                  value={colModal.name}
                  onChange={(e) =>
                    setColModal({ ...colModal, name: e.target.value })
                  }
                  className={adminInputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                  {c.slugLabel}
                </label>
                <input
                  type="text"
                  value={colModal.slug}
                  onChange={(e) =>
                    setColModal({ ...colModal, slug: e.target.value })
                  }
                  className={`font-mono ${adminInputClass}`}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                {c.tagline}
              </label>
              <input
                type="text"
                value={colModal.tagline}
                onChange={(e) =>
                  setColModal({ ...colModal, tagline: e.target.value })
                }
                className={adminInputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                {c.description}
              </label>
              <textarea
                rows={2}
                value={colModal.description}
                onChange={(e) =>
                  setColModal({ ...colModal, description: e.target.value })
                }
                className={adminTextareaClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                {f(c.assignedPieces, { count: colModal.productIds.length })}
              </label>
              <div className="max-h-44 space-y-1.5 overflow-y-auto border border-border-default bg-bg-input p-3">
                {products.map((prod) => {
                  const checked = colModal.productIds.includes(prod.id);
                  return (
                    <label
                      key={prod.id}
                      className="flex items-center gap-2 text-xs text-fg-primary"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...colModal.productIds, prod.id]
                            : colModal.productIds.filter((x) => x !== prod.id);
                          setColModal({ ...colModal, productIds: next });
                        }}
                        className="accent-accent"
                      />
                      <span>{prod.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-5 pt-1 text-xs text-fg-primary">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={colModal.isFeatured}
                  onChange={(e) =>
                    setColModal({ ...colModal, isFeatured: e.target.checked })
                  }
                  className="accent-accent"
                />
                {c.featuredCollection}
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={colModal.isPublished}
                  onChange={(e) =>
                    setColModal({ ...colModal, isPublished: e.target.checked })
                  }
                  className="accent-accent"
                />
                {c.publishedLabel}
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t border-border-default pt-4">
              <button
                type="button"
                onClick={() => setColModal(null)}
                className={adminSecondaryBtn}
              >
                {dict.common.cancel}
              </button>
              <button type="submit" disabled={busy} className={adminDarkBtn}>
                {busy ? dict.common.saving : c.saveCollection}
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`${dict.common.delete} "${deleteTarget?.name ?? ""}"?`}
        description={`${dict.common.delete} "${deleteTarget?.name ?? ""}"?`}
        confirmLabel={dict.common.delete}
        destructive
        loading={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
