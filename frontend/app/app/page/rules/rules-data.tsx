"use client";

import { Fragment, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";

export type Lang = "uz_latn" | "uz_cyrl" | "ru";
export type RulePart = string | { k: string; t?: string; to?: string; img?: string };
export type RuleBlock = {
  k: "clause" | "p" | "sign" | "amend" | "def" | "fault" | "marking" | "sub" | "h" | "note" | "table";
  id?: string;
  l?: string;
  img?: string[];
  p?: RulePart[];
  rows?: RulePart[][][];
};
export type RuleSection = {
  slug: string;
  group: "decree" | "rules" | "signs" | "markings" | "annex";
  groupTitle: string;
  num: string;
  title: string;
  blocks: RuleBlock[];
};
export type RulesData = { lang: Lang; imgBase: string; sections: RuleSection[] };

// Qoidalar matni fayli yangilansa shu versiyani o'zgartiring (brauzer keshi uchun).
const RULES_VERSION = "20261219";

/** Belgining kichik nusxasi (ro'yxat va matn ichida). */
export function signThumbUrl(name: string) {
  return `/img/signs/${name}.webp`;
}
/** Kattalashtirilgan oyna uchun katta variant (R2). */
export function signBigUrl(base: string, name: string) {
  return `${base}/images/l/${name}.webp`;
}

export function toLang(language: string): Lang {
  return (["uz_latn", "uz_cyrl", "ru"].includes(language) ? language : "uz_latn") as Lang;
}

export function useRules(lang: Lang) {
  return useQuery({
    queryKey: ["rules-text", lang],
    queryFn: async () => {
      const response = await fetch(`/data/rules/${lang}.json?v=${RULES_VERSION}`);
      if (!response.ok) throw new Error(String(response.status));
      return (await response.json()) as RulesData;
    },
    staleTime: Infinity,
    gcTime: 30 * 60 * 1000
  });
}

export function blockAnchor(block: RuleBlock, index: number) {
  return block.id || `b${index}`;
}

/** anchor id -> section slug (for cross links such as "89-band" or a sign reference). */
export function buildAnchorIndex(data?: RulesData) {
  const map = new Map<string, string>();
  data?.sections.forEach((section) => section.blocks.forEach((block) => block.id && map.set(block.id, section.slug)));
  return map;
}

export function partsText(parts?: RulePart[]) {
  return (parts || []).map((part) => (typeof part === "string" ? part : part.t || "")).join("");
}

export function blockText(block: RuleBlock) {
  const body = block.rows ? block.rows.map((row) => row.map(partsText).join(" ")).join(" ") : partsText(block.p);
  return `${block.l || ""} ${body}`.replace(/\s+/g, " ").trim();
}

export function normalizeSearch(value: string) {
  return value.toLowerCase().replace(/[‘’ʻʼ`´'"«»“”]/g, "").replace(/\s+/g, " ").trim();
}

const READ_KEY = "topshirdi_rules_read_v1";
const LAST_KEY = "topshirdi_rules_last_v1";

export function readSet(): Set<string> {
  try {
    const value = JSON.parse(window.localStorage.getItem(READ_KEY) || "[]");
    return new Set(Array.isArray(value) ? value : []);
  } catch {
    return new Set();
  }
}
export function writeSet(set: Set<string>) {
  try {
    window.localStorage.setItem(READ_KEY, JSON.stringify([...set]));
  } catch {
    /* ignore */
  }
}
export function readLast(): string {
  try {
    return window.localStorage.getItem(LAST_KEY) || "";
  } catch {
    return "";
  }
}
export function writeLast(slug: string) {
  try {
    window.localStorage.setItem(LAST_KEY, slug);
  } catch {
    /* ignore */
  }
}

export function RuleParts({ parts, onRef }: { parts?: RulePart[]; onRef: (anchor: string) => void }) {
  const nodes: ReactNode[] = [];
  (parts || []).forEach((part, index) => {
    if (typeof part === "string") {
      const lines = part.split("\n");
      lines.forEach((line, lineIndex) => {
        if (lineIndex) nodes.push(<br key={`${index}-br-${lineIndex}`} />);
        nodes.push(<Fragment key={`${index}-${lineIndex}`}>{line}</Fragment>);
      });
      return;
    }
    const text = part.t || "";
    switch (part.k) {
      case "strong":
      case "b":
        nodes.push(<strong key={index}>{text}</strong>);
        break;
      case "i":
      case "em":
        nodes.push(<em key={index}>{text}</em>);
        break;
      case "u":
        nodes.push(<u key={index}>{text}</u>);
        break;
      case "sup":
        nodes.push(<sup key={index}>{text}</sup>);
        break;
      case "sub":
        nodes.push(<sub key={index}>{text}</sub>);
        break;
      case "img":
        if (part.img) nodes.push(<img key={index} className="ruleInlineImg" src={signThumbUrl(part.img)} alt="" loading="lazy" decoding="async" />);
        break;
      case "band":
      case "sign":
      case "line":
        nodes.push(
          <button
            key={index}
            type="button"
            className={`ruleRef ruleRef-${part.k}`}
            onClick={() => part.to && onRef(part.to)}
          >
            {part.img ? <img src={signThumbUrl(part.img)} alt="" width={20} height={20} loading="lazy" decoding="async" /> : null}
            {text}
          </button>
        );
        break;
      default:
        nodes.push(<Fragment key={index}>{text}</Fragment>);
    }
  });
  return <>{nodes}</>;
}
