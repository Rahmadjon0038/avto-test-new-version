"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Eye, EyeOff, KeyRound, Loader2, Send } from "lucide-react";
import toast from "react-hot-toast";
import { useSiteLanguage } from "@/app/site-language-provider";
import { jsonOrError } from "@/lib/api-authed";

const API = "/api/auth/password-reset/telegram";
const POLL_INTERVAL_MS = 2000;

// "Parolni unutdingizmi?": raqam Telegram botda tasdiqlanadi, keyin yangi parol shu yerda qo'yiladi.
export default function PasswordResetForm({
  onSuccess,
  onBack,
  onContactAdmin
}: {
  onSuccess: (data: any) => void;
  onBack: () => void;
  onContactAdmin: () => void;
}) {
  const { t } = useSiteLanguage();
  const [state, setState] = useState("");
  const [authUrl, setAuthUrl] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const inFlightRef = useRef(false);
  const waiting = Boolean(state) && !phone;

  function restart(message?: string) {
    setState("");
    setPhone("");
    if (message) toast.error(message);
  }

  useEffect(() => {
    if (!waiting) return;
    let alive = true;
    const poll = async () => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      try {
        const res = await fetch(`${API}/status?state=${encodeURIComponent(state)}`, { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!alive) return;
        if (data?.status === "verified") setPhone(String(data.phone || ""));
        // 410: so'rov eskirgan yoki bot raqamni qabul qilmadi.
        else if (res.status === 410) restart(data?.error);
      } catch {
        // Tarmoq xatosi: keyingi urinishda qayta so'raymiz.
      } finally {
        inFlightRef.current = false;
      }
    };
    const timer = setInterval(() => void poll(), POLL_INTERVAL_MS);
    const onVisible = () => {
      if (!document.hidden) void poll();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [state, waiting]);

  async function start() {
    if (busy) return;
    // Oyna bosish paytining o'zida ochiladi (so'rovdan keyin ochilsa brauzer bloklaydi), manzil keyin qo'yiladi.
    const popup = window.open("about:blank", "_blank");
    setBusy(true);
    try {
      const data = await jsonOrError(
        await fetch(`${API}/start`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ source: "web" })
        })
      );
      if (!data?.state || !data?.authUrl) throw new Error(t("common.error"));
      if (popup) popup.location.href = String(data.authUrl);
      setAuthUrl(String(data.authUrl));
      setState(String(data.state));
    } catch (error: any) {
      popup?.close();
      toast.error(error?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    const next = password.trim();
    if (next.length < 6) return void toast.error(t("auth.passwordTooShort"));
    if (next !== confirm.trim()) return void toast.error(t("auth.resetMismatch"));
    setBusy(true);
    try {
      const res = await fetch(`${API}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state, newPassword: next })
      });
      if (res.status === 410) return restart((await res.json().catch(() => ({})))?.error);
      onSuccess(await jsonOrError(res));
    } catch (error: any) {
      toast.error(error?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  const backButton = (
    <button className="authForgotBtn authResetBack" type="button" onClick={onBack}>
      {t("auth.resetBack")}
    </button>
  );

  if (phone) {
    return (
      <form className="formGrid authForm" onSubmit={save}>
        <div className="authResetDone">
          <Check className="lucide" aria-hidden="true" />
          <span>
            {t("auth.resetVerified")} {phone}
          </span>
        </div>
        {[
          { label: t("auth.resetNew"), value: password, onChange: setPassword },
          { label: t("auth.confirmPassword"), value: confirm, onChange: setConfirm }
        ].map((field) => (
          <div key={field.label}>
            <div className="fieldLabel">{field.label}</div>
            <div className="inputGroup authInputGroup">
              <span className="inputAddon">
                <KeyRound className="lucide" aria-hidden="true" />
              </span>
              <input
                className="input inputField"
                type={showPass ? "text" : "password"}
                autoComplete="new-password"
                aria-label={field.label}
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
              />
              <button className="inputIconBtn" type="button" onClick={() => setShowPass((v) => !v)} aria-label={showPass ? t("profile.hidePassword") : t("profile.showPassword")}>
                {showPass ? <EyeOff className="lucide" aria-hidden="true" /> : <Eye className="lucide" aria-hidden="true" />}
              </button>
            </div>
          </div>
        ))}
        <button className="btn btn-primary authSubmitBtn" type="submit" disabled={busy}>
          {t("auth.resetSave")}
        </button>
      </form>
    );
  }

  return (
    <div className="authTelegramBlock">
      {waiting ? (
        <div className="authTelegramWaiting">
          <Loader2 className="lucide authTelegramSpin" aria-hidden="true" />
          <div className="authTelegramWaitingTitle">{t("auth.telegramWaiting")}</div>
          <p className="authTelegramWaitingText">{t("auth.resetWaitingHint")}</p>
          <a className="authTelegramBtn" href={authUrl} target="_blank" rel="noopener noreferrer">
            <Send className="lucide" aria-hidden="true" />
            {t("auth.telegramOpen")}
          </a>
          <button className="btn btn-ghost" type="button" onClick={() => restart()}>
            {t("auth.telegramCancel")}
          </button>
        </div>
      ) : (
        <>
          <p className="authLoginHint">{t("auth.resetIntro")}</p>
          <button className="authTelegramBtn" type="button" onClick={() => void start()} disabled={busy}>
            <Send className="lucide" aria-hidden="true" />
            {t("auth.resetVerify")}
          </button>
          <button className="btn btn-ghost" type="button" onClick={onContactAdmin}>
            {t("auth.resetOtherNumber")}
          </button>
        </>
      )}
      {backButton}
    </div>
  );
}
