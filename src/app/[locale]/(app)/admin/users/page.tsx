import { setRequestLocale } from "next-intl/server";
import UsersView from "../_components/UsersView";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <UsersView />;
}
