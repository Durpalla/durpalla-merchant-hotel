export type Locale = "en" | "bn";

export const LOCALE_COOKIE = "dp_locale";

export function normalizeLocale(v?: string | null): Locale {
  return v === "bn" ? "bn" : "en";
}

export function tr(locale: Locale | string | undefined, en: string, bn: string): string {
  return locale === "bn" ? bn : en;
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function fmtDigits(value: string | number, locale: Locale | string | undefined): string {
  const s = String(value);
  return locale === "bn" ? s.replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d) : s;
}

export function fmtDateLocale(iso: string | null | undefined, locale: Locale | string | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function serviceLabel(key: string, locale: Locale | string | undefined): string {
  const bn = locale === "bn";
  const map: Record<string, [string, string]> = {
    launch: ["Launch", "লঞ্চ"],
    bus: ["Bus", "বাস"],
    boat: ["Boat Rentals", "বোট ভাড়া"],
    hotel: ["Stays", "হোটেল ও রিসোর্ট"],
    tour: ["Tours", "ট্যুর প্যাকেজ"],
    entertainment: ["Entertainment", "বিনোদন"],
  };
  const pair = map[key];
  return pair ? (bn ? pair[1] : pair[0]) : key;
}

export function policyLabel(key: string, locale: Locale | string | undefined): string {
  if (locale !== "bn") return key.replace(/[-_]/g, " ");
  const map: Record<string, string> = {
    terms: "শর্তাবলি",
    privacy: "গোপনীয়তা নীতি",
    refund: "রিফান্ড নীতি",
    cancellation: "বাতিলকরণ নীতি",
  };
  return map[key.toLowerCase()] ?? key.replace(/[-_]/g, " ");
}

export function poweredByLabel(label: string, locale: Locale | string | undefined): string {
  if (locale === "bn" && /^powered by durpalla limited$/i.test(label.trim())) {
    return "পরিচালনায় দূরপাল্লা লিমিটেড";
  }
  return label;
}

export function bookingStatusLabel(status: "upcoming" | "completed" | "cancelled", locale: Locale | string | undefined): string {
  if (locale !== "bn") return status;
  if (status === "upcoming") return "আসন্ন";
  if (status === "completed") return "সম্পন্ন";
  return "বাতিল";
}

export function rawStatusLabel(rawStatus: string, locale: Locale | string | undefined): string {
  const clean = rawStatus.replace(/_/g, " ");
  if (locale !== "bn") return clean;
  const map: Record<string, string> = {
    confirmed: "নিশ্চিত",
    pending: "অপেক্ষমাণ",
    pending_payment: "পেমেন্ট অপেক্ষমাণ",
    awaiting_payment: "পেমেন্ট অপেক্ষমাণ",
    unpaid: "অপরিশোধিত",
    paid: "পরিশোধিত",
    success: "সফল",
    completed: "সম্পন্ন",
    cancelled: "বাতিল",
    canceled: "বাতিল",
    failed: "ব্যর্থ",
    refunded: "রিফান্ড করা হয়েছে",
    rejected: "প্রত্যাখ্যাত",
    processing: "প্রক্রিয়াধীন",
    checked_in: "চেক-ইন সম্পন্ন",
    checked_out: "চেক-আউট সম্পন্ন",
  };
  return map[rawStatus.toLowerCase()] ?? clean;
}

export function propertyTypeLabel(type: string, locale: Locale | string | undefined): string {
  if (locale !== "bn") return type;
  const map: Record<string, string> = {
    hotel: "হোটেল",
    resort: "রিসোর্ট",
    motel: "মোটেল",
    guesthouse: "গেস্ট হাউস",
    guest_house: "গেস্ট হাউস",
    villa: "ভিলা",
    cottage: "কটেজ",
    apartment: "অ্যাপার্টমেন্ট",
    homestay: "হোমস্টে",
  };
  return map[type.toLowerCase()] ?? type;
}

export function feeLineLabel(label: string, locale: Locale | string | undefined): string {
  if (locale !== "bn") return label;
  const norm = label.trim().toLowerCase();
  if (/gateway.*(fee|charge)/.test(norm)) return "পেমেন্ট গেটওয়ে চার্জ";
  if (/service\s*charge/.test(norm)) return "সার্ভিস চার্জ";
  if (norm === "vat" || norm === "tax") return "ভ্যাট";
  return label;
}

export function fmtNumber(n: number, locale: Locale | string | undefined): string {
  return fmtDigits((Number(n) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 }), locale);
}

export function fmtTimeLocale(value: string | null | undefined, locale: Locale | string | undefined): string {
  if (!value) return "";
  return fmtDigits(value, locale);
}

export function readClientLocale(): Locale {
  if (typeof document === "undefined") return "en";
  const m = document.cookie.match(/(?:^|;\s*)dp_locale=([^;]+)/);
  if (m?.[1] === "bn") return "bn";
  if (document.documentElement?.lang === "bn") return "bn";
  return "en";
}
