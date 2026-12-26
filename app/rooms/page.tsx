import type { Metadata } from "next";
import Link from "next/link";
import { getProperties, searchRooms } from "@/lib/hotel";
import { tr } from "@/lib/i18n";
import { getSite } from "@/lib/site";
import { parseStay, fmtStay, nightsBetween } from "@/lib/stay";
import { BookingForm } from "@/components/BookingForm";
import { RoomResults } from "@/components/RoomResults";
import { IconArrowRight, IconBed, IconPhone } from "@/components/Icons";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "Rooms & rates", "রুম ও ভাড়া") };
}

/** GET hotel/availability (cached 60 s per tenant on the API, revalidated here every 60 s). */
export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const stay = parseStay(await searchParams);
  const site = await getSite();
  const locale = site.locale;
  const [rooms, properties] = await Promise.all([
    searchRooms(stay, locale).catch(() => []),
    getProperties().catch(() => []),
  ]);
  const hotline = site.contact.hotline || site.contact.phone;
  const telHref = hotline ? `tel:${hotline.replace(/[^+0-9]/g, "")}` : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-eyebrow">
            <IconBed size={14} />
            <span>{tr(locale, "Live Availability", "লাইভ প্রাপ্যতা")}</span>
          </p>
          <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {tr(locale, "Rooms & Rates", "রুম ও ভাড়া")}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{fmtStay(stay, locale)}</p>
        </div>
        <Link href="/" className="btn-outline text-xs">
          {tr(locale, "Back to Stays Overview", "হোটেল হোমে ফিরুন")}
        </Link>
      </div>

      <details className="card mb-6 p-4 md:p-5" open>
        <summary className="cursor-pointer list-none font-semibold text-brand">
          {fmtStay(stay, locale)}{" "}
          <span className="text-sm text-accent-dark">
            ({tr(locale, "modify dates or guests", "তারিখ বা অতিথি পরিবর্তন")})
          </span>
        </summary>
        <div className="mt-4">
          <BookingForm compact initial={stay} />
        </div>
      </details>

      {rooms.length > 0 ? (
        <RoomResults
          properties={properties.map(({ id, name, propertyType }) => ({ id, name, propertyType }))}
          rooms={rooms}
          stay={stay}
          nights={nightsBetween(stay.checkIn, stay.checkOut)}
        />
      ) : (
        <div className="card p-8 text-center sm:p-12">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-light text-brand">
            <IconBed size={26} />
          </span>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
            {tr(locale, "No rooms open for these dates yet", "এই তারিখে কোনো খালি রুম পাওয়া যায়নি")}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            {tr(
              locale,
              `Try adjusting your check-in or check-out dates above, or contact ${site.name} directly for seasonal availability and custom stay requests.`,
              `উপরে চেক-ইন বা চেক-আউট তারিখ পরিবর্তন করে আবার খুঁজুন অথবা বিশেষ বুকিংয়ের জন্য সরাসরি ${site.name}-এর সাথে যোগাযোগ করুন।`,
            )}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {telHref && hotline && (
              <a href={telHref} className="btn-accent">
                <IconPhone size={15} />
                <span>{tr(locale, `Call ${hotline}`, `কল করুন ${hotline}`)}</span>
              </a>
            )}
            <Link href="/contact" className="btn-brand">
              <span>{tr(locale, "Contact Reservations", "রিজার্ভেশনে যোগাযোগ")}</span>
              <IconArrowRight size={15} />
            </Link>
            <Link href="/" className="btn-outline">
              <span>{tr(locale, "Explore Property Overview", "মূল পাতায় ফিরুন")}</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
