"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Check } from "lucide-react";
import { apiRequest } from "@/components/admin/api-client";
import { adminInputClass, adminPrimaryBtn } from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";

function ResetPasswordForm() {
  const { dict } = useI18n();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [newPassword, setNewPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiRequest("/api/admin/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, newPassword }),
      });
      setDone(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : dict.checkout.toastErrorFallback,
      );
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="mt-5 space-y-4">
        <div className="flex items-start gap-3 border border-border-default bg-bg-input p-4">
          <Check size={18} className="mt-0.5 text-accent" aria-hidden="true" />
          <p className="text-[12px] leading-relaxed text-fg-secondary">
            {dict.admin.auth.resetSuccessBody}
          </p>
        </div>
        <Link href="/admin/login" className={`${adminPrimaryBtn} w-full`}>
          {dict.admin.auth.signInWithNew}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <div>
        <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-fg-secondary">
          {dict.admin.auth.newPasswordLabel}
        </label>
        <input
          type="password"
          required
          minLength={12}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className={adminInputClass}
        />
      </div>
      {error ? (
        <p
          role="alert"
          className="border border-status-error-border bg-status-error-bg px-3 py-2 text-[11.5px] text-status-error-fg"
        >
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={loading || !token}
        className={`${adminPrimaryBtn} w-full`}
      >
        {loading
          ? dict.admin.auth.updatingPassword
          : dict.admin.auth.updatePasswordBtn}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  const { dict } = useI18n();
  return (
    <div className="flex min-h-screen flex-col justify-between bg-bg-app px-4 py-8 text-fg-primary">
      <div className="mx-auto flex w-full max-w-md items-center justify-end gap-2">
        <LanguageSwitcher variant="popover" />
        <ThemeSwitcher variant="popover" />
      </div>

      <div className="mx-auto my-8 w-full max-w-md border border-border-default bg-bg-card p-7 sm:p-9">
        <p className="text-[10px] uppercase tracking-[0.24em] text-accent">
          {dict.admin.auth.resetEyebrow}
        </p>
        <h1 className="mt-1 font-display text-3xl text-fg-primary">
          {dict.admin.auth.resetTitle}
        </h1>
        <Suspense
          fallback={
            <p className="mt-4 text-[12px] text-fg-muted">
              {dict.common.loading}
            </p>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </div>

      <div aria-hidden="true" />
    </div>
  );
}
