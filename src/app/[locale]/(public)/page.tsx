import { setRequestLocale } from "next-intl/server";
import { SimpleHome } from "@/features/home/simple/simple-home";

export const revalidate = 60;

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <SimpleHome />;
}
