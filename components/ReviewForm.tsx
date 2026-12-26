"use client";
import { useState } from "react";
import { submitReview } from "@/lib/auth-actions";
import { useSite } from "@/lib/site-context";
import { fmtDigits, tr } from "@/lib/i18n";

/** Shown on a completed, paid booking when the API says `canReview`. */
export function ReviewForm({ bookingId, hotelId }: { bookingId: string; hotelId?: string }) {
  const { locale } = useSite();
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  if (state === "done") return <p role="status" className="card p-5 text-sm text-emerald-700">{tr(locale, "✓ Thanks for your review!", "✓ আপনার মতামতের জন্য ধন্যবাদ!")}</p>;
  return (
    <form className="card space-y-3 p-5" onSubmit={async (e) => {
      e.preventDefault();
      if (hotelId && text.trim().length < 3) return setErr(tr(locale, "Please write a few words about your stay.", "আপনার অবস্থান সম্পর্কে কয়েকটি শব্দ লিখুন।"));
      setState("busy"); setErr("");
      const r = await submitReview({ bookingId, hotelId, rating, text: text.trim() });
      if (r.ok) setState("done"); else { setState("idle"); setErr(r.message); }
    }}>
      <h2 className="font-bold">{tr(locale, "Rate your experience", "আপনার অভিজ্ঞতা মূল্যায়ন করুন")}</h2>
      <div role="radiogroup" aria-label={tr(locale, "Rating", "রেটিং")} className="flex gap-1 text-2xl">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={tr(locale, `${n} star${n > 1 ? "s" : ""}`, `${fmtDigits(n, locale)} স্টার`)} onClick={() => setRating(n)}
            className={n <= rating ? "text-amber-400" : "text-slate-300"}>★</button>
        ))}
      </div>
      <label className="label" htmlFor="review">{tr(locale, "Your review", "আপনার মতামত")}{hotelId ? "" : tr(locale, " (optional)", " (ঐচ্ছিক)")}</label>
      <textarea id="review" className="field min-h-24" maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
      <button className="btn-accent" type="submit" disabled={state === "busy"}>{state === "busy" ? tr(locale, "Sending…", "পাঠানো হচ্ছে…") : tr(locale, "Submit review", "রিভিউ জমা দিন")}</button>
    </form>
  );
}
