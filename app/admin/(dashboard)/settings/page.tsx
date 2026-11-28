"use client";

import { useCallback, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { adminFetch, ClientApiError } from "@/components/admin/api-client";
import {
  adminDarkBtn,
  adminInputClass,
  AdminPageHeader,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { useUiStore } from "@/store/ui";

interface SettingEntry {
  key: string;
  value: unknown;
  groupName: string;
  label: string;
  isPublic: boolean;
}

export default function AdminSettingsPage() {
  const { dict } = useI18n();
  const s = dict.admin.settings;
  const pushToast = useUiStore((st) => st.pushToast);
  const [items, setItems] = useState<SettingEntry[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ items: SettingEntry[] }>(
        "/api/admin/settings",
      );
      setItems(res.items);
      const map: Record<string, string> = {};
      for (const entry of res.items) {
        map[entry.key] =
          typeof entry.value === "string"
            ? entry.value
            : JSON.stringify(entry.value);
      }
      setDraft(map);
    } catch (err) {
      pushToast({
        title: s.toastLoadError,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [pushToast, s.toastLoadError, dict.checkout.toastErrorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updates = items.map((item) => {
        const raw = draft[item.key] ?? "";
        let parsed: unknown = raw;
        if (typeof item.value === "number") {
          const n = Number(raw);
          parsed = Number.isFinite(n) ? Math.round(n) : item.value;
        } else if (typeof item.value === "boolean") {
          parsed = raw === "true";
        }
        return {
          key: item.key,
          value: parsed,
          groupName: item.groupName,
          label: item.label,
          isPublic: item.isPublic,
        };
      });

      await adminFetch("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({ updates }),
      });

      pushToast({
        title: s.toastSaved,
        description: s.toastSavedDesc,
        variant: "success",
      });
      await load();
    } catch (err) {
      pushToast({
        title: dict.admin.productEditor.toastSaveFailed,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const groups = Array.from(new Set(items.map((i) => i.groupName)));

  return (
    <div>
      <AdminPageHeader eyebrow={s.eyebrow} title={s.title} description={s.desc} />

      {loading ? (
        <div className="py-12 text-center text-[13px] text-fg-muted">
          {s.loadingConfig}
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {groups.map((grp) => (
            <div key={grp} className="border border-border-default bg-bg-card p-5">
              <h2 className="font-display text-2xl capitalize text-fg-primary">
                {grp.replace(/_/g, " ")}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {items
                  .filter((i) => i.groupName === grp)
                  .map((setting) => (
                    <label key={setting.key} className="block">
                      <span className="text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                        {setting.label}{" "}
                        <span className="font-mono text-[9.5px] text-accent">
                          ({setting.key})
                        </span>
                      </span>
                      <input
                        type={
                          typeof setting.value === "number" ? "number" : "text"
                        }
                        value={draft[setting.key] ?? ""}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            [setting.key]: e.target.value,
                          }))
                        }
                        className={`mt-1.5 ${adminInputClass}`}
                      />
                    </label>
                  ))}
              </div>
            </div>
          ))}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className={`${adminDarkBtn} h-10 px-6`}
            >
              <Save size={14} aria-hidden="true" />
              {saving ? s.savingBtn : s.saveBtn}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
