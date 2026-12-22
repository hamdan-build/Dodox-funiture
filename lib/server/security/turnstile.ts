import { getRuntimeEnv } from "@/lib/server/env";
import { ValidationError } from "@/lib/server/errors";
import { getClientIp } from "@/lib/server/http";

interface TurnstileVerifyResponse {
  success: boolean;
  "error-codes"?: string[];
  /** Present when Cloudflare can attribute the token to a hostname. */
  hostname?: string;
}

const VERIFY_ENDPOINT = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const VERIFY_TIMEOUT_MS = 8000;

function allowedHostsFor(request: Request, siteUrl: string): string[] {
  const hosts = new Set<string>();
  try {
    hosts.add(new URL(siteUrl).hostname);
  } catch {
    // SITE_URL may be unset/invalid — ignore.
  }
  try {
    hosts.add(new URL(request.url).hostname);
  } catch {
    // Relative/invalid request URL — ignore.
  }
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      hosts.add(new URL(origin).hostname);
    } catch {
      // Malformed Origin header — ignore.
    }
  }
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      hosts.add(new URL(referer).hostname);
    } catch {
      // Malformed Referer — ignore.
    }
  }
  return [...hosts].filter(Boolean);
}

/**
 * Server-side Cloudflare Turnstile verification for public forms.
 *
 * Environment behaviour:
 *  - `TURNSTILE_SECRET_KEY` configured  → verification is MANDATORY:
 *    missing/invalid/expired tokens, Cloudflare errors and network timeouts
 *    are all rejected with a safe validation error. The server always
 *    verifies independently — a client-supplied boolean is never trusted.
 *  - Development / staging without a secret → verification is skipped and
 *    documented in `.env.example` as the local development configuration.
 *  - Production without a secret → fails CLOSED: the environment is
 *    misconfigured, so public submissions are rejected rather than silently
 *    unprotected.
 */
export async function verifyTurnstileIfConfigured(
  request: Request,
  token?: string | null,
): Promise<void> {
  const env = await getRuntimeEnv();
  const secret = env.TURNSTILE_SECRET_KEY?.trim();
  const isProduction = env.APP_ENV === "production";

  if (!secret) {
    if (isProduction) {
      console.error(
        "[Xirel Turnstile] TURNSTILE_SECRET_KEY is not configured in production — rejecting public submission (fail closed).",
      );
      throw new ValidationError(
        "Bot protection is not configured for this environment. Public submissions are temporarily disabled.",
      );
    }
    // Documented local development / unconfigured staging behaviour.
    return;
  }

  if (!token || !token.trim()) {
    throw new ValidationError(
      "Please complete the security verification before submitting.",
    );
  }

  const formData = new URLSearchParams();
  formData.set("secret", secret);
  formData.set("response", token.trim());
  const ip = getClientIp(request);
  if (ip && ip !== "unknown") {
    formData.set("remoteip", ip);
  }

  let response: Response;
  try {
    response = await fetch(VERIFY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
    });
  } catch (err) {
    const timedOut =
      err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
    console.error(
      timedOut
        ? "[Xirel Turnstile] siteverify timed out."
        : "[Xirel Turnstile] siteverify network error:",
      err,
    );
    throw new ValidationError(
      "Could not verify bot protection at this moment. Please try again.",
    );
  }

  if (!response.ok) {
    console.error(
      `[Xirel Turnstile] siteverify returned HTTP ${response.status}.`,
    );
    throw new ValidationError(
      "Could not verify bot protection at this moment. Please try again.",
    );
  }

  const result = (await response.json()) as TurnstileVerifyResponse;
  if (!result.success) {
    throw new ValidationError(
      "Security verification expired or failed. Please refresh and try again.",
    );
  }

  // Defence in depth: when Cloudflare attributes the token to a hostname,
  // it must match this deployment's own hosts.
  if (result.hostname) {
    const allowed = allowedHostsFor(request, env.SITE_URL);
    if (!allowed.includes(result.hostname)) {
      console.error(
        `[Xirel Turnstile] token hostname mismatch: ${result.hostname} not in [${allowed.join(", ")}]`,
      );
      throw new ValidationError(
        "Security verification failed for this site. Please refresh and try again.",
      );
    }
  }
}
