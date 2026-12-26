import type { SearchParams } from "./types";
import { fmtDigits, type Locale } from "./i18n";

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const day = (offset: number) => new Date(new Date().getTime() + offset * 86400000).toISOString().slice(0, 10);

export function parseStay(sp: Raw): SearchParams {
  const n = (k: string, d: number) => Math.max(0, Number(one(sp[k]) ?? d) || d);
  return {
    checkIn: one(sp.checkIn) || day(1),
    checkOut: one(sp.checkOut) || day(2),
    adults: Math.max(1, n("adults", 2)),
    children: n("children", 0),
    rooms: Math.max(1, n("rooms", 1)),
    promo: one(sp.promo) || undefined,
  };
}

export function stayQuery(s: SearchParams, extra: Record<string, string> = {}) {
  const q = new URLSearchParams({ checkIn: s.checkIn, checkOut: s.checkOut, adults: String(s.adults), children: String(s.children), rooms: String(s.rooms), ...extra });
  if (s.promo) q.set("promo", s.promo);
  return q.toString();
}

export const nightsBetween = (a: string, b: string) => Math.max(1, Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000));

export const fmtStay = (s: SearchParams, locale?: Locale | string) => {
  const guests = s.adults + s.children;
  if (locale === "bn") {
    const start = new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "short" }).format(new Date(s.checkIn));
    const end = new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "short", year: "numeric" }).format(new Date(s.checkOut));
    return `${fmtDigits(start, "bn")} – ${fmtDigits(end, "bn")} · ${fmtDigits(guests, "bn")} অতিথি · ${fmtDigits(s.rooms, "bn")} রুম`;
  }
  return `${new Date(s.checkIn).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${new Date(s.checkOut).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · ${guests} guest${guests > 1 ? "s" : ""} · ${s.rooms} room${s.rooms > 1 ? "s" : ""}`;
};
