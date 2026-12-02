"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

type WidgetOptions = {
  sitekey: string;
  action: string;
  theme: "light";
  size: "compact";
  appearance: "interaction-only";
  "response-field": false;
  "refresh-expired": "auto";
  "refresh-timeout": "auto";
  callback: (token: string) => void;
  "error-callback": () => void;
  "expired-callback": () => void;
  "timeout-callback": () => void;
};
type TurnstileAPI = {
  render: (container: HTMLElement, options: WidgetOptions) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global { interface Window { turnstile?: TurnstileAPI } }

let scriptPromise: Promise<TurnstileAPI> | null = null;
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise<TurnstileAPI>((resolve, reject) => {
      const script = document.createElement("script");
      const fail = () => {
        window.clearTimeout(timeout);
        script.onload = null; script.onerror = null;
        script.remove(); scriptPromise = null;
        reject(new Error("Verification script unavailable"));
      };
      const timeout = window.setTimeout(fail, 15_000);
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => {
        window.clearTimeout(timeout);
        if (window.turnstile) resolve(window.turnstile);
        else fail();
      };
      script.onerror = fail;
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export type ContactTurnstileHandle = { reset: () => void };

export default function ContactTurnstile({ siteKey, onToken, ref }: {
  siteKey: string; onToken: (token: string) => void; ref?: Ref<ContactTurnstileHandle>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<TurnstileAPI | null>(null);
  const widgetRef = useRef<string | null>(null);
  const [phase, setPhase] = useState<"verifying" | "verified" | "error">("verifying");
  const [retry, setRetry] = useState(0);
  const reset = useCallback(() => {
    onToken("");
    setPhase("verifying");
    if (apiRef.current && widgetRef.current !== null) {
      try { apiRef.current.reset(widgetRef.current); return; } catch { /* Remount below. */ }
    }
    setRetry((value) => value + 1);
  }, [onToken]);
  useImperativeHandle(ref, () => ({ reset }), [reset]);

  useEffect(() => {
    let active = true;
    let widget: string | null = null;
    let api: TurnstileAPI | null = null;
    onToken("");
    void loadTurnstile().then((loaded) => {
      if (!active || !containerRef.current) return;
      api = loaded;
      apiRef.current = loaded;
      const pending = () => { if (active) { onToken(""); setPhase("verifying"); } };
      widget = loaded.render(containerRef.current, {
        sitekey: siteKey, action: "contact", theme: "light", size: "compact",
        appearance: "interaction-only", "response-field": false,
        "refresh-expired": "auto", "refresh-timeout": "auto",
        callback: (token) => { if (active) { onToken(token); setPhase("verified"); } },
        "error-callback": () => { if (active) { onToken(""); setPhase("error"); } },
        "expired-callback": pending,
        "timeout-callback": pending,
      });
      widgetRef.current = widget;
    }).catch(() => { if (active) { onToken(""); setPhase("error"); } });
    return () => {
      active = false;
      if (widget !== null) api?.remove(widget);
      widgetRef.current = null;
      apiRef.current = null;
      onToken("");
    };
  }, [siteKey, retry, onToken]);

  return <div className="contact-turnstile">
    <div ref={containerRef} />
    <p role="status" aria-live="polite">{phase === "verified" ? "Spam check complete." : phase === "error" ? "Verification could not load." : "Verifying…"}</p>
    {phase === "error" && <button type="button" className="paper-small-button" onClick={reset}>Retry verification</button>}
  </div>;
}
