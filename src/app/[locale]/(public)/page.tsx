import { setRequestLocale } from "next-intl/server";
import { PopHome } from "@/features/home/pop/pop-home";

export const revalidate = 60;

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <PopHome />;
}
