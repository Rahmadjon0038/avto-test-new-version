import raw from "@/data/centers.json";

export type Lang = "uz_latn" | "uz_cyrl" | "ru";
export type I18n = Record<Lang, string>;
export type Center = {
  id: string;
  lat: number;
  lng: number;
  phones: string[];
  name: I18n;
  address: I18n;
  hours: I18n;
  howTo: I18n;
  schedule: { days: number[]; open: string; close: string };
};

export const CENTERS = (raw as unknown as { centers: Center[] }).centers;

export function toLang(language: string): Lang {
  return (["uz_latn", "uz_cyrl", "ru"].includes(language) ? language : "uz_latn") as Lang;
}

/** Toshkent vaqti bo'yicha hozir ochiqmi. */
export function isOpenNow(center: Center, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value || "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));
  const toMin = (value: string) => {
    const [h, m] = value.split(":").map(Number);
    return h * 60 + m;
  };
  return center.schedule.days.includes(day) && minutes >= toMin(center.schedule.open) && minutes < toMin(center.schedule.close);
}

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const rad = (value: number) => (value * Math.PI) / 180;
  const dLat = rad(bLat - aLat);
  const dLng = rad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const match = /^998(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(digits);
  return match ? `+998 ${match[1]} ${match[2]} ${match[3]} ${match[4]}` : phone;
}

export function routeUrl(center: Center) {
  return `https://yandex.uz/maps/?rtext=~${center.lat},${center.lng}&rtt=auto`;
}

export function mapUrl(center: Center) {
  return `https://yandex.uz/maps/?pt=${center.lng},${center.lat}&z=16&l=map`;
}
