"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

function useThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  return () => setTheme(resolvedTheme === "dark" ? "light" : "dark");
}

export function ThemeToggle({ className }: Readonly<{ className?: string }>) {
  const t = useTranslations("common");
  const toggle = useThemeSwitch();

  return (
    <Button variant="ghost" size="icon" className={className} aria-label={t("theme")} onClick={toggle}>
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}

// Le même geste dans le pied de page, avec son libellé : sous 1024 px, l'en-tête laisse sa place à la bascule AR/FR.
export function FooterThemeToggle() {
  const t = useTranslations("common");
  const toggle = useThemeSwitch();

  return (
    <button type="button" className="lx-footer__theme" onClick={toggle}>
      <Sun className="hidden size-[18px] dark:block" aria-hidden="true" />
      <Moon className="size-[18px] dark:hidden" aria-hidden="true" />
      {t("theme")}
    </button>
  );
}
