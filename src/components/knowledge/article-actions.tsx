"use client";
import { Bookmark, BookmarkCheck, Share2 } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { useToast } from "@/components/providers/toast";
import { useLocal } from "@/lib/store/local";
import { buttonClass } from "@/components/ui/button";

export function useSavedArticles() {
  return useLocal<string[]>("saved-articles", []);
}

export function ArticleActions({ slug, title }: { slug: string; title: string }) {
  const { t } = useI18n();
  const toast = useToast();
  const [saved, setSaved] = useSavedArticles();
  const isSaved = saved.includes(slug);
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* user cancelled */
      }
    }
    await navigator.clipboard?.writeText(url);
    toast(t.common.linkCopied, "info");
  };
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => {
          setSaved((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]));
          toast(isSaved ? t.common.bookmark : t.common.bookmarked, "success");
        }}
        aria-pressed={isSaved}
        className={buttonClass(isSaved ? "outline" : "secondary", "sm")}
      >
        {isSaved ? <BookmarkCheck className="size-4" aria-hidden /> : <Bookmark className="size-4" aria-hidden />}
        {isSaved ? t.common.bookmarked : t.common.bookmark}
      </button>
      <button onClick={share} className={buttonClass("secondary", "sm")}>
        <Share2 className="size-4" aria-hidden /> {t.common.share}
      </button>
    </div>
  );
}
