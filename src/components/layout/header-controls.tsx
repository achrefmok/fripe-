"use client";

import { Languages, Moon, Sun } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { useLocaleSwitch } from "@/i18n/use-locale-switch";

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
  const { pathname, onSwitch } = useLocaleSwitch();
  const other = locale === "ar" ? "fr" : "ar";

  // Dans l'en-tête public : la langue cible en toutes lettres, plus claire qu'une icône.
  if (compact) {
    return (
      <Link href={pathname} locale={other} hrefLang={other} aria-label={`${t("language")}, ${t("languageLabel")}`} prefetch={false} onClick={(event) => onSwitch(event, other)} className="fx-lang">
        <span lang={other} aria-hidden="true">{t("language")}</span>
      </Link>
    );
  }

  return (
    <Button variant="ghost" asChild className="px-3">
      <Link href={pathname} locale={other} hrefLang={other} prefetch={false} onClick={(event) => onSwitch(event, other)}>
        <Languages />
        <span lang={other}>{t("language")}</span>
      </Link>
    </Button>
  );
}
