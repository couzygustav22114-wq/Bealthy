"use client";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme";
import { useI18n } from "@/components/providers/i18n";
import { buttonClass } from "@/components/ui/button";

export function ThemeSwitcher() {
  const { theme, toggle } = useTheme();
  const { t } = useI18n();
  return (
    <button onClick={toggle} className={buttonClass("ghost", "icon")} aria-label={t.theme.toggle} title={theme === "dark" ? t.theme.light : t.theme.dark}>
      {theme === "dark" ? <Sun className="size-[1.15rem]" aria-hidden /> : <Moon className="size-[1.15rem]" aria-hidden />}
    </button>
  );
}
