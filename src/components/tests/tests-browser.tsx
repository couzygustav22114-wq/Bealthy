"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { tests, type Test } from "@/content/tests";
import { TestCard } from "@/components/cards/cards";
import { useI18n } from "@/components/providers/i18n";
import { cn } from "@/lib/utils";

const CATS: Test["category"][] = ["personality", "wellbeing", "clinical", "cognitive"];

export function TestsBrowser() {
  const { t, lang } = useI18n();
  const [cat, setCat] = useState<Test["category"] | "all">("all");
  const list = cat === "all" ? tests : tests.filter((x) => x.category === cat);
  return (
    <div>
      <div role="tablist" aria-label={t.common.filters} className="mb-8 flex flex-wrap gap-2">
        {(["all", ...CATS] as const).map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={cat === c}
            onClick={() => setCat(c)}
            className={cn("relative rounded-full border px-4 py-2 text-sm font-medium transition-colors", cat === c ? "border-transparent text-on-accent" : "border-line text-muted hover:text-fg")}
          >
            {cat === c && <motion.span layoutId="tests-cat" className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
            <span className="relative">{c === "all" ? t.tests.all : t.tests.categories[c]}</span>
          </button>
        ))}
      </div>
      <motion.ul layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((x) => (
            <motion.li key={x.slug} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.2 }}>
              <TestCard test={x} lang={lang} t={t} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
