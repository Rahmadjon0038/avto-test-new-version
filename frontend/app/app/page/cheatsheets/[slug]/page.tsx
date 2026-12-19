"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Eye, EyeOff, Lightbulb, RotateCcw } from "lucide-react";
import { useSiteLanguage } from "@/app/site-language-provider";
import { CheatValue } from "../cheat-value";
import { SHEETS, SHEET_ICONS, TONE_COLORS, readLearned, rowCount, toLang, writeLearned } from "../cheatsheets-data";

export default function CheatSheetPage() {
  const router = useRouter();
  const params = useParams<{ slug: string }>();
  const { t, language } = useSiteLanguage();
  const lang = toLang(language);
  const index = SHEETS.findIndex((sheet) => sheet.slug === String(params.slug || ""));
  const sheet = index >= 0 ? SHEETS[index] : null;

  const [learned, setLearned] = useState<Set<string>>(new Set());
  const [hideValues, setHideValues] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  useEffect(() => setLearned(readLearned()), []);
  useEffect(() => {
    setRevealed(new Set());
    window.scrollTo({ top: 0 });
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash) {
      window.setTimeout(() => {
        const el = document.getElementById(`cheat-${hash}`);
        if (el) {
          el.scrollIntoView({ block: "center" });
          el.classList.add("flash");
        }
      }, 80);
    }
  }, [params.slug]);

  const total = sheet ? rowCount(sheet) : 0;
  const done = useMemo(
    () => (sheet ? sheet.groups.reduce((sum, group) => sum + group.rows.filter((row) => learned.has(row.id)).length, 0) : 0),
    [sheet, learned]
  );

  if (!sheet) {
    return (
      <section className="view cheatPage">
        <button className="btn btn-ghost" type="button" onClick={() => router.push("/app/page/cheatsheets")}>
          <ArrowLeft className="lucide" aria-hidden="true" /> {t("common.back")}
        </button>
        <div className="card roadSignsEmpty">{t("cheats.empty")}</div>
      </section>
    );
  }

  const Icon = SHEET_ICONS[sheet.slug];
  const color = TONE_COLORS[sheet.tone] || "#60a5fa";
  const percent = total ? Math.round((done / total) * 100) : 0;
  const prev = index > 0 ? SHEETS[index - 1] : null;
  const next = index < SHEETS.length - 1 ? SHEETS[index + 1] : null;

  const toggleLearned = (id: string) => {
    setLearned((current) => {
      const copy = new Set(current);
      if (copy.has(id)) copy.delete(id);
      else copy.add(id);
      writeLearned(copy);
      return copy;
    });
  };

  const resetSheet = () => {
    setLearned((current) => {
      const copy = new Set(current);
      sheet.groups.forEach((group) => group.rows.forEach((row) => copy.delete(row.id)));
      writeLearned(copy);
      return copy;
    });
    setRevealed(new Set());
  };

  return (
    <section className="view cheatPage" style={{ ["--tone" as any]: color }}>
      <div className="ticketHeader cheatHeader">
        <button className="btn btn-ghost" type="button" onClick={() => router.push("/app/page/cheatsheets")}>
          <ArrowLeft className="lucide" aria-hidden="true" /> {t("cheats.all")}
        </button>
      </div>

      <div className="cheatHero">
        <span className="cheatCardIcon lg">{Icon ? <Icon className="lucide" aria-hidden="true" /> : null}</span>
        <div>
          <h1 className="cheatHeroTitle">{sheet.title[lang]}</h1>
          <p className="muted">{sheet.desc[lang]}</p>
        </div>
      </div>

      <div className="cheatProgress">
        <span className="cheatBar">
          <span style={{ width: `${percent}%` }} />
        </span>
        <span>{t("cheats.learned", { done, total })}</span>
      </div>

      <div className="cheatTools">
        <button
          type="button"
          className={`cheatTool ${hideValues ? "active" : ""}`}
          onClick={() => {
            setHideValues((value) => !value);
            setRevealed(new Set());
          }}
        >
          {hideValues ? <Eye className="lucide" aria-hidden="true" /> : <EyeOff className="lucide" aria-hidden="true" />}
          {hideValues ? t("cheats.showValues") : t("cheats.hideValues")}
        </button>
        {done > 0 ? (
          <button type="button" className="cheatTool" onClick={resetSheet}>
            <RotateCcw className="lucide" aria-hidden="true" /> {t("cheats.reset")}
          </button>
        ) : null}
      </div>
      {hideValues ? <p className="cheatHint">{t("cheats.hideHint")}</p> : null}

      {sheet.groups.map((group) => (
        <section key={group.id} className="cheatGroup">
          <h2 className="cheatGroupTitle">{group.title[lang]}</h2>
          <div className="cheatRows">
            {group.rows.map((row) => {
              const isLearned = learned.has(row.id);
              const hidden = hideValues && !revealed.has(row.id);
              return (
                <div key={row.id} id={`cheat-${row.id}`} className={`cheatRow ${isLearned ? "learned" : ""}`}>
                  <CheatValue
                    row={row}
                    lang={lang}
                    hidden={hidden}
                    onReveal={() => setRevealed((current) => new Set(current).add(row.id))}
                  />
                  <div className="cheatRowBody">
                    <div className="cheatLabel">{row.label[lang]}</div>
                    {row.note[lang] ? <div className="cheatNote">{row.note[lang]}</div> : null}
                    {row.refs.length ? (
                      <div className="cheatRefs">
                        {row.refs.map((ref, refIndex) => (
                          <span key={refIndex} className="cheatRef">
                            {ref[lang]}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className={`cheatCheck ${isLearned ? "on" : ""}`}
                    onClick={() => toggleLearned(row.id)}
                    aria-pressed={isLearned}
                    title={isLearned ? t("cheats.unmark") : t("cheats.mark")}
                    aria-label={isLearned ? t("cheats.unmark") : t("cheats.mark")}
                  >
                    <Check className="lucide" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {sheet.tip.body[lang] ? (
        <aside className="cheatTip">
          <Lightbulb className="lucide" aria-hidden="true" />
          <div>
            <b>{sheet.tip.title[lang]}</b>
            <p>{sheet.tip.body[lang]}</p>
          </div>
        </aside>
      ) : null}

      {sheet.source[lang] ? <p className="finesNote">{sheet.source[lang]}</p> : null}

      <nav className="cheatPager">
        {prev ? (
          <button type="button" className="cheatPagerBtn" onClick={() => router.push(`/app/page/cheatsheets/${prev.slug}`)}>
            <ChevronLeft className="lucide" aria-hidden="true" />
            <span>{prev.title[lang]}</span>
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button type="button" className="cheatPagerBtn next" onClick={() => router.push(`/app/page/cheatsheets/${next.slug}`)}>
            <span>{next.title[lang]}</span>
            <ChevronRight className="lucide" aria-hidden="true" />
          </button>
        ) : null}
      </nav>
    </section>
  );
}
