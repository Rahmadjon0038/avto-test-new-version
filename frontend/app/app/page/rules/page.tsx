"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpenCheck, Check, Search, X } from "lucide-react";
import { useSiteLanguage } from "@/app/site-language-provider";
import { blockAnchor, blockText, normalizeSearch, readLast, readSet, toLang, useRules, type RuleSection } from "./rules-data";

const GROUP_ORDER: RuleSection["group"][] = ["decree", "rules", "signs", "markings", "annex"];

export default function RulesIndexPage() {
  const router = useRouter();
  const { t, language } = useSiteLanguage();
  const lang = toLang(language);
  const rulesQuery = useRules(lang);
  const data = rulesQuery.data;
  const [query, setQuery] = useState("");
  const [read, setRead] = useState<Set<string>>(new Set());
  const [last, setLast] = useState("");

  useEffect(() => {
    setRead(readSet());
    setLast(readLast());
  }, []);

  const groups = useMemo(() => {
    if (!data) return [];
    return GROUP_ORDER.map((key) => {
      const sections = data.sections.filter((section) => section.group === key);
      return { key, title: sections[0]?.groupTitle || "", sections };
    }).filter((group) => group.sections.length);
  }, [data]);

  const results = useMemo(() => {
    const q = normalizeSearch(query);
    if (!data || q.length < 2) return [];
    const found: Array<{ slug: string; anchor: string; section: string; text: string; at: number }> = [];
    for (const section of data.sections) {
      section.blocks.forEach((block, index) => {
        if (block.k === "amend") return;
        const text = blockText(block);
        const at = normalizeSearch(text).indexOf(q);
        if (at >= 0 && found.length < 60) {
          found.push({ slug: section.slug, anchor: blockAnchor(block, index), section: `${section.num ? `${section.num}. ` : ""}${section.title}`, text, at });
        }
      });
    }
    return found;
  }, [data, query]);

  const lastSection = data?.sections.find((section) => section.slug === last);
  const total = data?.sections.length || 0;
  const doneCount = data ? data.sections.filter((section) => read.has(section.slug)).length : 0;

  return (
    <section className="view rulesPage">
      <div className="ticketHeader cheatHeader">
        <button className="btn btn-ghost" type="button" onClick={() => router.push("/app")}>
          <ArrowLeft className="lucide" aria-hidden="true" /> {t("common.back")}
        </button>
        <div className="cheatHeaderTitle">
          <div className="h2" style={{ margin: 0 }}>
            {t("rules.title")}
          </div>
          <div className="muted">{t("rules.subtitle")}</div>
        </div>
      </div>

      {lastSection ? (
        <button type="button" className="rulesContinue" onClick={() => router.push(`/app/page/rules/${lastSection.slug}`)}>
          <BookOpenCheck className="lucide" aria-hidden="true" />
          <span>
            <small>{t("rules.continue")}</small>
            <b>
              {lastSection.num ? `${lastSection.num}. ` : ""}
              {lastSection.title}
            </b>
          </span>
          <ArrowRight className="lucide" aria-hidden="true" />
        </button>
      ) : null}

      <label className="roadSignsSearch">
        <Search className="lucide" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("rules.search")}
          aria-label={t("rules.search")}
        />
        {query ? (
          <button type="button" className="roadSignsSearchClear" onClick={() => setQuery("")} aria-label={t("roadSigns.close")}>
            <X className="lucide" aria-hidden="true" />
          </button>
        ) : null}
      </label>

      {rulesQuery.isLoading ? <div className="card roadSignsEmpty">{t("roadSigns.loading")}</div> : null}
      {rulesQuery.isError ? <div className="card roadSignsEmpty">{t("roadSigns.noData")}</div> : null}

      {data && query.trim().length >= 2 ? (
        <div className="rulesResults">
          <div className="muted">{t("rules.found", { n: results.length })}</div>
          {results.map((item) => {
            const q = normalizeSearch(query);
            const start = Math.max(0, item.at - 60);
            const snippet = (start ? "…" : "") + item.text.slice(start, item.at + q.length + 120) + "…";
            return (
              <button
                key={`${item.slug}-${item.anchor}`}
                type="button"
                className="rulesResult"
                onClick={() => router.push(`/app/page/rules/${item.slug}#${item.anchor}`)}
              >
                <small>{item.section}</small>
                <span>{snippet}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {data && query.trim().length < 2 ? (
        <>
          <div className="cheatProgress">
            <span className="cheatBar" style={{ ["--tone" as any]: "#34d399" }}>
              <span style={{ width: `${total ? (doneCount / total) * 100 : 0}%` }} />
            </span>
            <span>{t("rules.readCount", { done: doneCount, total })}</span>
          </div>
          {groups.map((group) => (
            <section key={group.key} className="rulesTocGroup">
              <h2 className="cheatGroupTitle">{group.title}</h2>
              <div className="rulesToc">
                {group.sections.map((section) => (
                  <button
                    key={section.slug}
                    type="button"
                    className={`rulesTocItem ${read.has(section.slug) ? "read" : ""}`}
                    onClick={() => router.push(`/app/page/rules/${section.slug}`)}
                  >
                    <span className="rulesTocNum">{section.num || "§"}</span>
                    <span className="rulesTocName">{section.title}</span>
                    {read.has(section.slug) ? <Check className="lucide rulesTocCheck" aria-hidden="true" /> : null}
                  </button>
                ))}
              </div>
            </section>
          ))}
        </>
      ) : null}
    </section>
  );
}
