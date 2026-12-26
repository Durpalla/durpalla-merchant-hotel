import Image from "next/image";
import Link from "next/link";
import { LocationMap } from "@/components/LocationMap";
import { StorefrontBanner } from "@/components/StorefrontBanner";
import { BookingForm } from "@/components/BookingForm";
import { Gallery } from "@/components/Gallery";
import {
  IconArrowRight,
  IconBed,
  IconCalendar,
  IconCamera,
  IconClock,
  IconKey,
  IconMapPin,
  IconPhone,
  IconShieldCheck,
  IconSparkles,
  IconStar,
  IconTag,
} from "@/components/Icons";
import { fmtDateLocale, fmtDigits, fmtTimeLocale, tr } from "@/lib/i18n";
import { taka } from "@/lib/merchant";
import { getHome, getOffers, getSite, type Offer } from "@/lib/site";
import { featuredRooms, getContent, getProperties } from "@/lib/hotel";

const imageRoot = process.env.NEXT_PUBLIC_SHARED_SITE === "1" ? "/hotel" : "";
const roomImages = [imageRoot + "/img/room1.jpg", imageRoot + "/img/suite.jpg", imageRoot + "/img/room3.jpg"];
const defaultGallery = [
  imageRoot + "/img/resort.jpg",
  imageRoot + "/img/room1.jpg",
  imageRoot + "/img/suite.jpg",
  imageRoot + "/img/pool.jpg",
  imageRoot + "/img/rest.jpg",
];
const defaultFacilitiesEn = [
  "High-Speed Wi-Fi",
  "24/7 Front Desk",
  "Air-Conditioned Rooms",
  "Daily Housekeeping",
  "Complimentary Bottled Water",
  "Secure Parking",
  "Instant Digital Voucher",
  "Dedicated Concierge Support",
];
const defaultFacilitiesBn = [
  "হাই-স্পিড ওয়াই-ফাই",
  "২৪/৭ ফ্রন্ট ডেস্ক",
  "শীতাতপ নিয়ন্ত্রিত রুম",
  "দৈনিক হাউসকিপিং",
  "কমপ্লিমেন্টারি বিশুদ্ধ পানি",
  "নিরাপদ পার্কিং",
  "তাৎক্ষণিক ডিজিটাল ভাউচার",
  "সার্বক্ষণিক অতিথি সহায়তা",
];

export default async function Home() {
  const [merchant, home, properties, content, fetchedOffers] = await Promise.all([
    getSite(),
    getHome().catch(() => ({} as Record<string, unknown>)),
    getProperties().catch(() => []),
    getContent(),
    getOffers().catch(() => [] as Offer[]),
  ]);
  const locale = merchant.locale;
  const rooms = featuredRooms(home, locale);
  const hotel = properties[0];
  const configuredFacilities = [...new Set(properties.flatMap((p) => p.facilities))];
  const facilities = configuredFacilities.length > 0 ? configuredFacilities : locale === "bn" ? defaultFacilitiesBn : defaultFacilitiesEn;
  const configuredGallery = [...new Set([...merchant.banners.map((b) => b.image), ...properties.flatMap((p) => p.images)])];
  const gallery = configuredGallery.length > 0 ? configuredGallery : defaultGallery;
  const address = merchant.contact.address || hotel?.address;
  const { reviews, reviewStats } = content;
  const highlights = content.locationHighlights.length ? content.locationHighlights : hotel?.locationHighlights ?? [];
  const offers = (((home.offers as Offer[]) ?? []).length ? ((home.offers as Offer[]) ?? []) : fetchedOffers).slice(0, 3);
  const hotline = merchant.contact.hotline || merchant.contact.phone;
  const telHref = hotline ? `tel:${hotline.replace(/[^+0-9]/g, "")}` : null;

  const trustStats = [
    {
      icon: IconBed,
      value: rooms.length > 0 ? fmtDigits(rooms.length, locale) : tr(locale, "Curated", "নির্বাচিত"),
      label: tr(locale, rooms.length === 1 ? "Room Category" : "Room Categories", "রুম ক্যাটাগরি"),
    },
    {
      icon: IconStar,
      value: reviewStats.average != null ? `${fmtDigits(reviewStats.average, locale)}/${fmtDigits(5, locale)}` : tr(locale, "Top Rated", "শীর্ষ মান"),
      label: reviewStats.count > 0
        ? tr(locale, `${reviewStats.count.toLocaleString()} Verified Reviews`, `${fmtDigits(reviewStats.count, locale)}টি যাচাইকৃত রিভিউ`)
        : tr(locale, "Hospitality Standard", "আন্তরিক আতিথেয়তা"),
    },
    {
      icon: IconClock,
      value: hotel?.checkIn ? fmtTimeLocale(hotel.checkIn, locale) : tr(locale, "Flexible", "সহজ"),
      label: hotel?.checkOut
        ? tr(locale, `Check-in · Out ${hotel.checkOut}`, `চেক-ইন · চেক-আউট ${fmtTimeLocale(hotel.checkOut, locale)}`)
        : tr(locale, "Seamless Check-In", "ঝামেলামুক্ত চেক-ইন"),
    },
    {
      icon: IconShieldCheck,
      value: tr(locale, "Best Rate", "সেরা ভাড়া"),
      label: tr(locale, "Direct Property Booking", "সরাসরি হোটেল বুকিং"),
    },
  ];

  const staySteps = [
    {
      step: fmtDigits("01", locale),
      icon: IconCalendar,
      title: tr(locale, "Select Your Dates & Guests", "তারিখ ও অতিথি সংখ্যা নির্বাচন করুন"),
      body: tr(locale, "Enter check-in, check-out, and guest count to see real-time room availability and direct nightly rates.", "চেক-ইন, চেক-আউট ও অতিথি সংখ্যা দিয়ে রিয়েল-টাইম রুম প্রাপ্যতা ও ভাড়া দেখুন।"),
    },
    {
      step: fmtDigits("02", locale),
      icon: IconBed,
      title: tr(locale, "Choose Your Room or Suite", "আপনার পছন্দের রুম বা স্যুট বাছুন"),
      body: tr(locale, "Compare room categories, bedding options, and included amenities with full pricing transparency.", "রুমের ধরন, বিছানা ও সুবিধাসমূহ স্বচ্ছ ভাড়াসহ তুলনা করুন।"),
    },
    {
      step: fmtDigits("03", locale),
      icon: IconKey,
      title: tr(locale, "Instant Confirmation & Check-In", "তাৎক্ষণিক নিশ্চিতকরণ ও চেক-ইন"),
      body: tr(locale, "Pay securely online and receive your official booking voucher and PDF invoice straight to your inbox.", "অনলাইনে নিরাপদ পেমেন্ট করে ইমেইলে তাৎক্ষণিক বুকিং ভাউচার ও পিডিএফ ইনভয়েস পান।"),
    },
  ];

  const pillars = [
    {
      icon: IconShieldCheck,
      title: tr(locale, "Best Direct Rate", "সরাসরি সেরা ভাড়া"),
      body: tr(locale, `Reserve directly with ${merchant.name} for official nightly tariffs, transparent taxes, and no middleman markups.`, `কোনো বাড়তি কমিশন ছাড়াই সরাসরি ${merchant.name}-এর অফিশিয়াল ভাড়ায় রুম বুক করুন।`),
    },
    {
      icon: IconBed,
      title: tr(locale, "Curated Comfort & Cleanliness", "পরিচ্ছন্নতা ও আরাম"),
      body: tr(locale, "Every room and suite is prepared to high hospitality standards for restful leisure or business stays.", "অবকাশ বা ব্যবসায়িক সফরে প্রশান্তিময় অবস্থানের জন্য প্রতিটি রুম উচ্চমান বজায় রেখে প্রস্তুত।"),
    },
    {
      icon: IconKey,
      title: tr(locale, "Instant Digital Voucher", "তাৎক্ষণিক ডিজিটাল ভাউচার"),
      body: tr(locale, "Walk straight to reception with your confirmed booking reference and downloadable PDF invoice.", "বুকিং রেফারেন্স ও পিডিএফ ইনভয়েস নিয়ে সরাসরি রিসেপশনে দ্রুত চেক-ইন করুন।"),
    },
    {
      icon: IconPhone,
      title: tr(locale, "Warm Concierge Support", "আন্তরিক অতিথি সহায়তা"),
      body: hotline
        ? tr(locale, `Special requests, airport transfers, or early check-in? Call reception at ${hotline}.`, `বিশেষ অনুরোধ, এয়ারপোর্ট ট্রান্সফার বা আর্লি চেক-ইনের জন্য কল করুন: ${hotline}।`)
        : tr(locale, "Our front desk team is happy to assist with room preferences, family stays, and event arrangements.", "রুম পছন্দ, পারিবারিক অবস্থান ও ইভেন্ট আয়োজনের জন্য আমাদের ফ্রন্ট ডেস্ক সর্বদা প্রস্তুত।"),
    },
  ];

  const badgeText = [hotel?.name && hotel.name !== merchant.name ? hotel.name : merchant.name, address]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <StorefrontBanner
        service="hotel"
        fallbackImage={hotel?.images[0]}
        badgeText={badgeText}
        fallbackSubtitle={hotel?.description}
      />

      <div className="relative z-10 mx-auto -mt-28 max-w-7xl px-4 sm:px-6 lg:px-8">
        <BookingForm />
      </div>

      <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="card-elevated grid grid-cols-2 divide-y divide-slate-100 overflow-hidden sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {trustStats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="flex items-center gap-3.5 p-4 sm:p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-light text-brand">
                  <Icon size={20} />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-lg font-extrabold leading-tight text-slate-900 sm:text-xl">
                    {s.value}
                  </p>
                  <p className="truncate text-xs font-medium text-slate-500">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <section id="rooms" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-eyebrow">
              <IconBed size={14} />
              <span>{tr(locale, "Accommodations", "আবাসন")}</span>
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {tr(locale, "Signature Rooms & Suites", "বিশেষ রুম ও স্যুটসমূহ")}
            </h2>
          </div>
          <Link href="/rooms" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-dark">
            <span>{tr(locale, "Check live room availability", "খালি রুম দেখুন")}</span>
            <IconArrowRight size={15} />
          </Link>
        </div>
        {rooms.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.slice(0, 6).map((r, i) => (
              <Link
                key={r.id}
                href={`/rooms/${r.id}`}
                className="card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl"
              >
                <div className="relative h-56 overflow-hidden bg-slate-100">
                  <Image
                    src={r.images[0] ?? roomImages[i % roomImages.length]}
                    alt={r.name}
                    fill
                    sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-brand">
                      {r.name}
                    </h3>
                    {r.summary && <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{r.summary}</p>}
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <p className="font-display text-lg font-extrabold text-accent-dark">
                      {taka(r.basePrice, locale)} <span className="text-xs font-semibold text-slate-500">{tr(locale, "/ night", "/ রাত")}</span>
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
                      <span>{tr(locale, "View room", "রুম দেখুন")}</span>
                      <IconArrowRight size={13} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card mt-8 flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-xl">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {tr(locale, "Search live dates or inquire for seasonal room packages", "তারিখ অনুযায়ী রুম খুঁজুন বা মৌসুমি প্যাকেজ জানুন")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {tr(
                  locale,
                  `Use the availability bar above to check open rooms for your check-in and check-out dates, or contact ${merchant.name} directly for tailored group and family stays.`,
                  `উপরে চেক-ইন ও চেক-আউট তারিখ দিয়ে খালি রুম দেখুন অথবা পারিবারিক ও গ্রুপ বুকিংয়ের জন্য সরাসরি ${merchant.name}-এর সাথে যোগাযোগ করুন।`,
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/rooms" className="btn-accent">
                <span>{tr(locale, "Browse Availability", "খালি রুম দেখুন")}</span>
                <IconArrowRight size={15} />
              </Link>
              <Link href="/contact" className="btn-outline">
                <span>{tr(locale, "Inquire Now", "যোগাযোগ করুন")}</span>
              </Link>
            </div>
          </div>
        )}
      </section>

      <section id="amenities" className="scroll-mt-20 bg-gradient-to-br from-brand-dark via-brand to-brand-dark py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
            {configuredFacilities.length > 0 ? tr(locale, "Property Facilities", "হোটেল সুবিধাসমূহ") : tr(locale, "Hospitality Essentials", "আতিথেয়তা সুবিধাসমূহ")}
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold md:text-3xl">
            {tr(locale, "Amenities Crafted for Your Comfort", "আপনার আরামের জন্য আধুনিক সুবিধাসমূহ")}
          </h2>
          <ul className="mt-7 flex flex-wrap gap-2.5 text-sm">
            {facilities.map((f) => (
              <li key={f} className="rounded-full bg-white/10 px-4 py-2 font-medium ring-1 ring-white/15 backdrop-blur-sm">
                {f}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="gallery" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
        <p className="section-eyebrow">
          <IconCamera size={14} />
          <span>{tr(locale, "Visual Tour", "ফটো গ্যালারি")}</span>
        </p>
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {tr(locale, "Property Gallery", "আমাদের গ্যালারি")}
        </h2>
        <div className="mt-6">
          <Gallery images={gallery} alt={`${merchant.name} photo`} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="section-eyebrow">
            <IconSparkles size={14} />
            <span>{tr(locale, "Effortless Stays", "সহজ বুকিং")}</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {tr(locale, "How Direct Room Booking Works", "সরাসরি রুম বুকিং যেভাবে কাজ করে")}
          </h2>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {staySteps.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="card p-6">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-2xl bg-brand-light text-brand">
                    <Icon size={20} />
                  </span>
                  <span className="font-display text-2xl font-extrabold text-slate-200">{item.step}</span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {offers.length > 0 && (
        <section id="offers" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
          <p className="section-eyebrow">
            <IconTag size={14} />
            <span>{tr(locale, "Seasonal Packages", "বিশেষ প্যাকেজ")}</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {tr(locale, "Exclusive Stay Offers", "বিশেষ ছাড় ও অফার")}
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <article
                key={offer.id}
                className="card flex flex-col justify-between gap-4 overflow-hidden p-5 transition hover:border-brand/30 hover:shadow-md"
              >
                <div>
                  {offer.image && (
                    <div className="relative mb-4 h-36 overflow-hidden rounded-xl">
                      <Image src={offer.image} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" />
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent-dark">
                      <IconTag size={12} />
                      <span>{tr(locale, "Promo", "প্রোমো")}</span>
                    </span>
                    {offer.endsAt && (
                      <span className="text-xs font-medium text-slate-500">
                        {tr(locale, "Valid until", "মেয়াদ")} {fmtDateLocale(offer.endsAt, locale)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-slate-900">{offer.title}</h3>
                  {(offer.subtitle || offer.description) && (
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{offer.subtitle || offer.description}</p>
                  )}
                </div>
                {offer.code && (
                  <div className="flex items-center justify-between rounded-xl border border-dashed border-brand/40 bg-brand-light/60 px-3.5 py-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">{tr(locale, "Code", "কোড")}</span>
                    <code className="font-mono text-sm font-extrabold tracking-wider text-brand-dark">{offer.code}</code>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section id="reviews" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
          <div>
            <p className="section-eyebrow">
              <IconStar size={14} />
              <span>{tr(locale, "Verified Guests", "যাচাইকৃত অতিথি")}</span>
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {tr(locale, "Guest Reviews", "অতিথিদের মতামত")}
              </h2>
              {reviewStats.average != null && (
                <span className="rounded-xl bg-brand px-3 py-1 font-display text-base font-extrabold text-white">
                  {fmtDigits(reviewStats.average, locale)}/{fmtDigits(5, locale)}
                </span>
              )}
              {reviewStats.count > 0 && (
                <span className="text-sm font-medium text-slate-500">
                  {tr(locale, `${reviewStats.count.toLocaleString()} verified review${reviewStats.count === 1 ? "" : "s"}`, `${fmtDigits(reviewStats.count, locale)}টি যাচাইকৃত রিভিউ`)}
                </span>
              )}
            </div>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {reviews.slice(0, 6).map((r) => (
              <figure key={r.id} className="card flex flex-col justify-between p-6">
                <div>
                  <p className="text-amber-500" aria-label={`${r.rating} out of 5`}>
                    {"★".repeat(Math.round(r.rating))}
                    <span className="text-slate-300">{"★".repeat(5 - Math.round(r.rating))}</span>
                  </p>
                  {r.text && <blockquote className="mt-3 text-sm leading-relaxed text-slate-600">&ldquo;{r.text}&rdquo;</blockquote>}
                </div>
                <figcaption className="mt-4 border-t border-slate-100 pt-3">
                  <p className="font-display text-sm font-bold text-slate-900">{r.author || tr(locale, "Verified Guest", "অতিথি")}</p>
                  {properties.length > 1 && r.hotelName && <p className="text-xs text-slate-500">{r.hotelName}</p>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="section-eyebrow">
            <IconShieldCheck size={14} />
            <span>{tr(locale, `The ${merchant.shortName} Standard`, `${merchant.shortName}-এর মান`)}</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {tr(locale, `Why Stay With ${merchant.name}`, `কেন ${merchant.name}-এ থাকবেন`)}
          </h2>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="card p-6">
                <span className="grid size-11 place-items-center rounded-2xl bg-brand-light text-brand">
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-slate-900">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="location" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-14 sm:px-6 lg:px-8">
        <div className="card grid overflow-hidden md:grid-cols-[1fr_1.4fr]">
          <div className="p-6 md:p-8">
            <p className="section-eyebrow">
              <IconMapPin size={14} />
              <span>{tr(locale, "Finding Us", "অবস্থান")}</span>
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900">
              {tr(locale, "Location & Reservations", "অবস্থান ও রিজার্ভেশন")}
            </h2>
            {address && <p className="mt-3 text-sm leading-relaxed text-slate-600">{address}</p>}
            {highlights.length > 0 && (
              <ul className="mt-5 space-y-2 text-sm text-slate-700">
                {highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <IconMapPin size={15} className="mt-0.5 shrink-0 text-brand" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}
            {(hotline || merchant.contact.email) && (
              <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                <p className="font-bold text-slate-900">{tr(locale, "Reservations Desk", "রিজার্ভেশন ডেস্ক")}</p>
                {hotline && <p className="mt-1">{hotline}</p>}
                {merchant.contact.email && <p className="text-slate-600">{merchant.contact.email}</p>}
              </div>
            )}
            {hotel?.checkIn && (
              <p className="mt-4 text-xs font-semibold text-slate-500">
                {tr(locale, `Check-in from ${hotel.checkIn}`, `চেক-ইন ${fmtTimeLocale(hotel.checkIn, locale)} থেকে`)}
                {hotel.checkOut ? tr(locale, ` · Check-out until ${hotel.checkOut}`, ` · চেক-আউট ${fmtTimeLocale(hotel.checkOut, locale)} পর্যন্ত`) : ""}
              </p>
            )}
          </div>
          <LocationMap contact={merchant.contact} address={address} locale={locale} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-brand-dark via-brand to-brand-dark px-6 py-10 text-white shadow-xl sm:px-10 md:px-14 md:py-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-accent/25 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
                {tr(locale, "Group Stays & Corporate Retreats", "গ্রুপ অবস্থান ও কর্পোরেট রিট্রিট")}
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl md:text-4xl">
                {tr(locale, "Planning a family celebration, conference, or group booking?", "পারিবারিক অনুষ্ঠান, কনফারেন্স বা গ্রুপ রুম বুকিংয়ের পরিকল্পনা করছেন?")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
                {tr(
                  locale,
                  `Speak directly with our hospitality team at ${merchant.name} for multi-room blocks, conference venues, and tailored stay packages.`,
                  `একাধিক রুম বুকিং, কনফারেন্স ভেন্যু ও বিশেষ প্যাকেজের জন্য সরাসরি ${merchant.name}-এর সাথে কথা বলুন।`,
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {telHref && hotline && (
                <a href={telHref} className="btn-accent px-6 py-3">
                  <IconPhone size={16} />
                  <span>{tr(locale, `Call ${hotline}`, `কল করুন ${hotline}`)}</span>
                </a>
              )}
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <span>{tr(locale, "Contact Us", "যোগাযোগ করুন")}</span>
                <IconArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
