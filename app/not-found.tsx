import { cookies } from "next/headers";
import Link from "next/link";
import { LOCALE_COOKIE, tr } from "@/lib/i18n";
import { getSite } from "@/lib/site";

export default async function NotFound() {
  const locale = await getSite()
    .then((m) => m.locale)
    .catch(async () => ((await cookies()).get(LOCALE_COOKIE)?.value === "bn" ? "bn" : "en"));
  return (
    <div className="p-20 text-center">
      <h1 className="text-2xl font-bold">{tr(locale, "Page not found", "পৃষ্ঠাটি পাওয়া যায়নি")}</h1>
      <Link href="/" className="btn-accent mt-6">{tr(locale, "Go home", "হোমে ফিরুন")}</Link>
    </div>
  );
}
