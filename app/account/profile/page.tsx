import type { Metadata } from "next";
import { requireMe } from "@/lib/account";
import { tr } from "@/lib/i18n";
import { getSite } from "@/lib/site";
import { ProfileForm } from "@/components/ProfileForm";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getSite();
  return { title: tr(locale, "Profile", "প্রোফাইল") };
}

export default async function Profile() {
  const [{ locale }, me] = await Promise.all([getSite(), requireMe("/account/profile")]);
  return (<div><h1 className="mb-4 text-2xl font-bold">{tr(locale, "Profile", "প্রোফাইল")}</h1><ProfileForm initial={me} /></div>);
}
