import { getRuntimeEnv } from "@/lib/server/env";
import { jsonOk } from "@/lib/server/http";

/**
 * Returns the PUBLIC Turnstile site key for client widgets. The site key is
 * designed to be public; the secret key stays server-side only.
 */
export async function GET() {
  try {
    const env = await getRuntimeEnv();
    const siteKey = env.TURNSTILE_SITE_KEY?.trim();
    return jsonOk({ siteKey: siteKey ? siteKey : null });
  } catch {
    return jsonOk({ siteKey: null });
  }
}
