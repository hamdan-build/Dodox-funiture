import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getDb } from "@/lib/server/db/client";
import { contactMessages } from "@/lib/server/db/schema";
import { ValidationError } from "@/lib/server/errors";
import { verifyTurnstileIfConfigured } from "@/lib/server/security/turnstile";
import { POST as contactPost } from "@/app/api/contact/route";
import { POST as atelierPost } from "@/app/api/atelier-enquiries/route";
import { POST as ordersPost } from "@/app/api/orders/route";
import { GET as siteKeyGet } from "@/app/api/security/turnstile/route";
import { installTestCloudflareEnv } from "./helpers/sqlite-d1";

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

const realFetch = globalThis.fetch;

function mockSiteverify(
  handler: (url: string, init?: RequestInit) => Promise<Response> | Response,
) {
  globalThis.fetch = (async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    if (url.startsWith(SITEVERIFY)) {
      return handler(url, init);
    }
    return realFetch(input as never, init);
  }) as typeof fetch;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function makePost(path: string, body: unknown): Request {
  return new Request(`http://localhost:3000${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      host: "localhost:3000",
      origin: "http://localhost:3000",
      "cf-connecting-ip": "197.243.77.9",
      "user-agent": "Vitest",
    },
    body: JSON.stringify(body),
  });
}

describe("Phase 2 — Cloudflare Turnstile Frontend & Backend Integration", () => {
  let cleanup: (() => void) | undefined;

  beforeEach(() => {
    const handle = installTestCloudflareEnv({
      TURNSTILE_SECRET_KEY: "test-secret-key-1x0p2n3q4r5s6t7u8v9w",
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: "0x4AAAAAAAtestsitekey123",
    });
    cleanup = handle.close;
  });

  afterEach(() => {
    cleanup?.();
    globalThis.fetch = realFetch;
  });

  it("passes a valid token through server-side verification", async () => {
    mockSiteverify(() =>
      jsonResponse({ success: true, hostname: "localhost" }),
    );
    const request = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { host: "localhost:3000", origin: "http://localhost:3000" },
    });
    await expect(
      verifyTurnstileIfConfigured(request, "valid-token-abc"),
    ).resolves.toBeUndefined();
  });

  it("rejects invalid, expired and missing tokens", async () => {
    // Missing token
    mockSiteverify(() => jsonResponse({ success: true }));
    const request = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { host: "localhost:3000", origin: "http://localhost:3000" },
    });
    await expect(verifyTurnstileIfConfigured(request, null)).rejects.toBeInstanceOf(
      ValidationError,
    );
    await expect(
      verifyTurnstileIfConfigured(request, "   "),
    ).rejects.toBeInstanceOf(ValidationError);

    // Invalid / rejected token
    mockSiteverify(() =>
      jsonResponse({
        success: false,
        ["error-codes" as string]: ["invalid-input-response"],
      }),
    );
    await expect(
      verifyTurnstileIfConfigured(request, "bad-token"),
    ).rejects.toBeInstanceOf(ValidationError);

    // Expired token
    mockSiteverify(() =>
      jsonResponse({
        success: false,
        ["error-codes" as string]: ["timeout-or-duplicate"],
      }),
    );
    await expect(
      verifyTurnstileIfConfigured(request, "expired-token"),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("rejects safely on Cloudflare HTTP failures and network timeouts", async () => {
    const request = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { host: "localhost:3000", origin: "http://localhost:3000" },
    });

    // Provider HTTP error
    mockSiteverify(() => new Response("upstream down", { status: 503 }));
    await expect(
      verifyTurnstileIfConfigured(request, "token"),
    ).rejects.toBeInstanceOf(ValidationError);

    // Network timeout
    mockSiteverify(() => {
      const err = new Error("The operation timed out.");
      err.name = "TimeoutError";
      return Promise.reject(err);
    });
    await expect(
      verifyTurnstileIfConfigured(request, "token"),
    ).rejects.toBeInstanceOf(ValidationError);

    // Network failure
    mockSiteverify(() => Promise.reject(new TypeError("fetch failed")));
    await expect(
      verifyTurnstileIfConfigured(request, "token"),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("rejects tokens attributed to a foreign hostname", async () => {
    mockSiteverify(() =>
      jsonResponse({ success: true, hostname: "evil-attacker.example" }),
    );
    const request = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { host: "localhost:3000", origin: "http://localhost:3000" },
    });
    await expect(
      verifyTurnstileIfConfigured(request, "token-from-elsewhere"),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("fails closed in production when no secret is configured", async () => {
    cleanup?.();
    const handle = installTestCloudflareEnv({
      APP_ENV: "production",
      SESSION_SECRET: "production-session-secret-at-least-32-characters",
      TURNSTILE_SECRET_KEY: undefined,
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: undefined,
    });
    cleanup = handle.close;

    const request = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { host: "localhost:3000", origin: "http://localhost:3000" },
    });
    await expect(
      verifyTurnstileIfConfigured(request, "any-token"),
    ).rejects.toBeInstanceOf(ValidationError);
    // Even an "already verified" client claim cannot bypass it.
    await expect(
      verifyTurnstileIfConfigured(request, null),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("keeps the documented development bypass when no secret is configured", async () => {
    cleanup?.();
    const handle = installTestCloudflareEnv({
      TURNSTILE_SECRET_KEY: undefined,
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: undefined,
    });
    cleanup = handle.close;

    const request = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { host: "localhost:3000", origin: "http://localhost:3000" },
    });
    await expect(
      verifyTurnstileIfConfigured(request, undefined),
    ).resolves.toBeUndefined();
  });

  it("serves only the public site key (never the secret) to the browser", async () => {
    const res = await siteKeyGet();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { data: { siteKey: string | null } };
    expect(body.data.siteKey).toBe("0x4AAAAAAAtestsitekey123");

    cleanup?.();
    const handle = installTestCloudflareEnv({
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: undefined,
    });
    cleanup = handle.close;
    const res2 = await siteKeyGet();
    const body2 = (await res2.json()) as { data: { siteKey: string | null } };
    expect(body2.data.siteKey).toBeNull();
  });

  it("accepts contact submissions with a valid token and stores nothing on failed verification", async () => {
    const db = await getDb();

    // Failed verification → rejected, nothing persisted (form data on the
    // client remains untouched because submission never succeeded).
    mockSiteverify(() =>
      jsonResponse({ success: false, ["error-codes" as string]: ["invalid-input-response"] }),
    );
    const failed = await contactPost(
      makePost("/api/contact", {
        name: "Aline Uwase",
        email: "aline@example.rw",
        subject: "Delivery question",
        message: "Could you confirm delivery timing to Kicukiro?",
        turnstileToken: "rejected-token",
      }),
    );
    expect(failed.status).toBeGreaterThanOrEqual(400);
    const afterFail = await db.select().from(contactMessages);
    expect(afterFail.length).toBe(0);

    // Retry with a valid token succeeds exactly once.
    mockSiteverify(() => jsonResponse({ success: true, hostname: "localhost" }));
    const ok = await contactPost(
      makePost("/api/contact", {
        name: "Aline Uwase",
        email: "aline@example.rw",
        subject: "Delivery question",
        message: "Could you confirm delivery timing to Kicukiro?",
        turnstileToken: "accepted-token",
      }),
    );
    expect(ok.status).toBe(201);
    const afterOk = await db.select().from(contactMessages);
    expect(afterOk.length).toBe(1);

    // Missing token while protection is enabled → rejected.
    const missing = await contactPost(
      makePost("/api/contact", {
        name: "Aline Uwase",
        email: "aline@example.rw",
        subject: "Delivery question",
        message: "Could you confirm delivery timing to Kicukiro?",
      }),
    );
    expect(missing.status).toBeGreaterThanOrEqual(400);
    const afterMissing = await db.select().from(contactMessages);
    expect(afterMissing.length).toBe(1);
  });

  it("accepts atelier enquiry and checkout submissions with a valid token", async () => {
    mockSiteverify(() => jsonResponse({ success: true, hostname: "localhost" }));

    const atelier = await atelierPost(
      makePost("/api/atelier-enquiries", {
        name: "Jean Habimana",
        email: "jean@example.rw",
        phone: "+250 788 555 666",
        furnitureType: "Dining table",
        dimensions: "200cm x 100cm",
        materials: "Teak",
        finish: "Natural oil",
        budget: "800,000 RWF",
        description: "Extension table for a dining room with six chairs.",
        contactPreference: "whatsapp",
        turnstileToken: "valid-atelier-token",
      }),
    );
    expect(atelier.status).toBe(201);

    const order = await ordersPost(
      makePost("/api/orders", {
        customer: {
          firstName: "Turnstile",
          lastName: "Tester",
          email: "turnstile.tester@kigali.rw",
          phone: "+250 788 444 333",
          city: "Kigali",
          district: "Gasabo",
          address: "KG 7 Ave, Kacyiru",
          deliveryMethod: "kigali-white-glove",
        },
        lines: [
          {
            slug: "imanzi-sculptural-boucle-sofa",
            quantity: 1,
            selections: [],
          },
        ],
        careProtection: false,
        consent: true,
        turnstileToken: "valid-order-token",
      }),
    );
    expect(order.status).toBe(201);
    const payload = (await order.json()) as { data?: { order?: { id?: string } } };
    expect(payload.data?.order?.id).toBeTruthy();
  });

  it("rejects checkout submissions without a token while protection is enabled", async () => {
    mockSiteverify(() => jsonResponse({ success: true }));
    const order = await ordersPost(
      makePost("/api/orders", {
        customer: {
          firstName: "No",
          lastName: "Token",
          email: "no.token@kigali.rw",
          phone: "+250 788 121 314",
          city: "Kigali",
          district: "Kicukiro",
          address: "KK 5 Rd",
          deliveryMethod: "regional-courier",
        },
        lines: [
          {
            slug: "imanzi-sculptural-boucle-sofa",
            quantity: 1,
            selections: [],
          },
        ],
        careProtection: false,
        consent: true,
      }),
    );
    expect(order.status).toBeGreaterThanOrEqual(400);
  });
});
