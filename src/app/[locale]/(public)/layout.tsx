import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { MobileTabbar } from "@/components/layout/mobile-tabbar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { WelcomeDialog } from "@/features/auth/components/welcome-dialog";
import { ClientMessages } from "@/i18n/client-messages";

export default function PublicLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("common");

  return (
    <ClientMessages group="public">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-2 focus:z-50 focus:bg-foreground focus:px-3 focus:py-2 focus:text-background"
      >
        {t("skipToContent")}
      </a>
      <SiteHeader />
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <MobileTabbar />
      <WelcomeDialog />
    </ClientMessages>
  );
}
