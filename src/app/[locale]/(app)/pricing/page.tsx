import { setRequestLocale } from "next-intl/server";
import PricingView from "./_components/PricingView";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PricingView />;
}
