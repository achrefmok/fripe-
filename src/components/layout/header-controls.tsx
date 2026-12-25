"use client";

import { Languages, Moon, Sun } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";

export function ThemeToggle() {
  const t = useTranslations("common");
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t("theme")}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}

// Passe de l'arabe au français (et inversement) en restant sur la même page.
export function LocaleSwitch({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const other = locale === "ar" ? "fr" : "ar";

  // Dans l'en-tête public : une icône de la taille des autres, la langue cible en infobulle.
  if (compact) {
    return (
      <Link href={pathname} locale={other} hrefLang={other} aria-label={t("languageLabel")} title={t("language")} prefetch={false} className="luxe-icon-button">
        <Languages className="size-[19px]" strokeWidth={1.8} />
      </Link>
    );
  }

  return (
    <Button variant="ghost" asChild className="px-3">
      <Link href={pathname} locale={other} hrefLang={other} aria-label={t("languageLabel")} prefetch={false}>
        <Languages />
        <span lang={other}>{t("language")}</span>
      </Link>
    </Button>
  );
}
