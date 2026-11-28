"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { KeyRound, ShieldAlert } from "lucide-react";
import { apiRequest } from "@/components/admin/api-client";
import { adminInputClass, adminPrimaryBtn } from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";

export default function AdminBootstrapPage() {
  const router = useRouter();
  const { dict } = useI18n();
  const [checking, setChecking] = useState(true);
  const [available, setAvailable] = useState(false);

  const [bootstrapToken, setBootstrapToken] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest<{ admin: unknown; bootstrapAvailable: boolean }>(
      "/api/admin/auth/me",
    )
      .then((res) => {
        if (res.admin) {
          router.replace("/admin");
          return;
        }
        setAvailable(res.bootstrapAvailable);
        setChecking(false);
      })
      .catch(() => setChecking(false));
  }, [router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/api/admin/auth/bootstrap", {
        method: "POST",
        body: JSON.stringify({
          bootstrapToken,
          firstName,
          lastName,
          email,
          password,
        }),
      });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : dict.admin.auth.bootstrapErrorFallback,
      );
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-app p-6 text-[12px] text-fg-muted">
        {dict.admin.auth.bootstrapChecking}
      </div>
    );
  }

  if (!available) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-bg-app px-4 py-8 text-fg-primary">
        <div className="mx-auto flex w-full max-w-md items-center justify-end gap-2">
          <LanguageSwitcher variant="popover" />
          <ThemeSwitcher variant="popover" />
        </div>
        <div className="mx-auto my-8 w-full max-w-md border border-border-default bg-bg-card p-8 text-center">
          <ShieldAlert
            size={24}
            className="mx-auto text-accent"
            aria-hidden="true"
          />
          <h1 className="mt-4 font-display text-2xl text-fg-primary">
            {dict.admin.auth.bootstrapLockedTitle}
          </h1>
          <p className="mt-2 text-[12px] leading-relaxed text-fg-muted">
            {dict.admin.auth.bootstrapLockedBody}
          </p>
          <Link
            href="/admin/login"
            className={`${adminPrimaryBtn} mt-6 w-full`}
          >
            {dict.admin.auth.goToSignIn}
          </Link>
        </div>
        <div aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-bg-app px-4 py-8 text-fg-primary">
      <div className="mx-auto flex w-full max-w-lg items-center justify-end gap-2">
        <LanguageSwitcher variant="popover" />
        <ThemeSwitcher variant="popover" />
      </div>

      <div className="mx-auto my-8 w-full max-w-lg border border-border-default bg-bg-card p-7 sm:p-9">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-accent">
              {dict.admin.auth.bootstrapEyebrow}
            </p>
            <h1 className="mt-1 font-display text-3xl text-fg-primary">
              {dict.admin.auth.bootstrapTitle}
            </h1>
          </div>
          <span className="flex h-10 w-10 items-center justify-center border border-border-default bg-bg-input text-accent">
            <KeyRound size={16} aria-hidden="true" />
          </span>
        </div>

        <p className="mt-2 text-[12px] leading-relaxed text-fg-muted">
          {dict.admin.auth.bootstrapSubtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
          <div>
            <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-fg-secondary">
              {dict.admin.auth.bootstrapTokenLabel}
            </label>
            <input
              type="password"
              required
              value={bootstrapToken}
              onChange={(e) => setBootstrapToken(e.target.value)}
              placeholder={dict.admin.auth.bootstrapTokenPlaceholder}
              className={adminInputClass}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-fg-secondary">
                {dict.checkout.firstName}
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className={adminInputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-fg-secondary">
                {dict.checkout.lastName}
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className={adminInputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-fg-secondary">
              {dict.admin.auth.adminEmail}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="director@dodox.rw"
              className={adminInputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-fg-secondary">
              {dict.admin.auth.strongPasswordLabel}
            </label>
            <input
              type="password"
              required
              minLength={12}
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
            className={`${adminPrimaryBtn} mt-2 h-11 w-full`}
          >
            {submitting
              ? dict.admin.auth.provisioningBtn
              : dict.admin.auth.createSuperAdminBtn}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link
            href="/admin/login"
            className="text-[10px] uppercase tracking-[0.14em] text-fg-muted hover:text-accent"
          >
            {dict.admin.auth.backToSignIn}
          </Link>
        </div>
      </div>

      <div aria-hidden="true" />
    </div>
  );
}
