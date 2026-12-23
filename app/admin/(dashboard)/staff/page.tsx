"use client";

import { useCallback, useEffect, useState } from "react";
import { KeyRound, Plus, Shield, UserCheck, UserX } from "lucide-react";
import { adminFetch, ClientApiError } from "@/components/admin/api-client";
import {
  adminCompactBtn,
  adminDarkBtn,
  adminIconBtn,
  adminInputClass,
  AdminModal,
  AdminPageHeader,
  adminSecondaryBtn,
  adminSelectClass,
  adminTabClass,
  StatusBadge,
} from "@/components/admin/ui";
import { useI18n } from "@/components/providers/i18n-provider";
import { translateRole } from "@/lib/i18n";
import { useUiStore } from "@/store/ui";

interface StaffMember {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  activeSessions: number;
  roles: { id: string; slug: string; name: string }[];
}

interface RoleInfo {
  id: string;
  slug: string;
  name: string;
  description: string;
  permissionCount: number;
}

interface AuditEntry {
  id: string;
  actorEmail: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  summary: string;
  createdAt: string;
}

interface LoginAttemptEntry {
  id: string;
  email: string;
  succeeded: boolean;
  reason: string | null;
  createdAt: string;
}

export default function AdminStaffAndAuditPage() {
  const { dict, f, formatDateTime } = useI18n();
  const st = dict.admin.staff;
  const pushToast = useUiStore((s) => s.pushToast);
  const [tab, setTab] = useState<"staff" | "roles" | "audit" | "logins">(
    "staff",
  );
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [roles, setRoles] = useState<RoleInfo[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [loginAttempts, setLoginAttempts] = useState<LoginAttemptEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Create Staff Modal
  const [createModal, setCreateModal] = useState(false);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [roleSlug, setRoleSlug] = useState("store_manager");
  const [saving, setSaving] = useState(false);

  // Edit / Password Reset Modal
  const [editTarget, setEditTarget] = useState<StaffMember | null>(null);
  const [editRole, setEditRole] = useState("store_manager");
  const [newPassword, setNewPassword] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{
        staff: StaffMember[];
        roles: RoleInfo[];
        auditLogs: AuditEntry[];
        loginAttempts: LoginAttemptEntry[];
      }>("/api/admin/staff");
      setStaff(res.staff);
      setRoles(res.roles);
      setAuditLogs(res.auditLogs);
      setLoginAttempts(res.loginAttempts);
    } catch (err) {
      pushToast({
        title: st.toastLoadError,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [pushToast, st.toastLoadError, dict.checkout.toastErrorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch("/api/admin/staff", {
        method: "POST",
        body: JSON.stringify({
          email,
          firstName,
          lastName,
          password,
          roleSlug,
        }),
      });
      pushToast({
        title: st.toastCreated,
        description: `${email} (${translateRole(dict, roleSlug)})`,
        variant: "success",
      });
      setCreateModal(false);
      setEmail("");
      setFirstName("");
      setLastName("");
      setPassword("");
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

  const handleToggleActive = async (member: StaffMember) => {
    try {
      await adminFetch("/api/admin/staff", {
        method: "PATCH",
        body: JSON.stringify({
          userId: member.id,
          isActive: !member.isActive,
        }),
      });
      pushToast({
        title: member.isActive ? st.toastSuspended : st.toastReactivated,
        description: member.email,
        variant: "info",
      });
      await load();
    } catch (err) {
      pushToast({
        title: dict.admin.products.toastOpFailed,
        description:
          err instanceof ClientApiError
            ? err.message
            : dict.checkout.toastErrorFallback,
        variant: "error",
      });
    }
  };

  const handleUpdateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setSaving(true);
    try {
      await adminFetch("/api/admin/staff", {
        method: "PATCH",
        body: JSON.stringify({
          userId: editTarget.id,
          roleSlug: editRole,
          ...(newPassword.trim() ? { newPassword: newPassword.trim() } : {}),
        }),
      });
      pushToast({
        title: st.toastUpdated,
        description: editTarget.email,
        variant: "success",
      });
      setEditTarget(null);
      setNewPassword("");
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

  return (
    <div>
      <AdminPageHeader
        eyebrow={st.eyebrow}
        title={st.title}
        description={st.desc}
        actions={
          <button
            type="button"
            onClick={() => setCreateModal(true)}
            className={adminDarkBtn}
          >
            <Plus size={13} aria-hidden="true" /> {st.inviteStaff}
          </button>
        }
      />

      <div
        className="mb-5 flex flex-wrap gap-1.5 border-b border-border-default pb-3"
        role="tablist"
        aria-label={st.title}
      >
        {(
          [
            ["staff", f(st.tabStaff, { count: staff.length })],
            ["roles", f(st.tabRoles, { count: roles.length })],
            ["audit", f(st.tabAudit, { count: auditLogs.length })],
            ["logins", f(st.tabLogins, { count: loginAttempts.length })],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={adminTabClass(tab === k)}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-[13px] text-fg-muted">
          {dict.common.loading}
        </div>
      ) : null}

      {!loading && tab === "staff" ? (
        <div className="overflow-x-auto border border-border-default bg-bg-card">
          <table className="w-full min-w-[720px] border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-border-default bg-bg-raised/60 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
                <th className="px-4 py-3">{st.colStaff}</th>
                <th className="px-4 py-3">{st.colRole}</th>
                <th className="px-4 py-3">{st.colSessions}</th>
                <th className="px-4 py-3">{st.colLastSignIn}</th>
                <th className="px-4 py-3">{dict.common.status}</th>
                <th className="px-4 py-3 text-right">{st.colSecurity}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {staff.map((m) => (
                <tr key={m.id} className="hover:bg-bg-hover/65">
                  <td className="px-4 py-3">
                    <p className="font-medium text-fg-primary">
                      {m.firstName} {m.lastName}
                    </p>
                    <p className="text-[11px] text-fg-muted">{m.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    {m.roles.map((r) => (
                      <span
                        key={r.id}
                        className="inline-flex items-center gap-1 border border-accent/35 bg-bg-raised px-2 py-0.5 text-[11px] uppercase tracking-[0.12em] text-fg-primary"
                      >
                        <Shield
                          size={10}
                          className="text-accent"
                          aria-hidden="true"
                        />{" "}
                        {translateRole(dict, r.slug)}
                      </span>
                    ))}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11.5px] text-fg-primary">
                    {f(st.activeCount, { count: m.activeSessions })}
                  </td>
                  <td className="px-4 py-3 text-[11px] text-fg-muted">
                    {m.lastLoginAt ? formatDateTime(m.lastLoginAt) : st.never}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={m.isActive ? "active" : "inactive"} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditTarget(m);
                          setEditRole(m.roles[0]?.slug ?? "store_manager");
                          setNewPassword("");
                        }}
                        className={adminCompactBtn}
                      >
                        <KeyRound size={11} aria-hidden="true" /> {st.roleKeyBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(m)}
                        className={adminIconBtn}
                        aria-label={m.email}
                      >
                        {m.isActive ? (
                          <UserX size={12} aria-hidden="true" />
                        ) : (
                          <UserCheck size={12} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {!loading && tab === "roles" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {roles.map((r) => (
            <div
              key={r.id}
              className="border border-border-default bg-bg-card p-5"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                {r.slug}
              </p>
              <h3 className="mt-1 font-display text-xl text-fg-primary">
                {translateRole(dict, r.slug)}
              </h3>
              <p className="mt-2 text-[12px] leading-relaxed text-fg-muted">
                {r.description}
              </p>
              <p className="mt-4 border-t border-border-subtle pt-3 font-mono text-[11px] text-fg-primary">
                {f(st.granularPermissions, { count: r.permissionCount })}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {!loading && tab === "audit" ? (
        <div className="overflow-x-auto border border-border-default bg-bg-card">
          <table className="w-full min-w-[720px] border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-border-default bg-bg-raised/60 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
                <th className="px-4 py-3">
                  {dict.admin.inventory.colTimestamp}
                </th>
                <th className="px-4 py-3">{st.colActor}</th>
                <th className="px-4 py-3">{st.colAction}</th>
                <th className="px-4 py-3">{st.colSummary}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-bg-hover/65">
                  <td className="px-4 py-2.5 text-[11px] tabular-nums text-fg-muted">
                    {formatDateTime(log.createdAt)}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-fg-primary">
                    {log.actorEmail ?? "system"}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-accent">
                    {log.action}
                  </td>
                  <td className="px-4 py-2.5 text-fg-secondary">
                    {log.summary}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {!loading && tab === "logins" ? (
        <div className="overflow-x-auto border border-border-default bg-bg-card">
          <table className="w-full min-w-[720px] border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-border-default bg-bg-raised/60 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
                <th className="px-4 py-3">
                  {dict.admin.inventory.colTimestamp}
                </th>
                <th className="px-4 py-3">{dict.common.email}</th>
                <th className="px-4 py-3">{st.colResult}</th>
                <th className="px-4 py-3">{st.colDetail}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {loginAttempts.map((att) => (
                <tr key={att.id} className="hover:bg-bg-hover/65">
                  <td className="px-4 py-2.5 text-[11px] tabular-nums text-fg-muted">
                    {formatDateTime(att.createdAt)}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11.5px] text-fg-primary">
                    {att.email}
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge
                      status={att.succeeded ? "confirmed" : "rejected"}
                      label={att.succeeded ? st.success : st.failed}
                    />
                  </td>
                  <td className="px-4 py-2.5 text-[11.5px] text-fg-muted">
                    {att.reason ?? st.success}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Create Staff Modal */}
      <AdminModal
        open={createModal}
        title={st.createStaffTitle}
        onClose={() => setCreateModal(false)}
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.checkout.firstName} *
              </span>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {dict.checkout.lastName} *
              </span>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
          </div>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {st.workEmail} *
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@xirel.rw"
              className={`mt-1 ${adminInputClass}`}
            />
          </label>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {st.rbacRole} *
            </span>
            <select
              value={roleSlug}
              onChange={(e) => setRoleSlug(e.target.value)}
              className={`mt-1 ${adminSelectClass}`}
            >
              {roles.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {translateRole(dict, r.slug)} ({r.permissionCount})
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              {st.initialPassword} *
            </span>
            <input
              type="password"
              required
              minLength={12}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`mt-1 ${adminInputClass}`}
            />
          </label>
          <div className="flex justify-end gap-2 border-t border-border-default pt-4">
            <button
              type="button"
              onClick={() => setCreateModal(false)}
              className={adminSecondaryBtn}
            >
              {dict.common.cancel}
            </button>
            <button type="submit" disabled={saving} className={adminDarkBtn}>
              {saving ? dict.common.saving : st.createAccountBtn}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Edit Role / Password Modal */}
      <AdminModal
        open={Boolean(editTarget)}
        title={
          editTarget
            ? `${st.manageStaffTitle} · ${editTarget.firstName} ${editTarget.lastName}`
            : st.manageStaffTitle
        }
        subtitle={editTarget?.email}
        onClose={() => setEditTarget(null)}
      >
        {editTarget ? (
          <form onSubmit={handleUpdateStaff} className="space-y-4">
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {st.colRole}
              </span>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value)}
                className={`mt-1 ${adminSelectClass}`}
              >
                {roles.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {translateRole(dict, r.slug)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {st.rotatePasswordLabel}
              </span>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={`mt-1 ${adminInputClass}`}
              />
            </label>
            <div className="flex justify-end gap-2 border-t border-border-default pt-4">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className={adminSecondaryBtn}
              >
                {dict.common.cancel}
              </button>
              <button type="submit" disabled={saving} className={adminDarkBtn}>
                {st.saveSecurityBtn}
              </button>
            </div>
          </form>
        ) : null}
      </AdminModal>
    </div>
  );
}
