import { setRequestLocale } from "next-intl/server";
import RolesView from "../_components/RolesView";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <RolesView />;
}
