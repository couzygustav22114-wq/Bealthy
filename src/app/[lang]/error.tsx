"use client";
import { useEffect } from "react";
import { RotateCcw, Home } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { Button, ButtonLink } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t, href } = useI18n();
  useEffect(() => {
    // Only the digest is logged: it identifies the server error without exposing user data.
    if (error.digest) console.error("BEALTHY error", error.digest);
  }, [error]);
  return (
    <section className="container-x py-16">
      <div className="card mx-auto max-w-xl p-10 text-center">
        <h1 className="font-heading text-3xl font-bold">{t.common.errorTitle}</h1>
        <p className="mt-3 text-muted">{t.common.errorBody}</p>
        {error.digest && <p className="mt-4 font-mono text-xs text-subtle">ref: {error.digest}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={reset}>
            <RotateCcw className="size-4" aria-hidden /> {t.common.tryAgain}
          </Button>
          <ButtonLink href={href("/")} variant="secondary">
            <Home className="size-4" aria-hidden /> {t.nav.home}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
