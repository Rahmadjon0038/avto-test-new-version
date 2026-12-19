"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bike,
  Car,
  ChevronDown,
  CircleAlert,
  FileText,
  Gauge,
  Info,
  Route,
  Scale,
  Search,
  Smartphone,
  SquareParking,
  TrafficCone,
  Truck,
  Wine,
  X
} from "lucide-react";
import { useSiteLanguage } from "@/app/site-language-provider";
import finesData from "@/data/fines.json";

type Lang = "uz_latn" | "uz_cyrl" | "ru";
type I18n = Record<Lang, string>;
type Fine = {
  id: string;
  cat: string;
  title: I18n;
  bhmMin: number;
  bhmMax: number;
  article: I18n;
  facts: Array<{ label: I18n; value: I18n }>;
};
type Category = { key: string; title: I18n };

const data = finesData as unknown as {
  bhm: { amount: number; since: string };
  note: I18n;
  categories: Category[];
  items: Fine[];
};

// Har bir bo'limga o'z belgisi va rangi.
const CATEGORY_STYLE: Record<string, { icon: React.ComponentType<any>; color: string }> = {
  speed: { icon: Gauge, color: "#f97316" },
  signals: { icon: TrafficCone, color: "#eab308" },
  manoeuvre: { icon: Route, color: "#a78bfa" },
  parking: { icon: SquareParking, color: "#60a5fa" },
  safety: { icon: Smartphone, color: "#22d3ee" },
  alcohol: { icon: Wine, color: "#f43f5e" },
  docs: { icon: FileText, color: "#34d399" },
  vehicle: { icon: Car, color: "#38bdf8" },
  cargo: { icon: Truck, color: "#fb923c" },
  accident: { icon: CircleAlert, color: "#ef4444" },
  pedestrians: { icon: Bike, color: "#4ade80" }
};

function normalize(value: string) {
  return value.toLowerCase().replace(/[‘’ʻʼ`´']/g, "").replace(/\s+/g, " ").trim();
}

function formatMoney(value: number) {
  return Math.round(value).toLocaleString("ru-RU").replace(/\u00a0/g, " ");
}

function formatBhm(value: number) {
  if (Math.abs(value - 1 / 3) < 0.001) return "1/3";
  if (Math.abs(value - 0.5) < 0.001) return "1/2";
  return String(value);
}

export default function FinesPage() {
  const router = useRouter();
  const { t, language } = useSiteLanguage();
  const lang = (["uz_latn", "uz_cyrl", "ru"].includes(language) ? language : "uz_latn") as Lang;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const bhm = data.bhm.amount;
  const [year, month, day] = data.bhm.since.split("-");
  const sinceText = `${day}.${month}.${year}`;
  const currency = t("fines.currency");

  const money = (fine: Fine) => {
    const min = formatMoney(fine.bhmMin * bhm);
    if (fine.bhmMax && fine.bhmMax !== fine.bhmMin) return `${min} – ${formatMoney(fine.bhmMax * bhm)} ${currency}`;
    return `${min} ${currency}`;
  };

  const filtered = useMemo(() => {
    const q = normalize(query);
    return data.items.filter((fine) => {
      if (category && fine.cat !== category) return false;
      if (!q) return true;
      const haystack = normalize(
        [fine.title[lang], fine.article[lang], ...fine.facts.map((fact) => fact.value[lang])].join(" ")
      );
      return haystack.includes(q);
    });
  }, [query, category, lang]);

  const groups = useMemo(
    () =>
      data.categories
        .map((cat) => ({ ...cat, items: filtered.filter((fine) => fine.cat === cat.key) }))
        .filter((cat) => cat.items.length > 0),
    [filtered]
  );

  return (
    <section className="view finesPage">
      <div className="ticketHeader finesHeader">
        <button className="btn btn-ghost" type="button" onClick={() => router.push("/app")}>
          <ArrowLeft className="lucide" aria-hidden="true" /> {t("common.back")}
        </button>
        <div className="finesHeaderTitle">
          <div className="h2" style={{ margin: 0 }}>
            {t("fines.title")}
          </div>
          <div className="muted">{t("fines.count", { n: data.items.length })}</div>
        </div>
      </div>

      <div className="finesBhm">
        <Scale className="lucide" aria-hidden="true" />
        <span>
          {t("fines.bhmLine", { amount: `${formatMoney(bhm)} ${currency}`, date: sinceText })}
        </span>
      </div>

      <div className="finesToolbar">
        <label className="roadSignsSearch">
          <Search className="lucide" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("fines.search")}
            aria-label={t("fines.search")}
          />
          {query ? (
            <button type="button" className="roadSignsSearchClear" onClick={() => setQuery("")} aria-label={t("roadSigns.close")}>
              <X className="lucide" aria-hidden="true" />
            </button>
          ) : null}
        </label>
        <div className="finesCats" role="tablist">
          <button type="button" className={`finesCat ${category === "" ? "active" : ""}`} onClick={() => setCategory("")}>
            {t("fines.all")} <span>{data.items.length}</span>
          </button>
          {data.categories.map((cat) => {
            const style = CATEGORY_STYLE[cat.key];
            const Icon = style?.icon || Scale;
            const total = data.items.filter((fine) => fine.cat === cat.key).length;
            return (
              <button
                key={cat.key}
                type="button"
                className={`finesCat ${category === cat.key ? "active" : ""}`}
                style={{ ["--cat" as any]: style?.color || "#60a5fa" }}
                onClick={() => setCategory(category === cat.key ? "" : cat.key)}
              >
                <Icon className="lucide" aria-hidden="true" />
                {cat.title[lang]} <span>{total}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!groups.length ? <div className="card roadSignsEmpty">{t("fines.empty")}</div> : null}

      {groups.map((group) => {
        const style = CATEGORY_STYLE[group.key];
        const Icon = style?.icon || Scale;
        return (
          <section key={group.key} className="finesGroup" style={{ ["--cat" as any]: style?.color || "#60a5fa" }}>
            <h2 className="finesGroupTitle">
              <span className="finesGroupIcon">
                <Icon className="lucide" aria-hidden="true" />
              </span>
              {group.title[lang]}
            </h2>
            <div className="finesList">
              {group.items.map((fine) => {
                const open = openId === fine.id;
                return (
                  <article key={fine.id} className={`finesItem ${open ? "open" : ""}`}>
                    <button type="button" className="finesRow" onClick={() => setOpenId(open ? null : fine.id)} aria-expanded={open}>
                      <span className="finesTitle">{fine.title[lang]}</span>
                      <span className="finesAmount">{money(fine)}</span>
                      <ChevronDown className="lucide finesChevron" aria-hidden="true" />
                    </button>
                    {open ? (
                      <div className="finesDetail">
                        <div className="finesMeta">
                          <span className="finesBadge">
                            {formatBhm(fine.bhmMin)}
                            {fine.bhmMax !== fine.bhmMin ? `–${formatBhm(fine.bhmMax)}` : ""} {t("fines.bhm")}
                          </span>
                          {fine.article[lang] ? <span className="finesArticle">{fine.article[lang]}</span> : null}
                        </div>
                        {fine.facts.map((fact, index) => (
                          <div key={index} className="finesFact">
                            <Info className="lucide" aria-hidden="true" />
                            <span>
                              <b>{fact.label[lang]}:</b> {fact.value[lang]}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      {data.note[lang] ? <p className="finesNote">{data.note[lang]}</p> : null}
    </section>
  );
}
