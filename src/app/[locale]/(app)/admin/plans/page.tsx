import { setRequestLocale } from "next-intl/server";
import PlansAdminView from "../_components/PlansAdminView";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PlansAdminView />;
}
