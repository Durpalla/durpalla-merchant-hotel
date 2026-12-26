import type { Locale } from "./i18n";

/** Vertical wording shared by the account/booking screens. */
export const copy = {
  trip: "stay", Trip: "Stay", trips: "stays", ticket: "booking voucher", Ticket: "Booking voucher", ref: "Code",
  titleCol: "Hotel / room", dateCol: "Stay", unitsCol: "Room", unit: "Room", counter: "reception",
  bookingsWord: "reservations", bookingIcon: "🛏️", again: "Book another stay",
} as const;

const copyBn = {
  trip: "অবস্থান", Trip: "অবস্থান", trips: "অবস্থান", ticket: "বুকিং ভাউচার", Ticket: "বুকিং ভাউচার", ref: "কোড",
  titleCol: "হোটেল / রুম", dateCol: "অবস্থানের তারিখ", unitsCol: "রুম", unit: "রুম", counter: "রিসেপশন",
  bookingsWord: "রিজার্ভেশন", bookingIcon: "🛏️", again: "আরেকটি অবস্থান বুক করুন",
} as const;

export function getCopy(locale?: Locale | string) {
  return locale === "bn" ? copyBn : copy;
}
