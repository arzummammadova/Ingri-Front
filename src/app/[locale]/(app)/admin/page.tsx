import { setRequestLocale } from "next-intl/server";
import AdminOverview from "./_components/AdminOverview";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminOverview />;
}
