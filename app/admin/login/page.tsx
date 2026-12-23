import type { Metadata } from "next";
import { AdminLoginView } from "@/components/admin/auth/login-view";
import { getServerI18n } from "@/lib/i18n/server";
import { buildMetadata } from "@/lib/seo";

// Authentication screens previously inherited the storefront's default
// title; they now carry distinct, noindexed metadata. Nothing private
// (no account state, tokens, or system details) appears here.
export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.admin.auth.loginTitle,
    description: dict.admin.auth.loginSubtitle,
    path: "/admin/login",
    noIndex: true,
  });
}

export default function Page() {
  return <AdminLoginView />;
}
