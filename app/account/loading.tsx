"use client";
import { Skeleton } from "@/components/StateMessage";
import { useOptionalSite } from "@/lib/site-context";

export default function Loading() {
  const site = useOptionalSite();
  return <Skeleton lines={3} locale={site?.locale} />;
}
