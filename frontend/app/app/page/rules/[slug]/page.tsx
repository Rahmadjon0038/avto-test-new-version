"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, List, Minus, Plus, Search, X, ZoomIn } from "lucide-react";
import { useSiteLanguage } from "@/app/site-language-provider";
import {
  RuleParts,
  blockAnchor,
  blockText,
  buildAnchorIndex,
  normalizeSearch,
  readSet,
  signBigUrl,
  signThumbUrl,
  toLang,
  useRules,
  writeLast,
  writeSet,
  type RuleBlock
} from "../rules-data";

const FONT_KEY = "topshirdi_rules_font_v1";

function flash(anchor: string) {
  const el = document.getElementById(anchor);
  if (!el) return false;
  el.scrollIntoView({ block: "center", behavior: "smooth" });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
  return true;
}

export default function RuleSectionPage() {
  const router = useRouter();
  const params = useParams<{ slug: string }>();
  const slug = String(params.slug || "");
  const { t, language } = useSiteLanguage();
  const lang = toLang(language);
  const rulesQuery = useRules(lang);
  const data = rulesQuery.data;
  const anchors = useMemo(() => buildAnchorIndex(data), [data]);
  const index = data ? data.sections.findIndex((section) => section.slug === slug) : -1;
  const section = index >= 0 && data ? data.sections[index] : null;
  const prev = data && index > 0 ? data.sections[index - 1] : null;
  const next = data && index >= 0 && index < data.sections.length - 1 ? data.sections[index + 1] : null;

  const [read, setRead] = useState<Set<string>>(new Set());
  const [font, setFont] = useState(16);
  const [tocOpen, setTocOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = normalizeSearch(query);
    if (!data || q.length < 2) return [];
    const found: Array<{ slug: string; anchor: string; section: string; text: string; at: number; here: boolean }> = [];
    for (const item of data.sections) {
      item.blocks.forEach((block, blockIndex) => {
        if (block.k === "amend" || found.length >= 60) return;
        const text = blockText(block);
        const at = normalizeSearch(text).indexOf(q);
        if (at >= 0) {
          found.push({
            slug: item.slug,
            anchor: blockAnchor(block, blockIndex),
            section: `${item.num ? `${item.num}. ` : ""}${item.title}`,
            text,
            at,
            here: item.slug === slug
          });
        }
      });
    }
    // Avval shu bo'limdagi natijalar.
    return found.sort((a, b) => Number(b.here) - Number(a.here));
  }, [data, query, slug]);

  const openResult = (item: { slug: string; anchor: string }) => {
    setSearchOpen(false);
    if (item.slug === slug) flash(item.anchor);
    else router.push(`/app/page/rules/${item.slug}#${item.anchor}`);
  };

  useEffect(() => {
    setRead(readSet());
    try {
      const saved = Number(window.localStorage.getItem(FONT_KEY));
      if (saved >= 13 && saved <= 22) setFont(saved);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!section) return;
    writeLast(section.slug);
    setTocOpen(false);
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash) window.setTimeout(() => flash(hash), 120);
    else window.scrollTo({ top: 0 });
  }, [section]);

  // Kattalashtirib ko'rish uchun: shu bo'limdagi rasmli belgilar.
  const zoomItems = useMemo(() => (section ? section.blocks.filter((block) => block.k === "sign" && block.img?.length) : []), [section]);
  const zoomItem = zoomIndex !== null ? zoomItems[zoomIndex] : null;
  const bigImage = (name: string) => (data?.imgBase ? signBigUrl(data.imgBase, name) : signThumbUrl(name));

  useEffect(() => setZoomIndex(null), [section]);
  useEffect(() => {
    if (zoomIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomIndex(null);
      if (event.key === "ArrowRight") setZoomIndex((value) => (value === null ? value : Math.min(zoomItems.length - 1, value + 1)));
      if (event.key === "ArrowLeft") setZoomIndex((value) => (value === null ? value : Math.max(0, value - 1)));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomIndex, zoomItems.length]);

  const changeFont = (delta: number) => {
    setFont((value) => {
      const nextValue = Math.min(22, Math.max(13, value + delta));
      try {
        window.localStorage.setItem(FONT_KEY, String(nextValue));
      } catch {
        /* ignore */
      }
      return nextValue;
    });
  };

  const markRead = (value: boolean) => {
    setRead((current) => {
      const copy = new Set(current);
      if (value) copy.add(slug);
      else copy.delete(slug);
      writeSet(copy);
      return copy;
    });
  };

  const onRef = useCallback(
    (anchor: string) => {
      const target = anchors.get(anchor);
      if (!target || target === slug) {
        if (!flash(anchor) && target) router.push(`/app/page/rules/${target}#${anchor}`);
        return;
      }
      router.push(`/app/page/rules/${target}#${anchor}`);
    },
    [anchors, router, slug]
  );

  const goNext = () => {
    if (!next) return;
    markRead(true);
    router.push(`/app/page/rules/${next.slug}`);
  };

  const renderBlock = (block: RuleBlock, blockIndex: number) => {
    const anchor = blockAnchor(block, blockIndex);
    if (block.k === "h") {
      return (
        <h3 key={anchor} id={anchor} className="ruleSubheading">
          <RuleParts parts={block.p} onRef={onRef} />
        </h3>
      );
    }
    if (block.k === "amend") {
      return (
        <details key={anchor} id={anchor} className="ruleAmend">
          <summary>{t("rules.amendment")}</summary>
          <p>
            <RuleParts parts={block.p} onRef={onRef} />
          </p>
        </details>
      );
    }
    if (block.k === "table") {
      return (
        <div key={anchor} id={anchor} className="ruleTableWrap">
          <table className="ruleTable">
            <tbody>
              {(block.rows || []).map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>
                      <RuleParts parts={cell} onRef={onRef} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (block.k === "sign") {
      return (
        <div key={anchor} id={anchor} className="ruleBlock ruleSign">
          <button
            type="button"
            className="ruleSignImages ruleSignZoom"
            onClick={() => setZoomIndex(zoomItems.indexOf(block))}
            aria-label={t("rules.zoom")}
            title={t("rules.zoom")}
          >
            {(block.img || []).map((name) => (
              <img key={name} src={signThumbUrl(name)} alt={block.l || ""} width={64} height={64} loading="lazy" decoding="async" />
            ))}
            <span className="ruleZoomBadge">
              <ZoomIn className="lucide" aria-hidden="true" />
            </span>
          </button>
          <p>
            {block.l ? <span className="ruleLabel">{block.l}</span> : null} <RuleParts parts={block.p} onRef={onRef} />
          </p>
        </div>
      );
    }
    return (
      <p key={anchor} id={anchor} className={`ruleBlock rule-${block.k}`}>
        {block.l ? <span className="ruleLabel">{block.l}</span> : null}
        {block.l ? " " : null}
        <RuleParts parts={block.p} onRef={onRef} />
      </p>
    );
  };

  return (
    <section className="view rulesPage rulesReader">
      <div className="rulesReaderBar">
        <button className="btn btn-ghost" type="button" onClick={() => router.push("/app/page/rules")}>
          <ArrowLeft className="lucide" aria-hidden="true" /> {t("rules.contents")}
        </button>
        <div className="rulesReaderTools">
          <button
            type="button"
            className={`cheatTool ${searchOpen ? "active" : ""}`}
            onClick={() => setSearchOpen((value) => !value)}
            aria-label={t("rules.search")}
          >
            <Search className="lucide" aria-hidden="true" />
          </button>
          <button type="button" className="cheatTool rulesTocToggle" onClick={() => setTocOpen((value) => !value)} aria-label={t("rules.contents")}>
            <List className="lucide" aria-hidden="true" />
          </button>
          <button type="button" className="cheatTool" onClick={() => changeFont(-1)} aria-label={t("rules.smaller")}>
            <Minus className="lucide" aria-hidden="true" />
          </button>
          <span className="rulesFont">A</span>
          <button type="button" className="cheatTool" onClick={() => changeFont(1)} aria-label={t("rules.bigger")}>
            <Plus className="lucide" aria-hidden="true" />
          </button>
        </div>
      </div>

      {searchOpen ? (
        <div className="rulesReaderSearch">
          <label className="roadSignsSearch">
            <Search className="lucide" aria-hidden="true" />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setSearchOpen(false);
                if (event.key === "Enter" && results[0]) openResult(results[0]);
              }}
              placeholder={t("rules.search")}
              aria-label={t("rules.search")}
            />
            {query ? (
              <button type="button" className="roadSignsSearchClear" onClick={() => setQuery("")} aria-label={t("roadSigns.close")}>
                <X className="lucide" aria-hidden="true" />
              </button>
            ) : null}
          </label>
          {query.trim().length >= 2 ? (
            <div className="rulesResults rulesReaderResults">
              <div className="muted">{t("rules.found", { n: results.length })}</div>
              {results.map((item) => {
                const q = normalizeSearch(query);
                const start = Math.max(0, item.at - 50);
                const snippet = (start ? "…" : "") + item.text.slice(start, item.at + q.length + 100) + "…";
                return (
                  <button key={`${item.slug}-${item.anchor}`} type="button" className="rulesResult" onClick={() => openResult(item)}>
                    <small>{item.section}</small>
                    <span>{snippet}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}

      {zoomItem ? (
        <div className="ruleZoomOverlay" onClick={() => setZoomIndex(null)} role="dialog" aria-modal="true">
          <div className="ruleZoomBox" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="ruleZoomClose" onClick={() => setZoomIndex(null)} aria-label={t("roadSigns.close")}>
              <X className="lucide" aria-hidden="true" />
            </button>
            <div className="ruleZoomImages">
              {(zoomItem.img || []).map((src) => (
                <img key={src} src={bigImage(src)} alt={zoomItem.l || ""} />
              ))}
            </div>
            <p className="ruleZoomText">
              {zoomItem.l ? <span className="ruleLabel">{zoomItem.l}</span> : null} <RuleParts parts={zoomItem.p} onRef={(anchor) => { setZoomIndex(null); onRef(anchor); }} />
            </p>
            <div className="ruleZoomNav">
              <button type="button" className="cheatTool" disabled={zoomIndex === 0} onClick={() => setZoomIndex((value) => Math.max(0, (value || 0) - 1))}>
                <ChevronLeft className="lucide" aria-hidden="true" /> {t("roadSigns.prev")}
              </button>
              <span className="muted">
                {(zoomIndex || 0) + 1} / {zoomItems.length}
              </span>
              <button
                type="button"
                className="cheatTool"
                disabled={zoomIndex === zoomItems.length - 1}
                onClick={() => setZoomIndex((value) => Math.min(zoomItems.length - 1, (value || 0) + 1))}
              >
                {t("roadSigns.next")} <ChevronRight className="lucide" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {rulesQuery.isLoading ? <div className="card roadSignsEmpty">{t("roadSigns.loading")}</div> : null}
      {data && !section ? <div className="card roadSignsEmpty">{t("roadSigns.noData")}</div> : null}

      {data && section ? (
        <div className="rulesLayout">
          <aside className={`rulesSide ${tocOpen ? "open" : ""}`}>
            {data.sections.map((item, itemIndex) => {
              const showGroup = itemIndex === 0 || data.sections[itemIndex - 1].group !== item.group;
              return (
                <div key={item.slug}>
                  {showGroup ? <div className="rulesSideGroup">{item.groupTitle}</div> : null}
                  <button
                    type="button"
                    className={`rulesSideItem ${item.slug === slug ? "active" : ""} ${read.has(item.slug) ? "read" : ""}`}
                    onClick={() => router.push(`/app/page/rules/${item.slug}`)}
                  >
                    <span className="rulesTocNum">{item.num || "§"}</span>
                    <span>{item.title}</span>
                  </button>
                </div>
              );
            })}
          </aside>

          <article className="rulesArticle" style={{ fontSize: `${font}px` }}>
<header className="rulesHead">
              <span className="rulesHeadMeta">
                {section.groupTitle}
                <span className="rulesHeadStep">
                  {index + 1} / {data.sections.length}
                </span>
              </span>
              <h1 className="rulesArticleTitle">
                {section.num ? <span className="rulesHeadNum">{section.num}.</span> : null} {section.title}
              </h1>
            </header>
            <div className="rulesText">{section.blocks.map(renderBlock)}</div>

            <div className="rulesArticleFoot">
              <button type="button" className={`cheatTool ${read.has(slug) ? "active" : ""}`} onClick={() => markRead(!read.has(slug))}>
                <Check className="lucide" aria-hidden="true" /> {read.has(slug) ? t("rules.read") : t("rules.markRead")}
              </button>
            </div>

            <nav className="cheatPager">
              {prev ? (
                <button type="button" className="cheatPagerBtn" onClick={() => router.push(`/app/page/rules/${prev.slug}`)}>
                  <ChevronLeft className="lucide" aria-hidden="true" />
                  <span>{prev.title}</span>
                </button>
              ) : (
                <span />
              )}
              {next ? (
                <button type="button" className="cheatPagerBtn next" onClick={goNext}>
                  <span>{next.title}</span>
                  <ChevronRight className="lucide" aria-hidden="true" />
                </button>
              ) : null}
            </nav>
            <p className="finesNote">{t("rules.source")}</p>
          </article>

        </div>
      ) : null}
    </section>
  );
}
