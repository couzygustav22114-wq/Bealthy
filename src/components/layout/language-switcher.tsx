"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/components/providers/i18n";
import { LOCALE_COOKIE, locales, switchLocalePath, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

function rememberLocale(l: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
}

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  return (
    <div role="group" aria-label={t.lang.switch} className={cn("flex items-center rounded-full border border-line p-0.5 text-xs font-semibold", className)}>
      {locales.map((l) => (
        <Link
          key={l}
          href={switchLocalePath(pathname, l)}
          onClick={() => rememberLocale(l)}
          hrefLang={l}
          lang={l}
          aria-current={l === lang ? "true" : undefined}
          className={cn(
            "rounded-full px-2.5 py-1 uppercase transition-colors",
            l === lang ? "bg-accent/15 text-accent-strong" : "text-subtle hover:text-fg",
          )}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}
