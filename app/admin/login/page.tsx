"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { apiRequest } from "@/components/admin/api-client";
import { adminInputClass, adminPrimaryBtn } from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";

export default function AdminLoginPage() {
  const router = useRouter();
  const { dict } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bootstrapAvailable, setBootstrapAvailable] = useState(false);

  useEffect(() => {
    apiRequest<{ admin: unknown; bootstrapAvailable: boolean }>(
      "/api/admin/auth/me",
    )
      .then((res) => {
        if (res.admin) {
          router.replace("/admin");
        } else if (res.bootstrapAvailable) {
          setBootstrapAvailable(true);
        }
      })
      .catch(() => undefined);
  }, [router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : dict.admin.auth.loginErrorFallback,
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-bg-app px-4 py-8 text-fg-primary">
      <div className="mx-auto flex w-full max-w-md items-center justify-end gap-2">
        <LanguageSwitcher variant="popover" />
        <ThemeSwitcher variant="popover" />
      </div>

      <div className="mx-auto my-8 w-full max-w-md border border-border-default bg-bg-card p-7 sm:p-9">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-accent">
              {dict.admin.auth.brandEyebrow}
            </p>
            <h1 className="mt-1 font-display text-3xl text-fg-primary">
              {dict.admin.auth.loginTitle}
            </h1>
          </div>
          <span className="flex h-10 w-10 items-center justify-center border border-border-default bg-bg-input text-accent">
            <Lock size={16} aria-hidden="true" />
          </span>
        </div>

        <p className="mt-2 text-[12px] leading-relaxed text-fg-muted">
          {dict.admin.auth.loginSubtitle}
        </p>

        {bootstrapAvailable ? (
          <div className="mt-4 border border-accent/40 bg-bg-selected p-3.5 text-[11.5px] text-fg-primary">
            <p className="flex items-center gap-1.5 font-medium">
              <ShieldCheck size={14} className="text-accent" aria-hidden="true" />
              {dict.admin.auth.firstSetupAvailable}
            </p>
            <p className="mt-1 text-fg-secondary">
              {dict.admin.auth.firstSetupBody}{" "}
              <Link
                href="/admin/bootstrap"
                className="font-medium text-accent underline"
              >
                {dict.admin.auth.bootstrapLink}
              </Link>{" "}
              {dict.admin.auth.bootstrapUsingToken}
            </p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-fg-secondary"
            >
              {dict.admin.auth.staffEmail}
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@dodox.rw"
              className={adminInputClass}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="admin-password"
                className="text-[10px] font-medium uppercase tracking-[0.16em] text-fg-secondary"
              >
                {dict.admin.auth.password}
              </label>
              <Link
                href="/admin/forgot-password"
                className="text-[10px] uppercase tracking-[0.12em] text-accent hover:underline"
              >
                {dict.admin.auth.forgotPassword}
              </Link>
            </div>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            disabled={submitting}
            className={`${adminPrimaryBtn} h-11 w-full`}
          >
            {submitting ? dict.admin.auth.signingIn : dict.admin.auth.signInBtn}
            <ArrowRight size={13} aria-hidden="true" />
          </button>
        </form>

        <div className="mt-6 border-t border-border-default pt-4 text-center">
          <Link
            href="/"
            className="text-[10px] uppercase tracking-[0.16em] text-fg-muted hover:text-accent"
          >
            {dict.admin.auth.returnStorefront}
          </Link>
        </div>
      </div>

      <div aria-hidden="true" />
    </div>
  );
}
