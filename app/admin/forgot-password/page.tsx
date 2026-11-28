"use client";

import Link from "next/link";
import { useState } from "react";
import { MailCheck } from "lucide-react";
import { apiRequest } from "@/components/admin/api-client";
import { adminInputClass, adminPrimaryBtn } from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";

export default function ForgotPasswordPage() {
  const { dict, f } = useI18n();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiRequest("/api/admin/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : dict.checkout.toastErrorFallback,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-bg-app px-4 py-8 text-fg-primary">
      <div className="mx-auto flex w-full max-w-md items-center justify-end gap-2">
        <LanguageSwitcher variant="popover" />
        <ThemeSwitcher variant="popover" />
      </div>

      <div className="mx-auto my-8 w-full max-w-md border border-border-default bg-bg-card p-7 sm:p-9">
        <p className="text-[10px] uppercase tracking-[0.24em] text-accent">
          {dict.admin.auth.recoveryEyebrow}
        </p>
        <h1 className="mt-1 font-display text-3xl text-fg-primary">
          {dict.admin.auth.recoveryTitle}
        </h1>

        {submitted ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-3 border border-border-default bg-bg-input p-4">
              <MailCheck
                size={18}
                className="mt-0.5 shrink-0 text-accent"
                aria-hidden="true"
              />
              <p className="text-[12px] leading-relaxed text-fg-secondary">
                {f(dict.admin.auth.recoverySentBody, { email })}
              </p>
            </div>
            <Link href="/admin/login" className={`${adminPrimaryBtn} w-full`}>
              {dict.admin.auth.returnSignIn}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <p className="text-[12px] leading-relaxed text-fg-muted">
              {dict.admin.auth.recoveryDesc}
            </p>
            <div>
              <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-fg-secondary">
                {dict.admin.auth.staffEmail}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
              disabled={loading}
              className={`${adminPrimaryBtn} w-full`}
            >
              {loading
                ? dict.admin.auth.sendingLink
                : dict.admin.auth.sendResetLink}
            </button>
            <div className="text-center">
              <Link
                href="/admin/login"
                className="text-[10px] uppercase tracking-[0.14em] text-fg-muted hover:text-accent"
              >
                {dict.admin.auth.backToSignIn}
              </Link>
            </div>
          </form>
        )}
      </div>

      <div aria-hidden="true" />
    </div>
  );
}
