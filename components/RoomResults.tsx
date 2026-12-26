"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Property, RoomType, SearchParams } from "@/lib/types";
import { taka } from "@/lib/merchant";
import { stayQuery } from "@/lib/stay";
import { useSite } from "@/lib/site-context";
import { fmtDigits, propertyTypeLabel, tr } from "@/lib/i18n";


export function RoomResults({ rooms, stay, nights, properties }: { properties: Pick<Property, "id" | "name" | "propertyType">[]; rooms: RoomType[]; stay: SearchParams; nights: number }) {
  const { locale } = useSite();
  const beds = useMemo(() => [...new Set(rooms.map((r) => r.bed).filter(Boolean))], [rooms]);
  const views = useMemo(() => [...new Set(rooms.map((r) => r.category).filter(Boolean))], [rooms]);
  const amenityList = useMemo(() => [...new Set(rooms.flatMap((r) => r.amenities))].slice(0, 8), [rooms]);
  const cap = useMemo(() => Math.max(1000, Math.ceil(Math.max(0, ...rooms.map((r) => r.ratePlans[0].price || r.basePrice)) / 500) * 500), [rooms]);
  const [types, setTypes] = useState<string[]>([]);
  const labels = useMemo(() => new Map(properties.map((p) => [p.id, p] as const)), [properties]);
  const kinds = [...new Set(properties.map((p) => p.propertyType))];
  const [bed, setBed] = useState<string[]>([]);
  const [view, setView] = useState<string[]>([]);
  const [am, setAm] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(Number.POSITIVE_INFINITY);
  const [sort, setSort] = useState("recommended");
  const [sheet, setSheet] = useState(false);
  const toggle = (a: string[], set: (v: string[]) => void, v: string) => set(a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);

  const list = useMemo(() => {
    const r = rooms.filter((x) => (!types.length || types.includes(labels.get(x.hotelId)?.propertyType ?? "hotel")) && (!bed.length || bed.includes(x.bed)) && (!view.length || view.includes(x.category)) && am.every((a) => x.amenities.includes(a)) && (x.ratePlans[0].price || x.basePrice) <= maxPrice);
    return [...r].sort((a, b) => (sort === "low" ? a.basePrice - b.basePrice : sort === "high" ? b.basePrice - a.basePrice : 0));
  }, [rooms, types, labels, bed, view, am, maxPrice, sort]);

  const group = (title: string, opts: string[], sel: string[], set: (v: string[]) => void, formatOpt?: (o: string) => string) => (
    <fieldset>
      <legend className="mb-2 text-sm font-bold">{title}</legend>
      {opts.map((o) => <label key={o} className="flex items-center gap-2 py-1 text-sm"><input type="checkbox" className="accent-[var(--brand)]" checked={sel.includes(o)} onChange={() => toggle(sel, set, o)} />{formatOpt ? formatOpt(o) : o}</label>)}
    </fieldset>
  );
  const filters = (
    <div className="space-y-6">
      <div>
        <label htmlFor="price" className="mb-2 block text-sm font-bold">{tr(locale, "Max price / night:", "সর্বোচ্চ ভাড়া / রাত:")} {taka(Math.min(maxPrice, cap), locale)}</label>
        <input id="price" type="range" min={0} max={cap} step={500} value={Math.min(maxPrice, cap)} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
      </div>
      {kinds.length > 1 && group(tr(locale, "Property type", "প্রপার্টির ধরন"), kinds, types, setTypes, (o) => propertyTypeLabel(o, locale))}
      {beds.length > 1 && group(tr(locale, "Bed type", "বেডের ধরন"), beds, bed, setBed)}
      {views.length > 1 && group(tr(locale, "Category", "ক্যাটাগরি"), views, view, setView)}
      {amenityList.length > 0 && group(tr(locale, "Amenities", "সুযোগ-সুবিধা"), amenityList, am, setAm)}
      <button type="button" className="text-sm font-semibold text-brand underline" onClick={() => { setTypes([]); setBed([]); setView([]); setAm([]); setMaxPrice(Number.POSITIVE_INFINITY); }}>{tr(locale, "Reset filters", "ফিল্টার রিসেট করুন")}</button>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="card hidden h-fit p-5 lg:block" aria-label={tr(locale, "Filters", "ফিল্টার")}><h2 className="mb-4 font-bold">{tr(locale, "Filters", "ফিল্টার")}</h2>{filters}</aside>
      <section aria-label={tr(locale, "Available rooms", "খালি রুমসমূহ")} className="min-w-0">
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            <b className="text-slate-900">{fmtDigits(list.length, locale)}</b>{" "}
            {tr(locale, `room types available · ${nights} night${nights > 1 ? "s" : ""}`, `টি রুম ক্যাটাগরি উপলব্ধ · ${fmtDigits(nights, locale)} রাত`)}
          </p>
          <div className="flex items-center gap-2">
            <button type="button" className="btn-outline !py-1.5 text-sm lg:hidden" onClick={() => setSheet(true)}>{tr(locale, "Filters", "ফিল্টার")}</button>
            <label className="sr-only" htmlFor="sort">{tr(locale, "Sort by", "সাজান")}</label>
            <select id="sort" className="field !w-auto !py-1.5" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="recommended">{tr(locale, "Recommended", "প্রস্তাবিত")}</option>
              <option value="low">{tr(locale, "Price: low to high", "ভাড়া: কম থেকে বেশি")}</option>
              <option value="high">{tr(locale, "Price: high to low", "ভাড়া: বেশি থেকে কম")}</option>
            </select>
          </div>
        </div>
        <ul className="space-y-4">
          {list.map((r, i) => {
            const from = r.ratePlans[0].price || r.basePrice;
            const prop = labels.get(r.hotelId);
            return (
              <li key={r.id} className="card grid overflow-hidden md:grid-cols-[280px_1fr]">
                <div className="relative h-52 md:h-full"><Image src={r.images[0] ?? ["/img/room1.jpg", "/img/suite.jpg", "/img/room3.jpg"][i % 3]} alt={r.name} fill sizes="(min-width:768px) 280px, 100vw" className="object-cover" /></div>
                <div className="flex flex-col gap-3 p-4 md:flex-row md:p-5">
                  <div className="flex-1">
                    {prop && <p className="text-sm capitalize">{prop.name} · {propertyTypeLabel(prop.propertyType, locale)}</p>}
                    <h3 className="text-lg font-bold">{r.name}</h3>
                    {r.summary && <p className="text-sm text-slate-500">{r.summary}</p>}
                    {r.available != null && (
                      <p className="mt-1 text-xs font-semibold text-brand">
                        {r.available <= 3
                          ? <span className="text-red-600">{tr(locale, `Only ${r.available} left`, `মাত্র ${fmtDigits(r.available, locale)}টি বাকি`)}</span>
                          : tr(locale, `${r.available} available`, `${fmtDigits(r.available, locale)}টি খালি আছে`)}
                      </p>
                    )}
                    <ul className="mt-3 flex flex-wrap gap-1.5">{r.amenities.slice(0, 5).map((a) => <li key={a} className="rounded-md bg-brand-light px-2 py-0.5 text-xs text-brand">{a}</li>)}</ul>
                  </div>
                  <div className="flex items-end justify-between gap-3 border-t pt-3 md:w-44 md:flex-col md:border-0 md:pt-0">
                    <div className="md:text-right">
                      <p className="text-xs text-slate-500">{tr(locale, "from", "শুরু")}</p>
                      <p className="text-xl font-extrabold text-accent-dark">{taka(from, locale)}</p>
                      <p className="text-xs text-slate-500">{tr(locale, `/ night · ${taka(from * nights * stay.rooms)} total`, `/ রাত · মোট ${taka(from * nights * stay.rooms, locale)}`)}</p>
                    </div>
                    <Link href={`/rooms/${r.id}?${stayQuery(stay)}`} className="btn-accent !py-2 text-sm">{tr(locale, "View rates", "ভাড়া দেখুন")}</Link>
                  </div>
                </div>
              </li>
            );
          })}
          {!list.length && <li className="card p-10 text-center text-slate-500">{tr(locale, "No rooms match these filters.", "এই ফিল্টারের সাথে কোনো রুম মেলেনি।")}</li>}
        </ul>
      </section>
      {sheet && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={tr(locale, "Filters", "ফিল্টার")}>
          <button className="absolute inset-0 bg-slate-900/50" aria-label={tr(locale, "Close filters", "ফিল্টার বন্ধ করুন")} onClick={() => setSheet(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[80vh] overflow-y-auto rounded-t-3xl bg-white p-6">
            <div className="mb-4 flex justify-between"><h2 className="font-bold">{tr(locale, "Filters", "ফিল্টার")}</h2><button onClick={() => setSheet(false)} aria-label={tr(locale, "Close", "বন্ধ করুন")}>✕</button></div>
            {filters}
            <button className="btn-accent mt-6 w-full" onClick={() => setSheet(false)}>{tr(locale, `Show ${list.length} rooms`, `${fmtDigits(list.length, locale)}টি রুম দেখুন`)}</button>
          </div>
        </div>
      )}
    </div>
  );
}
