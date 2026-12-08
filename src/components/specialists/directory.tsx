"use client";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { demoSpecialists, specialties, type ConsultType, type SpecialtyKey } from "@/content/specialists";
import { SpecialistCard } from "@/components/cards/cards";
import { EmptyState } from "@/components/ui/primitives";
import { Select } from "@/components/ui/form";
import { useI18n } from "@/components/providers/i18n";
import { formatMNT } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

type Sort = "relevance" | "price-asc" | "price-desc" | "experience";

export function SpecialistDirectory() {
  const { t, lang, tr } = useI18n();
  const [q, setQ] = useState("");
  const [spec, setSpec] = useState<"" | SpecialtyKey>("");
  const [city, setCity] = useState("");
  const [type, setType] = useState<"" | ConsultType>("");
  const [maxPrice, setMaxPrice] = useState(150000);
  const [thisWeek, setThisWeek] = useState(false);
  const [sort, setSort] = useState<Sort>("relevance");
  const [showFilters, setShowFilters] = useState(false);

  const cities = useMemo(() => Array.from(new Map(demoSpecialists.map((s) => [s.city, s.location])).entries()), []);

  const results = useMemo(() => {
    const qq = q.trim().toLowerCase();
    const list = demoSpecialists.filter((s) => {
      if (qq && !`${tr(s.name)} ${tr(s.title)} ${s.focus.map(tr).join(" ")}`.toLowerCase().includes(qq)) return false;
      if (spec && s.specialty !== spec) return false;
      if (city && s.city !== city) return false;
      if (type && !s.types.includes(type)) return false;
      if (s.price > maxPrice) return false;
      if (thisWeek) {
        const today = new Date().getDay();
        const hasDay = Object.entries(s.schedule).some(([d, hours]) => hours.length && Number(d) >= today);
        if (!hasDay) return false;
      }
      return true;
    });
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "experience") list.sort((a, b) => b.years - a.years);
    return list;
  }, [q, spec, city, type, maxPrice, thisWeek, sort, tr]);

  const active = !!(q || spec || city || type || maxPrice < 150000 || thisWeek);
  const clear = () => {
    setQ("");
    setSpec("");
    setCity("");
    setType("");
    setMaxPrice(150000);
    setThisWeek(false);
  };

  const filters = (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
      <div>
        <label htmlFor="f-spec" className="mb-1.5 block text-sm font-medium">
          {t.specialists.specialty}
        </label>
        <Select id="f-spec" value={spec} onChange={(e) => setSpec(e.target.value as SpecialtyKey | "")}>
          <option value="">{t.common.all}</option>
          {(Object.keys(specialties) as SpecialtyKey[]).map((k) => (
            <option key={k} value={k}>
              {tr(specialties[k])}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label htmlFor="f-city" className="mb-1.5 block text-sm font-medium">
          {t.specialists.location}
        </label>
        <Select id="f-city" value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">{t.common.all}</option>
          {cities.map(([k, l]) => (
            <option key={k} value={k}>
              {tr(l)}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label htmlFor="f-type" className="mb-1.5 block text-sm font-medium">
          {t.specialists.consultType}
        </label>
        <Select id="f-type" value={type} onChange={(e) => setType(e.target.value as ConsultType | "")}>
          <option value="">{t.common.all}</option>
          <option value="online">{t.specialists.online}</option>
          <option value="in-person">{t.specialists.inPerson}</option>
          <option value="phone">{t.specialists.phone}</option>
        </Select>
      </div>
      <div>
        <label htmlFor="f-price" className="mb-1.5 flex justify-between text-sm font-medium">
          <span>{t.specialists.priceRange}</span>
          <span className="text-accent">{formatMNT(maxPrice, lang)}</span>
        </label>
        <input
          id="f-price"
          type="range"
          min={30000}
          max={150000}
          step={5000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[var(--accent)]"
        />
      </div>
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" checked={thisWeek} onChange={(e) => setThisWeek(e.target.checked)} className="size-4 accent-[var(--accent)]" />
        {t.specialists.thisWeek}
      </label>
      {active && (
        <button onClick={clear} className="inline-flex items-center gap-1.5 self-start text-sm text-accent hover:underline">
          <X className="size-4" aria-hidden /> {t.common.clearFilters}
        </button>
      )}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside aria-label={t.common.filters} className="hidden lg:block">
        <div className="card sticky top-24 p-5">
          <p className="mb-4 flex items-center gap-2 font-heading font-semibold">
            <SlidersHorizontal className="size-4" aria-hidden /> {t.common.filters}
          </p>
          {filters}
        </div>
      </aside>
      <div className="min-w-0">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">{t.common.search}</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.specialists.searchPlaceholder}
              className="h-12 w-full rounded-full border border-line bg-surface pl-11 pr-4 outline-none focus:border-accent"
            />
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters((s) => !s)}
              aria-expanded={showFilters}
              className={cn("inline-flex h-12 items-center gap-2 rounded-full border border-line px-4 text-sm lg:hidden", active && "border-accent/50 text-accent")}
            >
              <SlidersHorizontal className="size-4" aria-hidden /> {t.common.filters}
            </button>
            <label className="sr-only" htmlFor="sort">
              {t.specialists.sortBy}
            </label>
            <Select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-12 rounded-full">
              <option value="relevance">{t.specialists.sortBy}</option>
              <option value="price-asc">{t.common.price} ↑</option>
              <option value="price-desc">{t.common.price} ↓</option>
              <option value="experience">{t.specialists.experience}</option>
            </Select>
          </div>
        </div>
        {showFilters && <div className="card mb-6 p-5 lg:hidden">{filters}</div>}
        <p className="mb-4 text-sm text-muted" aria-live="polite">
          {results.length} {t.specialists.results}
        </p>
        {results.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {results.map((s) => (
              <SpecialistCard key={s.id} s={s} lang={lang} t={t} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={t.common.noResults}
            text={t.common.noResultsHint}
            action={
              <button onClick={clear} className="text-sm font-semibold text-accent hover:underline">
                {t.common.clearFilters}
              </button>
            }
          />
        )}
      </div>
    </div>
  );
}
