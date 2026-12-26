"use client";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { Quote, RoomType, SearchParams } from "@/lib/types";
import { taka } from "@/lib/merchant";
import { QuoteLines } from "./QuoteLines";
import { stayQuery } from "@/lib/stay";
import { useSite } from "@/lib/site-context";
import { fmtDigits, fmtTimeLocale, tr } from "@/lib/i18n";

/** Rate plans from GET hotel/rooms/{id}; totals from POST hotel/quote (null when the room cannot be quoted for these dates). */
export function RoomBooking({ room, stay, nights, stayLabel, quote, before, after }: { room: RoomType; stay: SearchParams; nights: number; stayLabel: string; quote: Quote | null; before: ReactNode; after: ReactNode }) {
  const { locale } = useSite();
  const router = useRouter();
  const [planId, setPlan] = useState(quote?.ratePlanId ?? room.ratePlans[0].id);
  // The quote is server-rendered for ?plan=; changing plan re-renders it with that rate plan's prices.
  const setPlanId = (id: string) => { setPlan(id); router.replace(`/rooms/${room.id}?${stayQuery(stay, { plan: id })}`, { scroll: false }); };
  const plan = room.ratePlans.find((p) => p.id === planId) ?? room.ratePlans[0];
  const book = () => router.push(`/checkout?${stayQuery(stay, { room: room.id, plan: plan.id })}`);

  return (
    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
      <div className="min-w-0 space-y-8">
        {before}
        <section aria-labelledby="rp" id="rates" className="scroll-mt-20">
          <h2 id="rp" className="mb-3 text-lg font-bold">{tr(locale, "Choose your rate", "আপনার ভাড়ার ধরন বাছুন")} <span className="block text-sm font-normal text-slate-500 sm:inline">· {stayLabel}</span></h2>
          <div role="radiogroup" aria-label={tr(locale, "Rate plans", "রেট প্ল্যান")} className="space-y-3">
            {room.ratePlans.map((p) => (
              <label key={p.id} className={`card flex cursor-pointer items-start gap-3 p-4 ${planId === p.id ? "ring-2 ring-accent" : ""}`}>
                <input type="radio" name="plan" value={p.id} checked={planId === p.id} onChange={() => setPlanId(p.id)} className="mt-1 accent-[var(--accent)]" />
                <span className="flex-1">
                  <span className="block font-semibold">{p.name}</span>
                  <span className="mt-1 block space-y-0.5 text-sm text-slate-600">
                    {p.perks.map((x) => <span key={x} className="block">• {x}</span>)}
                    {p.checkIn && (
                      <span className="block">
                        • {tr(locale, `Check-in from ${p.checkIn}`, `চেক-ইন ${fmtTimeLocale(p.checkIn, locale)} থেকে`)}
                        {p.checkOut ? tr(locale, `, check-out until ${p.checkOut}`, `, চেক-আউট ${fmtTimeLocale(p.checkOut, locale)} পর্যন্ত`) : ""}
                      </span>
                    )}
                  </span>
                  {!p.refundable && <span className="mt-1 inline-block rounded bg-amber-50 px-2 py-0.5 text-xs text-amber-700">{tr(locale, "Non-refundable", "অফেরতযোগ্য")}</span>}
                </span>
                <span className="text-right"><span className="block text-lg font-extrabold text-accent-dark">{taka(p.price, locale)}</span><span className="text-xs text-slate-500">{tr(locale, "/ night", "/ রাত")}</span></span>
              </label>
            ))}
          </div>
        </section>
        {after}
      </div>

      <aside className="hidden lg:block">
        <div className="card sticky top-20 p-5">
          <p className="text-sm text-slate-500">{plan.name}</p>
          <p className="text-2xl font-extrabold text-accent-dark">{taka(plan.price, locale)} <span className="text-sm font-semibold text-slate-500">{tr(locale, "/ night", "/ রাত")}</span></p>
          <p className="mt-2 text-sm text-slate-600">{stayLabel}</p>
          <div className="mt-4 border-t pt-3">{quote ? <QuoteLines q={quote} stay={stay} locale={locale} /> : <p className="text-sm text-amber-700">{tr(locale, "Not available for these dates.", "এই তারিখে রুমটি খালি নেই।")}</p>}</div>
          <button type="button" className="btn-accent mt-4 w-full" disabled={!quote} onClick={book}>{tr(locale, "Book now", "এখনই বুক করুন")}</button>
          <p className="mt-2 text-center text-xs text-slate-500">{tr(locale, "Review your stay details before confirming.", "নিশ্চিত করার আগে আপনার অবস্থানের তথ্য যাচাই করুন।")}</p>
        </div>
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-white p-3 shadow-[0_-6px_20px_rgba(0,0,0,0.08)] lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div><p className="text-xs text-slate-500">{plan.name} · {tr(locale, `${nights} night${nights > 1 ? "s" : ""}`, `${fmtDigits(nights, locale)} রাত`)}</p><p className="text-lg font-extrabold text-accent-dark">{quote ? taka(quote.breakdown.total, locale) : "—"}</p></div>
          <button type="button" className="btn-accent" disabled={!quote} onClick={book}>{tr(locale, "Book now", "এখনই বুক করুন")}</button>
        </div>
      </div>
    </div>
  );
}
