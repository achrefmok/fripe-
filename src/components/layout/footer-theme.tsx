"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const THEMES = [
  ["light", "themeLight", Sun],
  ["dark", "themeDark", Moon],
  ["system", "themeSystem", Monitor],
] as const;

const noop = () => () => undefined;

// Le thème en trois icônes : sur téléphone, l'en-tête n'a pas la place pour ce choix.
export function FooterTheme() {
  const t = useTranslations("common");
  const { theme, setTheme } = useTheme();
  // Le choix n'est connu que du navigateur : rien n'est marqué au rendu du serveur.
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  return (
    <div role="group" aria-label={t("pageSettings")} className="fx-foot__theme">
      {THEMES.map(([value, key, Icon]) => (
        <button key={value} type="button" title={t(key)} aria-label={t(key)} aria-pressed={mounted && theme === value} onClick={() => setTheme(value)}>
          <Icon className="size-4" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
