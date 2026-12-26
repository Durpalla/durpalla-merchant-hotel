import type { Metadata } from "next";
import { requireMe } from "@/lib/account";
import { getQuote, getRoom } from "@/lib/hotel";
import { tr } from "@/lib/i18n";
import { getSite } from "@/lib/site";
import { parseStay } from "@/lib/stay";
import { CheckoutForm } from "@/components/CheckoutForm";
import { StateMessage } from "@/components/StateMessage";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "Checkout", "চেকআউট") };
}
export const dynamic = "force-dynamic";

/** Holds and bookings need a customer token, so log in first; the price shown is POST hotel/quote. */
export default async function CheckoutPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const stay = parseStay(sp);
  const { locale } = await getSite();
  const roomId = String(sp.room ?? "");
  if (!roomId) {
    return (
      <StateMessage
        title={tr(locale, "No room selected", "কোনো রুম নির্বাচন করা হয়নি")}
        body={tr(locale, "Choose a room and rate first.", "প্রথমে একটি রুম এবং ভাড়া নির্বাচন করুন।")}
        action={{ href: "/rooms", label: tr(locale, "See rooms", "রুম দেখুন") }}
      />
    );
  }
  const me = await requireMe(`/checkout?${new URLSearchParams(Object.entries(sp).map(([k, v]) => [k, String(Array.isArray(v) ? v[0] : v ?? "")]))}`);
  const planId = typeof sp.plan === "string" ? sp.plan : undefined;
  const [room, quote] = await Promise.all([getRoom(roomId, locale), getQuote(roomId, stay, planId).catch(() => null)]);
  if (!quote) {
    return (
      <StateMessage
        tone="error"
        title={tr(locale, "Room not available", "রুমটি খালি নেই")}
        body={tr(locale, "This room cannot be booked for the selected dates.", "নির্বাচিত তারিখে এই রুমটি বুক করা যাবে না।")}
        action={{ href: "/rooms", label: tr(locale, "See other rooms", "অন্যান্য রুম দেখুন") }}
      />
    );
  }
  return <CheckoutForm room={room} stay={stay} planId={quote?.ratePlanId ?? planId ?? room.ratePlans[0].id} quote={quote} phone={me.phone} />;
}
