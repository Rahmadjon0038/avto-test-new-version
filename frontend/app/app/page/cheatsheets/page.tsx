"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Search, X } from "lucide-react";
import { useSiteLanguage } from "@/app/site-language-provider";
import { CheatValue } from "./cheat-value";
import { SHEETS, SHEET_ICONS, TONE_COLORS, normalizeSearch, readLearned, rowCount, rowText, toLang } from "./cheatsheets-data";

export default function CheatsheetsPage() {
  const router = useRouter();
  const { t, language } = useSiteLanguage();
  const lang = toLang(language);
  const [learned, setLearned] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");

  useEffect(() => setLearned(readLearned()), []);

  const results = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) return [];
    const found: Array<{ slug: string; color: string; sheetTitle: string; row: (typeof SHEETS)[number]["groups"][number]["rows"][number] }> = [];
    for (const sheet of SHEETS) {
      for (const group of sheet.groups) {
        for (const row of group.rows) {
          if (normalizeSearch(rowText(row, lang)).includes(q)) {
            found.push({ slug: sheet.slug, color: TONE_COLORS[sheet.tone] || "#60a5fa", sheetTitle: sheet.title[lang], row });
          }
        }
      }
    }
    return found.slice(0, 40);
  }, [query, lang]);

  return (
    <section className="view cheatPage">
      <div className="ticketHeader cheatHeader">
        <button className="btn btn-ghost" type="button" onClick={() => router.push("/app")}>
          <ArrowLeft className="lucide" aria-hidden="true" /> {t("common.back")}
        </button>
        <div className="cheatHeaderTitle">
          <div className="h2" style={{ margin: 0 }}>
            {t("cheats.title")}
          </div>
          <div className="muted">{t("cheats.subtitle")}</div>
        </div>
      </div>

      <label className="roadSignsSearch">
        <Search className="lucide" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("cheats.search")}
          aria-label={t("cheats.search")}
        />
        {query ? (
          <button type="button" className="roadSignsSearchClear" onClick={() => setQuery("")} aria-label={t("roadSigns.close")}>
            <X className="lucide" aria-hidden="true" />
          </button>
        ) : null}
      </label>

      {query ? (
        <div className="cheatResults">
          {!results.length ? <div className="card roadSignsEmpty">{t("cheats.empty")}</div> : null}
          {results.map(({ slug, color, sheetTitle, row }) => (
            <button
              key={row.id}
              type="button"
              className="cheatRow cheatRowLink"
              style={{ ["--tone" as any]: color }}
              onClick={() => router.push(`/app/page/cheatsheets/${slug}#${encodeURIComponent(row.id)}`)}
            >
              <CheatValue row={row} lang={lang} />
              <div className="cheatRowBody">
                <div className="cheatLabel">{row.label[lang]}</div>
                {row.note[lang] ? <div className="cheatNote">{row.note[lang]}</div> : null}
                <div className="cheatFrom">{sheetTitle}</div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="cheatGrid">
          {SHEETS.map((sheet) => {
            const Icon = SHEET_ICONS[sheet.slug];
            const color = TONE_COLORS[sheet.tone] || "#60a5fa";
            const total = rowCount(sheet);
            const done = sheet.groups.reduce((sum, group) => sum + group.rows.filter((row) => learned.has(row.id)).length, 0);
            const percent = total ? Math.round((done / total) * 100) : 0;
            return (
              <button
                key={sheet.slug}
                type="button"
                className="cheatCard"
                style={{ ["--tone" as any]: color }}
                onClick={() => router.push(`/app/page/cheatsheets/${sheet.slug}`)}
              >
                <span className="cheatCardIcon">{Icon ? <Icon className="lucide" aria-hidden="true" /> : null}</span>
                <span className="cheatCardText">
                  <span className="cheatCardTitle">
                    {sheet.title[lang]}
                    {percent === 100 ? <Check className="lucide cheatDone" aria-hidden="true" /> : null}
                  </span>
                  <span className="cheatCardDesc">{sheet.desc[lang]}</span>
                  <span className="cheatCardMeta">
                    <span className="cheatBar">
                      <span style={{ width: `${percent}%` }} />
                    </span>
                    {t("cheats.learnedShort", { done, total })}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
