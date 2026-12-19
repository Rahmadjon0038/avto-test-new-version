"use client";

import { useQuery } from "@tanstack/react-query";

export type SocialType = "instagram" | "telegram" | "youtube" | "tiktok" | "facebook";
export type SocialLink = { type: SocialType; url: string };

export const SOCIAL_TYPES: Array<{ key: SocialType; label: string }> = [
  { key: "instagram", label: "Instagram" },
  { key: "telegram", label: "Telegram" },
  { key: "youtube", label: "YouTube" },
  { key: "tiktok", label: "TikTok" },
  { key: "facebook", label: "Facebook" }
];

// Server javobi kelguncha (yoki kelmasa) ko'rsatiladigan havolalar — backenddagi standart bilan bir xil.
const DEFAULT_LINKS: SocialLink[] = [
  { type: "instagram", url: "https://www.instagram.com/reel/DZZ3X7agYDW/" },
  { type: "telegram", url: "https://t.me/JURABEK_AUTOTEACHER" },
  { type: "instagram", url: "https://www.instagram.com/topshirdi_uz/" }
];

/** "t.me/nom" -> "https://t.me/nom"; noto'g'ri bo'lsa bo'sh satr. */
export function normalizeSocialUrl(value: string) {
  let url = String(value || "").trim();
  if (url && !/^[a-z][a-z0-9+.-]*:/i.test(url)) url = `https://${url}`;
  return /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(url) ? url : "";
}

function SocialIcon({ type }: { type: SocialType }) {
  const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {type === "instagram" ? (
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" {...stroke} />
          <circle cx="12" cy="12" r="4" {...stroke} />
          <circle cx="17.1" cy="6.9" r="1.2" fill="currentColor" />
        </>
      ) : null}
      {type === "telegram" ? <path d="M21 4 2.8 11.2l5.7 2.1L11 20l3.1-4 4.9 3.6L21 4ZM8.5 13.3 21 4l-10 11.2" {...stroke} /> : null}
      {type === "youtube" ? (
        <>
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" {...stroke} />
          <path d="m10 9 5 3-5 3V9Z" fill="currentColor" />
        </>
      ) : null}
      {type === "tiktok" ? <path d="M13.5 4v11.5a3.75 3.75 0 1 1-3.75-3.75M13.5 4c.4 2.8 2.4 4.6 5 4.8" {...stroke} /> : null}
      {type === "facebook" ? <path d="M14.5 21v-8h3l.5-3.5h-3.5V7.6c0-1 .5-1.9 2-1.9H18V2.8c-.5-.1-1.5-.2-2.6-.2-2.7 0-4.4 1.6-4.4 4.6v2.3H8V13h3v8" {...stroke} /> : null}
    </svg>
  );
}

/** Pastki qismdagi ijtimoiy tarmoq ikonkalari (admin panelda boshqariladi). */
export function SocialLinks() {
  const { data } = useQuery({
    queryKey: ["public-social-links"],
    queryFn: async () => {
      const response = await fetch("/api/public/app-config");
      if (!response.ok) throw new Error(String(response.status));
      const links = (await response.json())?.appConfig?.socialLinks;
      return Array.isArray(links) ? (links as SocialLink[]) : DEFAULT_LINKS;
    },
    staleTime: 5 * 60 * 1000
  });

  return (
    <>
      {(data || DEFAULT_LINKS).map((link, index) => {
        const label = SOCIAL_TYPES.find((type) => type.key === link.type)?.label || link.type;
        return (
          <a key={`${index}-${link.url}`} className="siteSocialLink" href={link.url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
            <SocialIcon type={link.type} />
          </a>
        );
      })}
    </>
  );
}
