"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, KeyRound, Phone, UserRound, X } from "lucide-react";
import toast from "react-hot-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/app/auth-provider";
import { clearUserScopedCaches } from "@/lib/content-db";
import { clearPersisted } from "@/lib/persisted-cache";
import { useSiteLanguage } from "@/app/site-language-provider";
import { jsonOrError } from "@/lib/api-authed";
import GoogleLoginButton from "./google-login-button";
import TelegramLoginButton from "./telegram-login-button";
import PasswordResetForm from "./password-reset-form";

// Ilovadagi tartib: avval kirish usullari, keyin (tanlansa) telefon formasi, yangi raqam bo'lsa ism.
type View = "methods" | "phone" | "name";

function formatUzLocalPhone(value: string) {
  const digits = normalizeUzLocalDigits(value);
  const p1 = digits.slice(0, 2);
  const p2 = digits.slice(2, 5);
  const p3 = digits.slice(5, 7);
  const p4 = digits.slice(7, 9);
  const parts = [];
  if (p1) parts.push(p1);
  if (p2) parts.push(p2);
  if (p3) parts.push(p3);
  if (p4) parts.push(p4);
  return parts.join("-");
}

function normalizeUzLocalDigits(value: string) {
  const digits = String(value || "").replace(/\D/g, "");
  if (!digits) return "";
  // 998 faqat 9 tadan ortiq raqam bo'lsa davlat kodi: "99 8.." bilan boshlanadigan raqamlar ham bor.
  const local = digits.length > 9 && digits.startsWith("998") ? digits.slice(3) : digits;
  return local.slice(0, 9);
}

export default function PublicAuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { setAccessToken, setUser } = useAuth();
  const { t } = useSiteLanguage();
  const [view, setView] = useState<View>("methods");
  const [phoneLocal, setPhoneLocal] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [telegramWaiting, setTelegramWaiting] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Bot orqali parol tiklash serverda yoqilganmi. Yo'q bo'lsa adminga yozish qoladi.
  const resetQuery = useQuery({
    queryKey: ["telegram-password-reset"],
    enabled: open,
    queryFn: async () => {
      const data = await jsonOrError(await fetch("/api/auth/telegram/config"));
      return data?.passwordResetEnabled === true;
    }
  });
  const [resetMode, setResetMode] = useState(false);

  // Oyna qayta ochilganda yana usullar ro'yxatidan boshlanadi.
  useEffect(() => {
    if (open) return;
    setResetMode(false);
    setView("methods");
    setTelegramWaiting(false);
    setPassword("");
    setFullName("");
  }, [open]);

  const close = () => {
    onClose();
  };

  async function finishLogin(data: any) {
    if (data?.accessToken) setAccessToken(String(data.accessToken));
    if (data?.user) setUser(data.user);
    toast.success(t("auth.loginSuccess"));
    close();
    // Mehmon profilining keshlari yangi akkauntga o'tib qolmasin, shuning uchun sahifa to'liq qayta yuklanadi.
    clearPersisted();
    await clearUserScopedCaches().catch(() => {});
    window.location.assign(data?.user?.is_admin ? "/admin" : "/app");
  }

  async function postAuth(url: string, payload: Record<string, string>) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  }

  const fullPhone = () => `+998${normalizeUzLocalDigits(phoneLocal)}`;

  const loginMutation = useMutation({
    mutationFn: () => postAuth("/api/auth/login", { phone: fullPhone(), password }),
    onSuccess: ({ ok, status, data }) => {
      if (ok) return void finishLogin(data);
      const message = String(data?.error || "");
      // Server ikki holatni ajratadi: "Oldin ro'yxatdan o'ting" - bu raqamda parolli hisob yo'q.
      if (status === 401 && message.startsWith("Oldin ro")) {
        if (password.length < 6) return void toast.error(t("auth.passwordTooShort"));
        setView("name");
        return;
      }
      toast.error(status === 401 ? t("auth.wrongPassword") : message || t("common.error"));
    },
    onError: (e: any) => toast.error(e?.message || t("common.error"))
  });

  const registerMutation = useMutation({
    mutationFn: () => postAuth("/api/auth/register", { phone: fullPhone(), password, fullName: fullName.trim() }),
    onSuccess: ({ ok, status, data }) => {
      if (ok) return void finishLogin(data);
      // Raqam bor, lekin paroli yo'q: Telegram, Apple yoki Google orqali ochilgan.
      if (status === 409) {
        setView("methods");
        toast.error(t("auth.useTelegram"));
        return;
      }
      toast.error(data?.error || t("common.error"));
    },
    onError: (e: any) => toast.error(e?.message || t("common.error"))
  });

  function openForgotPassword() {
    if (resetQuery.data) setResetMode(true);
    else openForgotTelegram();
  }

  function openForgotTelegram() {
    const phoneDigits = normalizeUzLocalDigits(phoneLocal);
    const phone = phoneDigits.length === 9 ? `+998${phoneDigits}` : "";
    const text = `Salom, men Topshirdi ilovasida parolimni unutdim. Telefon raqamim: ${phone}`;
    const adminUsername = String("Rahmadjonn").replace(/^@/, "");
    window.open(`https://t.me/${encodeURIComponent(adminUsername)}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  function onLogin(e: React.FormEvent) {
    e.preventDefault();
    if (normalizeUzLocalDigits(phoneLocal).length !== 9) return toast.error(t("auth.phoneFormatInvalid"));
    if (!password) return toast.error(t("auth.passwordRequired"));
    loginMutation.mutate();
  }

  function onCreate(e: React.FormEvent) {
    e.preventDefault();
    registerMutation.mutate();
  }

  if (!open) return null;

  const title = resetMode
    ? t("auth.forgotTitle")
    : view === "phone"
      ? t("auth.phoneMethod")
      : view === "name"
        ? t("auth.newTitle")
        : t("auth.loginTitle");

  const terms = (
    <p className="authPrivacyNote">
      {t("auth.termsA")}
      <Link href="/privacy" className="authPrivacyLink">
        {t("auth.termsLink")}
      </Link>
      {t("auth.termsB")}
    </p>
  );

  const backButton = (target: View) => (
    <button className="btn btn-ghost authResetBack" type="button" onClick={() => setView(target)}>
      <ArrowLeft className="lucide" aria-hidden="true" />
      {t("auth.backButton")}
    </button>
  );

  return (
    <div className="authModalOverlay" role="presentation" onClick={close}>
      <div className="authModal" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title" onClick={(event) => event.stopPropagation()}>
        <div className="authModalHeader">
          <div className="authModalTitleWrap">
            <div className="authModalTitle" id="auth-modal-title">
              {title}
            </div>
          </div>
          <button className="btn btn-ghost" type="button" onClick={close} aria-label={t("common.close")}>
            <X className="lucide" aria-hidden="true" />
          </button>
        </div>

        {resetMode ? (
          <PasswordResetForm
            onSuccess={(data) => void finishLogin(data)}
            onBack={() => setResetMode(false)}
            onContactAdmin={openForgotTelegram}
          />
        ) : view === "methods" ? (
          <>
            <div className="authSocialBlock authMethods">
              <TelegramLoginButton
                showDivider={false}
                badge={t("auth.telegramFastest")}
                onWaitingChange={setTelegramWaiting}
                onSuccess={(data) => {
                  void finishLogin(data);
                }}
              />
              {/* Telegram tasdig'i kutilayotganda boshqa usullar yashiriladi. */}
              {telegramWaiting ? null : (
                <>
                  <GoogleLoginButton
                    onSuccess={(data) => {
                      void finishLogin(data);
                    }}
                  />
                  <div className="authDivider">
                    <span>{t("auth.orSocial")}</span>
                  </div>
                  <button className="authPhoneBtn" type="button" onClick={() => setView("phone")}>
                    <Phone className="lucide" aria-hidden="true" />
                    {t("auth.phoneMethod")}
                  </button>
                </>
              )}
            </div>
            {terms}
          </>
        ) : view === "phone" ? (
          <>
            <form className="formGrid authForm" onSubmit={onLogin}>
              <div>
                <div className="fieldLabel">{t("auth.phone")}</div>
                <div className="inputGroup authInputGroup inputPhone noRight">
                  <span className="inputAddon inputAddonText">+998</span>
                  <input
                    name="phone"
                    className="input inputField"
                    placeholder="91-234-56-78"
                    autoComplete="tel"
                    inputMode="tel"
                    autoFocus
                    value={formatUzLocalPhone(phoneLocal)}
                    onChange={(e) => setPhoneLocal(normalizeUzLocalDigits(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <div className="fieldLabel">{t("auth.password")}</div>
                <div className="inputGroup authInputGroup">
                  <span className="inputAddon">
                    <KeyRound className="lucide" aria-hidden="true" />
                  </span>
                  <input
                    name="password"
                    className="input inputField"
                    type={showPass ? "text" : "password"}
                    placeholder={t("auth.password")}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button className="inputIconBtn" type="button" onClick={() => setShowPass((v) => !v)} aria-label={showPass ? t("profile.hidePassword") : t("profile.showPassword")}>
                    {showPass ? <EyeOff className="lucide" aria-hidden="true" /> : <Eye className="lucide" aria-hidden="true" />}
                  </button>
                </div>
              </div>
              <button className="authForgotBtn" type="button" onClick={openForgotPassword}>
                {t("auth.forgotPassword")}
              </button>
              <button className="btn btn-primary authSubmitBtn" type="submit" disabled={loginMutation.isPending}>
                {t("auth.continueButton")}
              </button>
            </form>
            {backButton("methods")}
            {terms}
          </>
        ) : (
          <>
            <p className="authLoginHint">{t("auth.newBody")}</p>
            <form className="formGrid authForm" onSubmit={onCreate}>
              <div>
                <div className="fieldLabel">{t("auth.nameLabel")}</div>
                <div className="inputGroup authInputGroup">
                  <span className="inputAddon">
                    <UserRound className="lucide" aria-hidden="true" />
                  </span>
                  <input name="fullName" className="input inputField" autoComplete="name" autoFocus value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
              </div>
              <button className="btn btn-primary authSubmitBtn" type="submit" disabled={registerMutation.isPending}>
                {t("auth.createButton")}
              </button>
            </form>
            {backButton("phone")}
            {terms}
          </>
        )}
      </div>
    </div>
  );
}
