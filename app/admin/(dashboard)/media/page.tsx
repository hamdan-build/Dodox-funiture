"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Image as ImageIcon,
  Pencil,
  Trash2,
  Upload,
} from "lucide-react";
import { adminFetch, adminUploadFile } from "@/components/admin/api-client";
import {
  adminDangerIconBtn,
  adminDarkBtn,
  AdminEmptyState,
  adminFilterPillClass,
  adminIconBtn,
  adminInputClass,
  AdminModal,
  AdminPageHeader,
  adminSecondaryBtn,
  adminSelectClass,
  ConfirmDialog,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { useUiStore } from "@/store/ui";

interface MediaAssetItem {
  id: string;
  objectKey: string;
  publicUrl: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  altText: string;
  folder: string;
  storageDriver: string;
  assignedCount: number;
  createdAt: string;
}

const FOLDERS = [
  "all",
  "products",
  "categories",
  "collections",
  "journal",
  "banners",
  "atelier-references",
];

export default function AdminMediaLibraryPage() {
  const { dict, f } = useI18n();
  const m = dict.admin.media;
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
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [folderFilter, setFolderFilter] = useState("all");
  const [uploadFolder, setUploadFolder] = useState("products");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<MediaAssetItem | null>(null);
  const [deleting, setDeleting] = useState<MediaAssetItem | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (folderFilter !== "all") qs.set("folder", folderFilter);
      if (query.trim()) qs.set("q", query.trim());
      const res = await adminFetch<{ assets: MediaAssetItem[] }>(
        `/api/admin/media?${qs.toString()}`,
      );
      setAssets(res.assets);
    } catch (err) {
      addToast({
        title: m.toastLoadError,
        description: err instanceof Error ? err.message : undefined,
        tone: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [folderFilter, query, addToast, m.toastLoadError]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const handleUploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    let successCount = 0;
    try {
      for (const file of Array.from(fileList)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", uploadFolder);
        fd.append(
          "altText",
          file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
        );
        await adminUploadFile("/api/admin/media", fd);
        successCount += 1;
      }
      addToast({
        title: f(m.toastUploaded, { count: successCount }),
      });
      await loadAssets();
    } catch (err) {
      addToast({
        title: dict.admin.productEditor.toastUploadFailed,
        description: err instanceof Error ? err.message : undefined,
        tone: "error",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusyAction(true);
    try {
      await adminFetch(`/api/admin/media/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          altText: editing.altText,
          folder: editing.folder,
        }),
      });
      addToast({ title: m.toastUpdated });
      setEditing(null);
      await loadAssets();
    } catch (err) {
      addToast({
        title: dict.admin.productEditor.toastSaveFailed,
        description: err instanceof Error ? err.message : undefined,
        tone: "error",
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    setBusyAction(true);
    try {
      await adminFetch(`/api/admin/media/${deleting.id}`, {
        method: "DELETE",
      });
      addToast({ title: m.toastDeleted });
      setDeleting(null);
      await loadAssets();
    } catch (err) {
      addToast({
        title: dict.admin.products.toastOpFailed,
        description: err instanceof Error ? err.message : undefined,
        tone: "error",
      });
    } finally {
      setBusyAction(false);
    }
  };

  const copyUrl = (asset: MediaAssetItem) => {
    navigator.clipboard.writeText(asset.publicUrl);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow={m.eyebrow}
        title={m.title}
        description={m.desc}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value)}
              aria-label={m.folderPrefix}
              className="h-9 border border-border-input bg-bg-card px-3 text-xs text-fg-primary transition-colors hover:border-border-strong focus:border-border-focus focus:outline-none"
            >
              {FOLDERS.filter((fl) => fl !== "all").map((fl) => (
                <option key={fl} value={fl}>
                  {m.folderPrefix}: {fl}
                </option>
              ))}
            </select>
            <label
              className={`cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus-ring ${adminDarkBtn}`}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {uploading ? m.uploading : m.uploadToR2}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                disabled={uploading}
                onChange={(e) => handleUploadFiles(e.target.files)}
                className="sr-only"
              />
            </label>
          </div>
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border-default bg-bg-card p-4">
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={m.folderPrefix}
        >
          {FOLDERS.map((folder) => (
            <button
              key={folder}
              type="button"
              aria-pressed={folderFilter === folder}
              onClick={() => setFolderFilter(folder)}
              className={adminFilterPillClass(folderFilter === folder)}
            >
              {folder === "all" ? dict.common.all : folder}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={m.searchPlaceholder}
          className={`max-w-xs ${adminInputClass}`}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse border border-border-default bg-bg-card"
            />
          ))}
        </div>
      ) : assets.length === 0 ? (
        <AdminEmptyState title={m.emptyTitle} description={m.emptyDesc} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {assets.map((asset) => (
            <article
              key={asset.id}
              className="group flex flex-col overflow-hidden border border-border-default bg-bg-card"
            >
              <div className="relative aspect-4/3 overflow-hidden bg-bg-raised">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.publicUrl}
                  alt={asset.altText || asset.filename}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute left-2 top-2 bg-espresso/85 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-cream">
                  {asset.storageDriver.toUpperCase()} · {asset.folder}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-3.5">
                <div>
                  <p
                    className="truncate text-xs font-medium text-fg-primary"
                    title={asset.filename}
                  >
                    {asset.filename}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-fg-muted">
                    {asset.altText || m.noAltText}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border-subtle pt-2.5 text-[11px] text-fg-muted">
                  <span>
                    {asset.sizeBytes > 0
                      ? `${Math.max(1, Math.round(asset.sizeBytes / 1024))} KB · `
                      : ""}
                    {f(m.productRefs, { count: asset.assignedCount })}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => copyUrl(asset)}
                      title={asset.publicUrl}
                      aria-label={asset.filename}
                      className={adminIconBtn}
                    >
                      {copiedId === asset.id ? (
                        <Check
                          className="h-3.5 w-3.5 text-status-success-fg"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...asset })}
                      title={dict.common.edit}
                      aria-label={`${dict.common.edit}: ${asset.filename}`}
                      className={adminIconBtn}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(asset)}
                      title={dict.common.delete}
                      aria-label={`${dict.common.delete}: ${asset.filename}`}
                      className={adminDangerIconBtn}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <AdminModal
        open={Boolean(editing)}
        title={m.editMetadataTitle}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="flex items-center gap-3 border border-border-default bg-bg-input p-3">
              <ImageIcon
                className="h-5 w-5 text-accent"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-fg-primary">
                  {editing.filename}
                </p>
                <p className="truncate font-mono text-[11px] text-fg-muted">
                  {editing.publicUrl}
                </p>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                {m.altText}
              </label>
              <input
                type="text"
                value={editing.altText}
                onChange={(e) =>
                  setEditing({ ...editing, altText: e.target.value })
                }
                className={adminInputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                {m.folderPrefix}
              </label>
              <select
                value={editing.folder}
                onChange={(e) =>
                  setEditing({ ...editing, folder: e.target.value })
                }
                className={adminSelectClass}
              >
                {FOLDERS.filter((fl) => fl !== "all").map((fl) => (
                  <option key={fl} value={fl}>
                    {fl}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 border-t border-border-default pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className={adminSecondaryBtn}
              >
                {dict.common.cancel}
              </button>
              <button
                type="submit"
                disabled={busyAction}
                className={adminDarkBtn}
              >
                {busyAction
                  ? dict.common.saving
                  : dict.admin.productEditor.saveChanges}
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      {/* Confirm Delete */}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={m.deleteAssetTitle}
        description={
          deleting
            ? f(m.deleteAssetDesc, {
                name: deleting.filename,
                count: deleting.assignedCount,
              })
            : ""
        }
        confirmLabel={m.deleteAssetBtn}
        destructive
        loading={busyAction}
        onCancel={() => setDeleting(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
