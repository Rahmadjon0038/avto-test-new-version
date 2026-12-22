"use client";

import { useEffect, useState } from "react";
import { FileText, Volume2, X } from "lucide-react";
import { useSiteLanguage } from "@/app/site-language-provider";
import { ExplanationPlayer } from "@/app/ui/explanation-player";
import { MarkdownText } from "@/lib/markdown-text";
import { resolveQuestionAudio } from "@/lib/question-audio";

type ExplanationActionsProps = {
  explanation?: string;
  audio?: string;
  // Modal ochilganda chaqiriladi: masalan, keyingi savolga avtomatik o‘tishni to‘xtatish uchun.
  onOpen?: () => void;
};

// "📌 Qoida: …" kabi belgi bilan boshlangan qatorning sarlavhasi qalin chiqadi: ko‘z tez topadi.
function boldLabels(text: string) {
  return text.replace(/^((?:\p{Extended_Pictographic}\uFE0F?)\s*[^:*\n]{2,40}:)/gmu, "**$1**");
}

// Javob variantlari ostidagi "Matnli izoh" va "Ovozli izoh" tugmalari. Izoh uzun bo‘lsa ham
// sahifa cho‘zilib ketmasligi uchun u modalda ochiladi.
export function ExplanationActions({ explanation, audio, onOpen }: ExplanationActionsProps) {
  const { t } = useSiteLanguage();
  const [open, setOpen] = useState<"text" | "audio" | null>(null);
  const text = String(explanation || "").trim();
  const audioSrc = resolveQuestionAudio(audio);

  useEffect(() => {
    if (!open) return;
    // Modal ochiq turganda sahifadagi klaviatura buyruqlari (F1–F4, strelkalar) ishlamasin.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
      else if (/^F\d{1,2}$/.test(event.key)) event.preventDefault();
      else if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.stopPropagation();
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  if (!text && !audioSrc) return null;

  function show(kind: "text" | "audio") {
    onOpen?.();
    setOpen(kind);
  }

  const title = open === "audio" ? t("public.explanationAudio") : t("public.explanationText");

  return (
    <div className="izohActions">
      {text ? (
        <button className="izohButton" type="button" onClick={() => show("text")}>
          <FileText className="lucide" aria-hidden="true" />
          {t("public.explanationText")}
        </button>
      ) : null}
      {audioSrc ? (
        <button className="izohButton" type="button" onClick={() => show("audio")}>
          <Volume2 className="lucide" aria-hidden="true" />
          {t("public.explanationAudio")}
        </button>
      ) : null}

      {open ? (
        <>
          <div className="modalOverlay" onClick={() => setOpen(null)} />
          <div className={`izohModal ${open === "text" ? "izohModalText" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
            <div className="modalHeader">
              <div className="modalTitle">{title}</div>
              <button className="izohClose" type="button" onClick={() => setOpen(null)} aria-label={t("common.close")} autoFocus={open === "text"}>
                <X className="lucide" aria-hidden="true" />
              </button>
            </div>
            <div className="izohModalBody">
              {open === "text" ? (
                <MarkdownText text={boldLabels(text)} />
              ) : (
                <ExplanationPlayer src={audioSrc} />
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
