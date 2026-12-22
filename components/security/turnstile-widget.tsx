"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { cn } from "@/lib/utils";

export interface TurnstileHandle {
  /** Discards the current token and re-runs the challenge. */
  reset: () => void;
}

interface TurnstileWidgetProps {
  /** Called with the fresh token, or null when it expires/errors/loads. */
  onTokenChange: (token: string | null) => void;
  /** Turnstile action name (e.g. "checkout", "contact"). */
  action?: string;
  size?: "normal" | "compact";
  className?: string;
}

interface TurnstileGlobal {
  render: (
    el: HTMLElement,
    options: Record<string, unknown>,
  ) => number;
  reset: (widgetId: number) => void;
  remove: (widgetId: number) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileGlobal;
  }
}

let scriptPromise: Promise<void> | null = null;

function loadTurnstileScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src*="challenges.cloudflare.com/turnstile"]',
      );
      if (existing) {
        existing.addEventListener("load", () => resolve());
        existing.addEventListener("error", () =>
          reject(new Error("Failed to load Turnstile.")),
        );
        return;
      }
      const script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("Failed to load Turnstile."));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

/**
 * Cloudflare Turnstile widget with a complete token lifecycle:
 * render → token → expiry/error → reset/retry → token. Renders nothing when
 * no public site key is configured (server-side verification is skipped in
 * that case as well). The secret key never reaches the browser.
 */
export const TurnstileWidget = forwardRef<TurnstileHandle, TurnstileWidgetProps>(
  function TurnstileWidget(
    { onTokenChange, action = "form", size = "normal", className },
    ref,
  ) {
    const { dict } = useI18n();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const widgetIdRef = useRef<number | null>(null);
    const onTokenChangeRef = useRef(onTokenChange);
    onTokenChangeRef.current = onTokenChange;

    const [siteKey, setSiteKey] = useState<string | null>(null);
    const [loaded, setLoaded] = useState(false);
    const [failed, setFailed] = useState(false);

    const doReset = useCallback(() => {
      if (widgetIdRef.current !== null && window.turnstile) {
        setFailed(false);
        onTokenChangeRef.current(null);
        window.turnstile.reset(widgetIdRef.current);
      }
    }, []);

    useImperativeHandle(ref, () => ({ reset: doReset }), [doReset]);

    // Resolve the public site key (never the secret).
    useEffect(() => {
      let cancelled = false;
      fetch("/api/security/turnstile")
        .then((res) =>
          res.ok
            ? (res.json() as Promise<{
                data?: { siteKey?: string | null };
              }>)
            : Promise.resolve(null),
        )
        .then((json) => {
          if (!cancelled) {
            setSiteKey(json?.data?.siteKey ?? null);
          }
        })
        .catch(() => {
          if (!cancelled) setSiteKey(null);
        });
      return () => {
        cancelled = true;
      };
    }, []);

    // Load the Turnstile script once the site key is known.
    useEffect(() => {
      if (!siteKey) return;
      let cancelled = false;
      loadTurnstileScript()
        .then(() => {
          if (!cancelled) setLoaded(true);
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
      return () => {
        cancelled = true;
      };
    }, [siteKey]);

    // Render the widget.
    useEffect(() => {
      if (!siteKey || !loaded || !containerRef.current) return;
      if (widgetIdRef.current !== null || !window.turnstile) return;

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        action,
        size,
        theme: document.documentElement.classList.contains("dark")
          ? "dark"
          : "light",
        callback: (token: string) => {
          setFailed(false);
          onTokenChangeRef.current(token);
        },
        "expired-callback": () => {
          // Tokens are short-lived: refresh automatically so a long form
          // never submits a stale token.
          onTokenChangeRef.current(null);
          if (widgetIdRef.current !== null && window.turnstile) {
            window.turnstile.reset(widgetIdRef.current);
          }
        },
        "error-callback": () => {
          setFailed(true);
          onTokenChangeRef.current(null);
        },
      });
    }, [siteKey, loaded, action, size]);

    // Unmount cleanup.
    useEffect(() => {
      return () => {
        if (widgetIdRef.current !== null && window.turnstile) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {
            // Widget already detached.
          }
          widgetIdRef.current = null;
        }
        onTokenChangeRef.current(null);
      };
    }, []);

    if (!siteKey) {
      // Protection not configured for this environment — server skips
      // verification too, so the form stays fully usable.
      return null;
    }

    return (
      <div className={cn("space-y-1.5", className)}>
        <div
          ref={containerRef}
          data-testid="turnstile-widget"
          className="min-h-[48px] [&_.cf-turnstile]:max-w-full"
        />
        {failed ? (
          <div className="flex items-center justify-between gap-2 text-[11px] text-status-error-fg">
            <span>
              {dict.forms.turnstile.failed}{" "}
              <span className="text-fg-muted">
                {dict.forms.turnstile.required}
              </span>
            </span>
            <button
              type="button"
              onClick={doReset}
              className="shrink-0 uppercase tracking-[0.12em] text-accent hover:underline"
            >
              {dict.forms.turnstile.retry}
            </button>
          </div>
        ) : null}
        {!loaded && !failed ? (
          <p className="text-[11px] text-fg-muted">
            {dict.forms.turnstile.loading}
          </p>
        ) : null}
      </div>
    );
  },
);
