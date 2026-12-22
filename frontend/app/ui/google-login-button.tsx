"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { jsonOrError } from "@/lib/api-authed";
import { useSiteLanguage } from "@/app/site-language-provider";

type GoogleCredentialResponse = { credential?: string };

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize(options: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void;
            use_fedcm_for_prompt?: boolean;
          }): void;
          renderButton(
            parent: HTMLElement,
            options: {
              type: "standard";
              theme: "outline";
              size: "large";
              shape: "pill";
              text: "continue_with";
              width: number;
              locale: string;
            }
          ): void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  "844953821020-2dcgvd7i32rvpj552gkgopat9278tnfe.apps.googleusercontent.com";

let googleScriptPromise: Promise<void> | null = null;

function loadGoogleIdentity(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Brauzer topilmadi"));
  if (window.google?.accounts?.id) return Promise.resolve();
  if (googleScriptPromise) return googleScriptPromise;

  googleScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Google yuklanmadi")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      googleScriptPromise = null;
      reject(new Error("Google yuklanmadi"));
    };
    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

export default function GoogleLoginButton({ onSuccess }: { onSuccess: (data: any) => void }) {
  const { t, language } = useSiteLanguage();
  // Tugma yozuvi brauzer tilida emas, saytda tanlangan tilda chiqsin.
  const localeRef = useRef("uz");
  localeRef.current = language === "ru" ? "ru" : "uz";
  const hostRef = useRef<HTMLDivElement>(null);
  const onSuccessRef = useRef(onSuccess);
  const busyRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [available, setAvailable] = useState(true);
  onSuccessRef.current = onSuccess;

  useEffect(() => {
    let alive = true;
    let observer: ResizeObserver | null = null;

    const render = async () => {
      try {
        await loadGoogleIdentity();
        if (!alive || !hostRef.current || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          use_fedcm_for_prompt: true,
          callback: async ({ credential }) => {
            if (!credential || busyRef.current) return;
            busyRef.current = true;
            setBusy(true);
            try {
              const data = await fetch("/api/auth/google", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ idToken: credential })
              }).then(jsonOrError);
              onSuccessRef.current(data);
            } catch (error: any) {
              toast.error(error?.message || "Google orqali kirib bo‘lmadi");
            } finally {
              busyRef.current = false;
              if (alive) setBusy(false);
            }
          }
        });

        const drawButton = () => {
          const host = hostRef.current;
          if (!host || !window.google?.accounts?.id) return;
          host.replaceChildren();
          const width = Math.max(240, Math.min(400, Math.floor(host.clientWidth || 360)));
          window.google.accounts.id.renderButton(host, {
            type: "standard",
            theme: "outline",
            size: "large",
            shape: "pill",
            text: "continue_with",
            width,
            locale: localeRef.current
          });
        };

        drawButton();
        observer = new ResizeObserver(drawButton);
        observer.observe(hostRef.current);
      } catch {
        if (alive) setAvailable(false);
      }
    };

    void render();
    return () => {
      alive = false;
      observer?.disconnect();
    };
    // GIS faqat komponent ochilganda bir marta tayyorlanadi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!available) return null;

  return (
    <div className="authGoogleButtonWrap" aria-busy={busy}>
      <div ref={hostRef} className="authGoogleButtonHost" />
      {busy ? (
        <div className="authGoogleBusy" aria-live="polite">
          <Loader2 className="lucide authTelegramSpin" aria-hidden="true" />
          <span>{t("common.loading")}</span>
        </div>
      ) : null}
    </div>
  );
}
