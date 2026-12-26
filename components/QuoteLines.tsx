import { taka } from "@/lib/merchant";
import type { Quote, SearchParams } from "@/lib/types";
import { feeLineLabel, fmtDigits, tr, type Locale } from "@/lib/i18n";

/** Breakdown from POST hotel/quote; `lines` carries the payment gateway charge when the customer bears it. */
export function QuoteLines({ q, stay, locale }: { q: Quote; stay: SearchParams; locale?: Locale | string }) {
  const b = q.breakdown;
  return (
    <dl className="space-y-1.5 text-sm">
      <div className="flex justify-between gap-2">
        <dt>{tr(locale, `${b.nights} night${b.nights > 1 ? "s" : ""} × ${b.rooms} room${b.rooms > 1 ? "s" : ""}`, `${fmtDigits(b.nights, locale)} রাত × ${fmtDigits(b.rooms, locale)} রুম`)}</dt>
        <dd>{taka(b.roomTotal, locale)}</dd>
      </div>
      {b.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>{tr(locale, "Promo", "প্রোমো")} {q.promo?.code ?? stay.promo}</dt><dd>-{taka(b.discount, locale)}</dd></div>}
      {q.promo && !q.promo.valid && <p className="text-xs text-amber-700">{q.promo.message || tr(locale, "Promo code not valid.", "প্রোমো কোডটি বৈধ নয়।")}</p>}
      {b.serviceCharge > 0 && <div className="flex justify-between"><dt>{tr(locale, "Service charge", "সার্ভিস চার্জ")} ({fmtDigits(b.serviceChargePercent, locale)}%)</dt><dd>{taka(b.serviceCharge, locale)}</dd></div>}
      {b.vat > 0 && <div className="flex justify-between"><dt>{tr(locale, "VAT", "ভ্যাট")} ({fmtDigits(b.vatPercent, locale)}%)</dt><dd>{taka(b.vat, locale)}</dd></div>}
      {(q.lines ?? []).map((l) => <div key={l.code} className="flex justify-between"><dt>{feeLineLabel(l.label, locale)}{l.percent ? ` (${fmtDigits(l.percent, locale)}%)` : ""}</dt><dd>{taka(l.amount, locale)}</dd></div>)}
      <div className="flex justify-between border-t pt-2 text-base font-bold"><dt>{tr(locale, "Total payable", "মোট পরিশোধযোগ্য")}</dt><dd className="text-accent-dark">{taka(b.total, locale)}</dd></div>
    </dl>
  );
}
