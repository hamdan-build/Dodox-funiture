import type { Metadata } from "next";
import { ResetPasswordView } from "@/components/admin/auth/reset-password-view";
import { getServerI18n } from "@/lib/i18n/server";
import { buildMetadata } from "@/lib/seo";

// Authentication screens previously inherited the storefront's default
// title; they now carry distinct, noindexed metadata. Nothing private
// (no account state, tokens, or system details) appears here.
export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.admin.auth.resetTitle,
    description: dict.admin.auth.resetPageDesc,
    path: "/admin/reset-password",
    noIndex: true,
  });
}

export default function Page() {
  return <ResetPasswordView />;
}
