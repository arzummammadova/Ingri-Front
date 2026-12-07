import { setRequestLocale } from "next-intl/server";
import UserDetailView from "../../_components/UserDetailView";
export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return <UserDetailView id={id} />;
}
