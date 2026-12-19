import {
  ArrowLeftRight,
  Ban,
  Bike,
  Gauge,
  IdCard,
  Lightbulb,
  Link,
  Package,
  Tag,
  TrainFront,
  Users,
  Wrench
} from "lucide-react";
import raw from "@/data/cheatsheets.json";

export type Lang = "uz_latn" | "uz_cyrl" | "ru";
export type I18n = Record<Lang, string>;
export type CheatRow = {
  id: string;
  num: string;
  unit: I18n;
  qPre: I18n;
  qPost: I18n;
  label: I18n;
  note: I18n;
  refs: I18n[];
};
export type CheatGroup = { id: string; title: I18n; rows: CheatRow[] };
export type CheatSheet = {
  slug: string;
  tone: string;
  title: I18n;
  desc: I18n;
  groups: CheatGroup[];
  tip: { title: I18n; body: I18n };
  source: I18n;
};

export const SHEETS = (raw as unknown as { sheets: CheatSheet[] }).sheets;

export const SHEET_ICONS: Record<string, React.ComponentType<any>> = {
  "speed-limits": Gauge,
  "no-stopping": Ban,
  "cargo-placement": Package,
  towing: Link,
  "people-transport": Users,
  "ages-licenses": IdCard,
  "vehicle-types": Bike,
  railway: TrainFront,
  maneuvers: ArrowLeftRight,
  "lights-signals": Lightbulb,
  "tech-condition": Wrench,
  "id-signs": Tag
};

export const TONE_COLORS: Record<string, string> = {
  red: "#f43f5e",
  blue: "#60a5fa",
  orange: "#fb923c",
  purple: "#a78bfa",
  green: "#34d399",
  yellow: "#facc15"
};

export function toLang(language: string): Lang {
  return (["uz_latn", "uz_cyrl", "ru"].includes(language) ? language : "uz_latn") as Lang;
}

export function rowCount(sheet: CheatSheet) {
  return sheet.groups.reduce((sum, group) => sum + group.rows.length, 0);
}

const LEARNED_KEY = "topshirdi_cheats_learned_v1";

export function readLearned(): Set<string> {
  try {
    const value = JSON.parse(window.localStorage.getItem(LEARNED_KEY) || "[]");
    return new Set(Array.isArray(value) ? value : []);
  } catch {
    return new Set();
  }
}

export function writeLearned(set: Set<string>) {
  try {
    window.localStorage.setItem(LEARNED_KEY, JSON.stringify([...set]));
  } catch {
    /* ignore */
  }
}

export function normalizeSearch(value: string) {
  return value.toLowerCase().replace(/[‘’ʻʼ`´'"«»]/g, "").replace(/\s+/g, " ").trim();
}

export function rowText(row: CheatRow, lang: Lang) {
  return [row.qPre[lang], row.num, row.unit[lang], row.qPost[lang], row.label[lang], row.note[lang]].join(" ");
}
