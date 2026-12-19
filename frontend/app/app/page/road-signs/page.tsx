"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BookOpenCheck, ChevronLeft, ChevronRight, Eye, EyeOff, LayoutGrid, Search, Trophy, TriangleAlert, X } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/app/auth-provider";
import { useSiteLanguage } from "@/app/site-language-provider";
import { jsonOrError } from "@/lib/api-authed";
import { appendLanguageQuery } from "@/lib/site-language";
import { getImageVariants, resolveQuestionImage } from "@/lib/question-image";
import { signListImage } from "@/lib/sign-thumbs";
import SignQuiz from "./sign-quiz";

type Mode = "browse" | "memorize" | "quiz";
const COLS_KEY = "topshirdi_road_signs_cols_v1";

type SignGroup = { key: string; title: string };
type RoadSign = { id: number; code: string; group: string; name: string; description: string; image: string };

// Kartochkada belgi ~150 px, oynada ~320 px: kichik (480 px) variant yetarli, katta ekranda m.
const CARD_SIZES = "(max-width: 600px) 30vw, 140px";
const MODAL_SIZES = "(max-width: 600px) 80vw, 360px";

function SignImage({ url, alt, sizes, eager = false }: { url: string; alt: string; sizes: string; eager?: boolean }) {
  const variants = getImageVariants(url);
  if (!url) return null;
  // Kartochkalarda kichik nusxa (~3 KB), oynada (eager) esa katta variantlar.
  const list = !eager ? signListImage(url, variants ? variants.s : null) : null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={list ? list.src : variants ? variants.s : resolveQuestionImage(url)}
      srcSet={list ? list.srcSet : variants ? variants.srcSet : undefined}
      sizes={list ? (list.srcSet ? sizes : undefined) : variants ? sizes : undefined}
      width={192}
      height={192}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[‘’ʻʼ`´']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export default function RoadSignsPage() {
  const router = useRouter();
  const { authFetch, authReady } = useAuth();
  const { t, language } = useSiteLanguage();
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<string>("");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode>("browse");
  // Bir qatordagi belgilar soni (katta ekranda 4/6/8; telefonda 2/3/4). Tanlov brauzerda eslab qolinadi.
  const [cols, setCols] = useState<4 | 6 | 8>(8);
  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(COLS_KEY));
      if (saved === 4 || saved === 6 || saved === 8) setCols(saved);
    } catch {
      // localStorage yopiq bo'lsa — standart 8
    }
  }, []);
  const changeCols = (value: 4 | 6 | 8) => {
    setCols(value);
    try {
      window.localStorage.setItem(COLS_KEY, String(value));
    } catch {
      // e'tiborsiz
    }
  };
  // Yodlash rejimida ochilgan belgilar (id lar).
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  const signsQuery = useQuery({
    queryKey: ["road-signs", language],
    enabled: authReady,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const res = await authFetch(appendLanguageQuery("/api/road-signs", language));
      const data = await jsonOrError(res);
      return {
        groups: (Array.isArray(data.groups) ? data.groups : []) as SignGroup[],
        signs: (Array.isArray(data.signs) ? data.signs : []) as RoadSign[]
      };
    }
  });

  useEffect(() => {
    if (signsQuery.error) toast.error((signsQuery.error as any)?.message || t("common.error"));
  }, [signsQuery.error, t]);

  const groups = signsQuery.data?.groups || [];
  const allSigns = signsQuery.data?.signs || [];

  // Qidiruv: raqam boshidan (1.1 -> 1.1, 1.10, 1.11...) yoki nom ichidan.
  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return allSigns;
    return allSigns.filter((sign) => sign.code.startsWith(q) || normalize(sign.name).includes(q));
  }, [allSigns, query]);

  const visibleGroups = useMemo(
    () =>
      groups
        .map((group) => ({ ...group, signs: filtered.filter((sign) => sign.group === group.key) }))
        .filter((group) => group.signs.length > 0),
    [groups, filtered]
  );

  // Oynadagi oldingi/keyingi tugmalari ko'rinib turgan (filtrlangan) ro'yxat bo'yicha yuradi.
  const flat = useMemo(() => visibleGroups.flatMap((group) => group.signs), [visibleGroups]);
  const opened = openIndex !== null ? flat[openIndex] : null;

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (delta: number) => setOpenIndex((current) => (current === null || !flat.length ? current : (current + delta + flat.length) % flat.length)),
    [flat.length]
  );

  useEffect(() => {
    if (openIndex === null) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, close, step]);

  // Qaysi guruh ekranda ekanini kuzatib, yuqoridagi tablarni belgilaymiz.
  useEffect(() => {
    if (!visibleGroups.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveGroup(String((visible[0].target as HTMLElement).dataset.group || ""));
      },
      { rootMargin: "-120px 0px -60% 0px" }
    );
    visibleGroups.forEach((group) => {
      const element = sectionRefs.current[group.key];
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [visibleGroups]);

  function jumpTo(groupKey: string) {
    setActiveGroup(groupKey);
    sectionRefs.current[groupKey]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section className="view roadSignsPage">
      <div className="ticketHeader roadSignsHeader">
        <button className="btn btn-ghost" type="button" onClick={() => router.push("/app")}>
          <ArrowLeft className="lucide" aria-hidden="true" /> {t("common.back")}
        </button>
        {allSigns.length ? (
          <div className="roadSignsModes" role="tablist" aria-label={t("roadSigns.title")}>
            {(
              [
                { key: "browse", icon: <LayoutGrid className="lucide" aria-hidden="true" />, label: t("roadSigns.modeBrowse") },
                { key: "memorize", icon: <BookOpenCheck className="lucide" aria-hidden="true" />, label: t("roadSigns.modeMemorize") },
                { key: "quiz", icon: <Trophy className="lucide" aria-hidden="true" />, label: t("roadSigns.modeQuiz") }
              ] as Array<{ key: Mode; icon: React.ReactNode; label: string }>
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={mode === item.key}
                className={`roadSignsMode ${mode === item.key ? "active" : ""}`}
                onClick={() => {
                  setMode(item.key);
                  setOpenIndex(null);
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        ) : null}
        <div className="roadSignsHeaderTitle">
          <div className="h2" style={{ margin: 0 }}>
            {t("roadSigns.title")}
          </div>
          {allSigns.length ? <div className="muted">{t("roadSigns.count", { n: filtered.length })}</div> : null}
        </div>
      </div>


      {mode === "quiz" ? <SignQuiz signs={allSigns} groups={groups} t={t} /> : null}

      {mode !== "quiz" ? (
      <div className="roadSignsToolbar">
        <div className="roadSignsSearchRow">
        <label className="roadSignsSearch">
          <Search className="lucide" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("roadSigns.search")}
            aria-label={t("roadSigns.search")}
          />
          {query ? (
            <button type="button" className="roadSignsSearchClear" onClick={() => setQuery("")} aria-label={t("roadSigns.close")}>
              <X className="lucide" aria-hidden="true" />
            </button>
          ) : null}
        </label>
          <div className="roadSignsCols" role="group" aria-label={t("roadSigns.gridLabel")}>
            <LayoutGrid className="lucide" aria-hidden="true" />
            {([4, 6, 8] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={`roadSignsColsBtn ${cols === value ? "active" : ""}`}
                onClick={() => changeCols(value)}
                aria-pressed={cols === value}
                title={`${t("roadSigns.gridLabel")}: ${value}`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
        {visibleGroups.length > 1 ? (
          <nav className="roadSignsTabs" aria-label={t("roadSigns.title")}>
            {visibleGroups.map((group) => (
              <button
                key={group.key}
                type="button"
                className={`roadSignsTab ${activeGroup === group.key ? "active" : ""}`}
                onClick={() => jumpTo(group.key)}
              >
                {group.title}
                <span className="roadSignsTabCount">{group.signs.length}</span>
              </button>
            ))}
          </nav>
        ) : null}
        {mode === "memorize" ? (
          <div className="roadSignsMemorizeBar">
            <span className="roadSignsMemorizeCount">{t("roadSigns.revealed", { n: flat.filter((sign) => revealed.has(sign.id)).length, total: flat.length })}</span>
            {flat.length > 0 && flat.every((sign) => revealed.has(sign.id)) ? (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRevealed(new Set())}>
                <EyeOff className="lucide" aria-hidden="true" /> {t("roadSigns.hideNames")}
              </button>
            ) : (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRevealed(new Set(flat.map((sign) => sign.id)))}>
                <Eye className="lucide" aria-hidden="true" /> {t("roadSigns.showNames")}
              </button>
            )}
          </div>
        ) : null}
      </div>
      ) : null}

      {signsQuery.isLoading ? <div className="card roadSignsEmpty">{t("roadSigns.loading")}</div> : null}
      {!signsQuery.isLoading && !allSigns.length ? (
        <div className="card roadSignsEmpty">
          <TriangleAlert className="lucide" aria-hidden="true" /> {t("roadSigns.noData")}
        </div>
      ) : null}
      {mode !== "quiz" && allSigns.length && !filtered.length ? <div className="card roadSignsEmpty">{t("roadSigns.empty")}</div> : null}

      {mode !== "quiz" && visibleGroups.map((group) => (
        <section
          key={group.key}
          className="roadSignsSection"
          data-group={group.key}
          ref={(element) => {
            sectionRefs.current[group.key] = element;
          }}
        >
          <h2 className="roadSignsSectionTitle">{group.title}</h2>
          <div className="roadSignsGrid" data-cols={cols}>
            {group.signs.map((sign) => (
              <button
                key={sign.id}
                type="button"
                className={`roadSignCard ${mode === "memorize" ? (revealed.has(sign.id) ? "memoOpen" : "memoClosed") : ""}`}
                title={mode === "memorize" && !revealed.has(sign.id) ? undefined : sign.name}
                onClick={() => {
                  if (mode === "memorize") {
                    setRevealed((prev) => {
                      const nextSet = new Set(prev);
                      if (nextSet.has(sign.id)) nextSet.delete(sign.id);
                      else nextSet.add(sign.id);
                      return nextSet;
                    });
                    return;
                  }
                  setOpenIndex(flat.findIndex((item) => item.id === sign.id));
                }}
              >
                <span className="roadSignImage">
                  {sign.image ? <SignImage url={sign.image} alt={sign.name} sizes={CARD_SIZES} /> : <span className="muted">{t("roadSigns.noImage")}</span>}
                </span>
                <span className="roadSignCode">{sign.code}</span>
                {mode === "memorize" && !revealed.has(sign.id) ? (
                  <span className="roadSignName roadSignNameHidden" aria-label={t("roadSigns.tapToReveal")}>?</span>
                ) : (
                  <span className="roadSignName">{sign.name}</span>
                )}
              </button>
            ))}
          </div>
        </section>
      ))}

      {opened ? (
        <div className="modalOverlay roadSignModalOverlay" role="presentation" onClick={close}>
          <div className="modal roadSignModal" role="dialog" aria-modal="true" aria-label={opened.name} onClick={(event) => event.stopPropagation()}>
            <div className="roadSignModalHead">
              <span className="roadSignModalCode">{opened.code}</span>
              <span className="roadSignModalTitle">{opened.name}</span>
              <button type="button" className="iconBtn" onClick={close} aria-label={t("roadSigns.close")}>
                <X className="lucide" aria-hidden="true" />
              </button>
            </div>
            <div className="roadSignModalImage">
              {opened.image ? <SignImage key={opened.id} url={opened.image} alt={opened.name} sizes={MODAL_SIZES} eager /> : <span className="muted">{t("roadSigns.noImage")}</span>}
            </div>
            {opened.description ? <p className="roadSignModalDesc">{opened.description}</p> : null}
            <div className="roadSignModalNav">
              <button type="button" className="btn btn-ghost" onClick={() => step(-1)} aria-label={t("roadSigns.prev")}>
                <ChevronLeft className="lucide" aria-hidden="true" />
              </button>
              <span className="muted">
                {(openIndex ?? 0) + 1} / {flat.length}
              </span>
              <button type="button" className="btn btn-ghost" onClick={() => step(1)} aria-label={t("roadSigns.next")}>
                <ChevronRight className="lucide" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
