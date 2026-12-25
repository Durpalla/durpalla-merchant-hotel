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
const defaultFacilities = [
  "High-Speed Wi-Fi",
  "24/7 Front Desk",
  "Air-Conditioned Rooms",
  "Daily Housekeeping",
  "Complimentary Bottled Water",
  "Secure Parking",
  "Instant Digital Voucher",
  "Dedicated Concierge Support",
];

function formatDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export default async function Home() {
  const [merchant, home, properties, content, fetchedOffers] = await Promise.all([
    getSite(),
    getHome().catch(() => ({} as Record<string, unknown>)),
    getProperties().catch(() => []),
    getContent(),
    getOffers().catch(() => [] as Offer[]),
  ]);
  const rooms = featuredRooms(home);
  const hotel = properties[0];
  const configuredFacilities = [...new Set(properties.flatMap((p) => p.facilities))];
  const facilities = configuredFacilities.length > 0 ? configuredFacilities : defaultFacilities;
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
      value: rooms.length > 0 ? String(rooms.length) : "Curated",
      label: rooms.length === 1 ? "Room Category" : "Room Categories",
    },
    {
      icon: IconStar,
      value: reviewStats.average != null ? `${reviewStats.average}/5` : "Top Rated",
      label: reviewStats.count > 0 ? `${reviewStats.count.toLocaleString()} Verified Reviews` : "Hospitality Standard",
    },
    {
      icon: IconClock,
      value: hotel?.checkIn ? hotel.checkIn : "Flexible",
      label: hotel?.checkOut ? `Check-in · Out ${hotel.checkOut}` : "Seamless Check-In",
    },
    {
      icon: IconShieldCheck,
      value: "Best Rate",
      label: "Direct Property Booking",
    },
  ];

  const staySteps = [
    {
      step: "01",
      icon: IconCalendar,
      title: "Select Your Dates & Guests",
      body: "Enter check-in, check-out, and guest count to see real-time room availability and direct nightly rates.",
    },
    {
      step: "02",
      icon: IconBed,
      title: "Choose Your Room or Suite",
      body: "Compare room categories, bedding options, and included amenities with full pricing transparency.",
    },
    {
      step: "03",
      icon: IconKey,
      title: "Instant Confirmation & Check-In",
      body: "Pay securely online and receive your official booking voucher and PDF invoice straight to your inbox.",
    },
  ];

  const pillars = [
    {
      icon: IconShieldCheck,
      title: "Best Direct Rate",
      body: `Reserve directly with ${merchant.name} for official nightly tariffs, transparent taxes, and no middleman markups.`,
    },
    {
      icon: IconBed,
      title: "Curated Comfort & Cleanliness",
      body: "Every room and suite is prepared to high hospitality standards for restful leisure or business stays.",
    },
    {
      icon: IconKey,
      title: "Instant Digital Voucher",
      body: "Walk straight to reception with your confirmed booking reference and downloadable PDF invoice.",
    },
    {
      icon: IconPhone,
      title: "Warm Concierge Support",
      body: hotline
        ? `Special requests, airport transfers, or early check-in? Call reception at ${hotline}.`
        : "Our front desk team is happy to assist with room preferences, family stays, and event arrangements.",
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

      {/* Trust & Metrics Strip */}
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
              <span>Accommodations</span>
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Signature Rooms &amp; Suites
            </h2>
          </div>
          <Link href="/rooms" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-dark">
            <span>Check live room availability</span>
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
                      {taka(r.basePrice)} <span className="text-xs font-semibold text-slate-500">/ night</span>
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
                      <span>View room</span>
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
                Search live dates or inquire for seasonal room packages
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Use the availability bar above to check open rooms for your check-in and check-out dates, or contact {merchant.name} directly for tailored group and family stays.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/rooms" className="btn-accent">
                <span>Browse Availability</span>
                <IconArrowRight size={15} />
              </Link>
              <Link href="/contact" className="btn-outline">
                <span>Inquire Now</span>
              </Link>
            </div>
          </div>
        )}
      </section>

      <section id="amenities" className="scroll-mt-20 bg-gradient-to-br from-brand-dark via-brand to-brand-dark py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
            {configuredFacilities.length > 0 ? "Property Facilities" : "Hospitality Essentials"}
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold md:text-3xl">
            Amenities Crafted for Your Comfort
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
          <span>Visual Tour</span>
        </p>
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Property Gallery
        </h2>
        <div className="mt-6">
          <Gallery images={gallery} alt={`${merchant.name} photo`} />
        </div>
      </section>

      {/* How Booking Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="section-eyebrow">
            <IconSparkles size={14} />
            <span>Effortless Stays</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            How Direct Room Booking Works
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
            <span>Seasonal Packages</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Exclusive Stay Offers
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
                      <span>Promo</span>
                    </span>
                    {offer.endsAt && (
                      <span className="text-xs font-medium text-slate-500">Valid until {formatDate(offer.endsAt)}</span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-slate-900">{offer.title}</h3>
                  {(offer.subtitle || offer.description) && (
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{offer.subtitle || offer.description}</p>
                  )}
                </div>
                {offer.code && (
                  <div className="flex items-center justify-between rounded-xl border border-dashed border-brand/40 bg-brand-light/60 px-3.5 py-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">Code</span>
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
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <p className="section-eyebrow">
                <IconStar size={14} />
                <span>Verified Guests</span>
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Guest Reviews
                </h2>
                {reviewStats.average != null && (
                  <span className="rounded-xl bg-brand px-3 py-1 font-display text-base font-extrabold text-white">
                    {reviewStats.average}/5
                  </span>
                )}
                {reviewStats.count > 0 && (
                  <span className="text-sm font-medium text-slate-500">
                    {reviewStats.count.toLocaleString()} verified review{reviewStats.count === 1 ? "" : "s"}
                  </span>
                )}
              </div>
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
                  <p className="font-display text-sm font-bold text-slate-900">{r.author || "Verified Guest"}</p>
                  {properties.length > 1 && r.hotelName && <p className="text-xs text-slate-500">{r.hotelName}</p>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Why Stay With Us */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="section-eyebrow">
            <IconShieldCheck size={14} />
            <span>The {merchant.shortName} Standard</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Why Stay With {merchant.name}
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
              <span>Finding Us</span>
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900">Location &amp; Reservations</h2>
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
                <p className="font-bold text-slate-900">Reservations Desk</p>
                {hotline && <p className="mt-1">{hotline}</p>}
                {merchant.contact.email && <p className="text-slate-600">{merchant.contact.email}</p>}
              </div>
            )}
            {hotel?.checkIn && (
              <p className="mt-4 text-xs font-semibold text-slate-500">
                Check-in from {hotel.checkIn}{hotel.checkOut ? ` · Check-out until ${hotel.checkOut}` : ""}
              </p>
            )}
          </div>
          <LocationMap contact={merchant.contact} address={address} />
        </div>
      </section>

      {(merchant.apps.appStore || merchant.apps.googlePlay) && (
        <section id="app" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-14 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-dark to-brand p-8 text-white md:p-14">
            <div className="grid items-center gap-10 md:grid-cols-[1.4fr_1fr]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">Get the app</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold md:text-4xl">
                  Book faster with the {merchant.name} app
                </h2>
                <ul className="mt-5 space-y-2 text-sm text-white/85 sm:text-base">
                  <li>Mobile check-in &amp; digital room voucher</li>
                  <li>Room service &amp; guest requests from your phone</li>
                  <li>App-only rates with bKash, Nagad &amp; card payments</li>
                </ul>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  {merchant.apps.appStore && (
                    <a href={merchant.apps.appStore} className="flex items-center gap-2 rounded-xl bg-black px-4 py-2.5 ring-1 ring-white/20" aria-label="Download on the App Store">
                      <span className="leading-tight"><span className="block text-[10px]">Download on the</span><span className="font-semibold">App Store</span></span>
                    </a>
                  )}
                  {merchant.apps.googlePlay && (
                    <a href={merchant.apps.googlePlay} className="flex items-center gap-2 rounded-xl bg-black px-4 py-2.5 ring-1 ring-white/20" aria-label="Get it on Google Play">
                      <span className="text-xl" aria-hidden>▶</span><span className="leading-tight"><span className="block text-[10px]">GET IT ON</span><span className="font-semibold">Google Play</span></span>
                    </a>
                  )}
                </div>
              </div>
              <div className="mx-auto hidden w-56 rounded-[2.2rem] border-[7px] border-slate-900 bg-white p-2 text-slate-900 shadow-2xl md:block">
                <div className="rounded-[1.6rem] bg-slate-50 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-brand">
                    <span className="rounded bg-brand px-1 text-[9px] text-white">{merchant.logo.text}</span>
                    {merchant.shortName}
                  </div>
                  <div className="relative h-24 overflow-hidden rounded-xl">
                    <Image src={imageRoot + "/img/pool.jpg"} alt="" fill sizes="200px" className="object-cover" />
                  </div>
                  <div className="mt-2 space-y-1.5 text-[10px]">
                    <div className="rounded-lg bg-white p-2 shadow-sm"><span className="text-slate-400">CHECK-IN</span><br /><b>Pick your dates</b></div>
                    <div className="rounded-lg bg-white p-2 shadow-sm"><span className="text-slate-400">GUESTS</span><br /><b>2 Adults · 1 Room</b></div>
                    <div className="rounded-lg bg-accent p-2 text-center font-bold text-white">Search</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Group Stays, Events & Retreats CTA Band */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-brand-dark via-brand to-brand-dark px-6 py-10 text-white shadow-xl sm:px-10 md:px-14 md:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-accent/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-white/10 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
                Group Stays &amp; Corporate Retreats
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl md:text-4xl">
                Planning a family celebration, conference, or group booking?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
                Speak directly with our hospitality team at {merchant.name} for multi-room blocks, conference venues, and tailored stay packages.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {telHref && hotline && (
                <a href={telHref} className="btn-accent px-6 py-3">
                  <IconPhone size={16} />
                  <span>Call {hotline}</span>
                </a>
              )}
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <span>Contact Us</span>
                <IconArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
