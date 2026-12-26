import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPaymentStatus, authed } from "@/lib/account";
import { tr } from "@/lib/i18n";
import { getSite } from "@/lib/site";
import { StateMessage } from "@/components/StateMessage";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "Payment", "পেমেন্ট") };
}

/** Gateway return: `/payment/result?bookingId=&status=` (set by the API callback). Verified via GET payments/{id}/status. */
export default async function PaymentResult({ searchParams }: { searchParams: Promise<{ bookingId?: string; status?: string }> }) {
  const { bookingId, status } = await searchParams;
  const { locale } = await getSite();
  if (!bookingId) {
    return (
      <StateMessage
        tone="error"
        title={tr(locale, "Missing booking", "বুকিং তথ্য পাওয়া যায়নি")}
        body={tr(locale, "We could not tell which booking this payment was for.", "এই পেমেন্টটি কোন বুকিংয়ের জন্য তা শনাক্ত করা যায়নি।")}
        action={{ href: "/account/bookings", label: tr(locale, "My bookings", "আমার বুকিং") }}
      />
    );
  }
  const s = await authed(() => getPaymentStatus(bookingId), `/payment/result?bookingId=${bookingId}`).catch(() => null);
  if (s?.paid) redirect(`/booking/${bookingId}/confirmation`);
  const failed = s ? /(fail|cancel)/i.test(s.status) : /(fail|cancel)/i.test(status ?? "");
  return failed
    ? (
      <StateMessage
        tone="error"
        title={tr(locale, "Payment not completed", "পেমেন্ট সম্পন্ন হয়নি")}
        body={tr(locale, "No money was taken, or it will be returned by your bank/wallet. You can try paying again from your booking.", "কোনো টাকা কাটা হয়নি, অথবা কাটা হলে আপনার ব্যাংক/ওয়ালেটে ফেরত যাবে। আপনি বুকিং পাতা থেকে আবার পেমেন্ট করতে পারবেন।")}
        action={{ href: `/account/bookings/${bookingId}`, label: tr(locale, "View booking", "বুকিং দেখুন") }}
      />
    )
    : (
      <StateMessage
        title={tr(locale, "Payment is being confirmed", "পেমেন্ট যাচাই করা হচ্ছে")}
        body={tr(locale, "This can take a minute. Refresh this page, or check your booking shortly.", "এতে এক মিনিট সময় লাগতে পারে। পাতাটি রিফ্রেশ করুন বা কিছুক্ষণ পর আপনার বুকিং দেখুন।")}
        action={{ href: `/account/bookings/${bookingId}`, label: tr(locale, "View booking", "বুকিং দেখুন") }}
      />
    );
}
