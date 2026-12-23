import type { Metadata } from "next";
import { AdminBootstrapView } from "@/components/admin/auth/bootstrap-view";
import { getServerI18n } from "@/lib/i18n/server";
import { buildMetadata } from "@/lib/seo";

// One-time setup screen: distinct, noindexed metadata. No token, account
// state or system details appear here.
export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerI18n();
  return buildMetadata({
    title: dict.admin.auth.bootstrapTitle,
    description: dict.admin.auth.bootstrapSubtitle,
    path: "/admin/bootstrap",
    noIndex: true,
  });
}

export default function Page() {
  return <AdminBootstrapView />;
}
