"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useSite } from "@/lib/site-context";
import { fmtDigits, tr } from "@/lib/i18n";

export function Gallery({ images, alt, variant = "grid" }: { images: string[]; alt?: string; variant?: "grid" | "hero" }) {
  const { locale } = useSite();
  const resolvedAlt = alt || tr(locale, "Resort photo", "হোটেলের ছবি");
  const [i, setI] = useState<number | null>(null);
  const next = useCallback((d: number) => setI((v) => (v === null ? v : (v + d + images.length) % images.length)), [images.length]);
  useEffect(() => {
    if (i === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setI(null); if (e.key === "ArrowRight") next(1); if (e.key === "ArrowLeft") next(-1); };
    document.addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [i, next]);

  return (
    <>
      {variant === "grid" ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {images.slice(0, 5).map((src, k) => (
            <button key={src + k} type="button" onClick={() => setI(k)} aria-label={tr(locale, `Open photo ${k + 1}`, `ছবি ${fmtDigits(k + 1, locale)} দেখুন`)} className={`group relative overflow-hidden rounded-2xl ${k === 0 ? "col-span-2 h-56 md:row-span-2 md:h-auto" : "h-32 md:h-44"}`}>
              <Image src={src} alt={`${resolvedAlt} ${fmtDigits(k + 1, locale)}`} fill sizes="(min-width:768px) 25vw, 50vw" className="object-cover transition group-hover:scale-105" />
              {k === 4 && images.length > 5 && <span className="absolute inset-0 grid place-items-center bg-black/50 text-lg font-bold text-white">{tr(locale, `+${images.length - 5} photos`, `+${fmtDigits(images.length - 5, locale)}টি ছবি`)}</span>}
            </button>
          ))}
        </div>
      ) : (
        <div className="grid h-64 grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl md:h-[420px]">
          {images.slice(0, 3).map((src, k) => (
            <button key={src + k} type="button" onClick={() => setI(k)} aria-label={tr(locale, `Open photo ${k + 1}`, `ছবি ${fmtDigits(k + 1, locale)} দেখুন`)} className={`relative ${k === 0 ? "col-span-4 row-span-2 md:col-span-3" : "hidden md:block"}`}>
              <Image src={src} alt={`${resolvedAlt} ${fmtDigits(k + 1, locale)}`} fill priority={k === 0} sizes="(min-width:768px) 75vw, 100vw" className="object-cover" />
              {k === 0 && <span className="absolute bottom-3 right-3 rounded-lg bg-black/60 px-3 py-1 text-xs font-semibold text-white">{tr(locale, `📷 ${images.length} photos`, `📷 ${fmtDigits(images.length, locale)}টি ছবি`)}</span>}
            </button>
          ))}
        </div>
      )}
      {i !== null && (
        <div role="dialog" aria-modal="true" aria-label={tr(locale, "Photo viewer", "ছবি দর্শক")} className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4">
          <button className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white" aria-label={tr(locale, "Close", "বন্ধ করুন")} onClick={() => setI(null)}>✕</button>
          <button className="absolute left-2 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-2xl text-white md:left-6" aria-label={tr(locale, "Previous photo", "আগের ছবি")} onClick={() => next(-1)}>‹</button>
          <div className="relative h-[70vh] w-full max-w-5xl">
            <Image src={images[i]} alt={`${resolvedAlt} ${fmtDigits(i + 1, locale)}`} fill sizes="100vw" className="object-contain" />
          </div>
          <button className="absolute right-2 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-2xl text-white md:right-6" aria-label={tr(locale, "Next photo", "পরের ছবি")} onClick={() => next(1)}>›</button>
          <p className="absolute bottom-4 text-sm text-white/80">{fmtDigits(i + 1, locale)} / {fmtDigits(images.length, locale)}</p>
        </div>
      )}
    </>
  );
}
