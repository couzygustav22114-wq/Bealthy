"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  Bot,
  Brain,
  ChevronDown,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessagesSquare,
  Search,
  Shield,
  SmilePlus,
  Sparkles,
  User,
  Wind,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useI18n } from "@/components/providers/i18n";
import { useAuth } from "@/components/providers/auth";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeSwitcher } from "./theme-switcher";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function useNavItems() {
  const { t } = useI18n();
  const main = [
    { path: "/brain-science", label: t.nav.brainScience },
    { path: "/psychology", label: t.nav.psychology },
    { path: "/growth", label: t.nav.growth },
    { path: "/wellness", label: t.nav.wellness },
    { path: "/specialists", label: t.nav.specialists },
    { path: "/tests", label: t.nav.tests },
    { path: "/knowledge", label: t.nav.knowledge },
  ];
  const services = [
    { path: "/brain-science/explorer", label: t.nav.explorer, desc: t.nav.servicesDesc.explorer, icon: Brain },
    { path: "/services/brain-training", label: t.nav.brainTraining, desc: t.nav.servicesDesc.brainTraining, icon: Activity },
    { path: "/services/mood", label: t.nav.mood, desc: t.nav.servicesDesc.mood, icon: SmilePlus },
    { path: "/services/meditation", label: t.nav.meditation, desc: t.nav.servicesDesc.meditation, icon: Wind },
    { path: "/services/assistant", label: t.nav.assistant, desc: t.nav.servicesDesc.assistant, icon: Bot },
    { path: "/services/academy", label: t.nav.academy, desc: t.nav.servicesDesc.academy, icon: GraduationCap },
    { path: "/services/community", label: t.nav.community, desc: t.nav.servicesDesc.community, icon: MessagesSquare },
  ];
  return { main, services };
}

export function Navbar() {
  const { t, href, lang } = useI18n();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const { main, services } = useNavItems();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const servicesRef = useRef<HTMLLIElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close popovers on route change (state adjusted during render), outside click or Escape
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMobileOpen(false);
    setServicesOpen(false);
    setUserOpen(false);
    setSearchOpen(false);
  }
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (servicesRef.current && !servicesRef.current.contains(e.target as Node)) setServicesOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setServicesOpen(false);
        setUserOpen(false);
        setSearchOpen(false);
        setMobileOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
  }, [mobileOpen]);

  const isActive = (p: string) => pathname === href(p) || pathname.startsWith(href(p) + "/");

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[200] rounded-md bg-accent px-4 py-2 text-navy focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t.nav.skipToContent}
      </a>
      <header
        className={cn(
          "sticky top-0 z-50 w-full transition-[background,border-color,box-shadow] duration-300",
          scrolled ? "nav-glass shadow-[var(--shadow)]" : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="container-x flex h-16 max-w-[1440px] items-center gap-3 lg:h-[4.5rem]">
          <Link href={href("/")} className="mr-2 rounded-lg" aria-label={`BEALTHY — ${t.nav.home}`}>
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden flex-1 items-center justify-center xl:flex">
            <ul className="flex items-center gap-0.5" onMouseLeave={() => setHovered(null)}>
              {main.map((it) => (
                <li key={it.path} className="relative" onMouseEnter={() => setHovered(it.path)}>
                  {hovered === it.path && (
                    <motion.span
                      layoutId="nav-hover"
                      className="absolute inset-0 rounded-full bg-surface-2"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      aria-hidden
                    />
                  )}
                  <Link
                    href={href(it.path)}
                    aria-current={isActive(it.path) ? "page" : undefined}
                    className={cn(
                      "relative block whitespace-nowrap rounded-full px-2.5 py-2 text-[0.85rem] font-medium transition-colors",
                      isActive(it.path) ? "text-fg" : "text-muted hover:text-fg",
                    )}
                  >
                    {it.label}
                    {isActive(it.path) && (
                      <motion.span
                        layoutId="nav-active"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#2f6fe4] to-cyan"
                      />
                    )}
                  </Link>
                </li>
              ))}
              <li className="relative" ref={servicesRef}>
                <button
                  onClick={() => setServicesOpen((o) => !o)}
                  aria-expanded={servicesOpen}
                  aria-haspopup="true"
                  className={cn(
                    "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-[0.85rem] font-medium transition-colors",
                    servicesOpen || pathname.includes("/services") ? "text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {t.nav.services}
                  <ChevronDown className={cn("size-4 transition-transform", servicesOpen && "rotate-180")} aria-hidden />
                </button>
                <AnimatePresence>
                  {servicesOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.16 }}
                      className="card absolute right-0 top-full mt-3 w-[34rem] p-3"
                    >
                      <ul className="grid grid-cols-2 gap-1">
                        {services.map((s) => (
                          <li key={s.path}>
                            <Link href={href(s.path)} className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-surface-2">
                              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
                                <s.icon className="size-4.5" aria-hidden />
                              </span>
                              <span>
                                <span className="block text-sm font-semibold">{s.label}</span>
                                <span className="block text-xs text-muted">{s.desc}</span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-1 xl:ml-0">
            <button
              onClick={() => setSearchOpen(true)}
              className={buttonClass("ghost", "icon")}
              aria-label={t.nav.search}
              title={`${t.nav.search} (Ctrl K)`}
            >
              <Search className="size-[1.15rem]" aria-hidden />
            </button>
            <LanguageSwitcher />
            <ThemeSwitcher />
            <div className="ml-1 hidden items-center gap-2 sm:flex">
              {user ? (
                <div className="relative" ref={userRef}>
                  <button
                    onClick={() => setUserOpen((o) => !o)}
                    aria-expanded={userOpen}
                    className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 text-sm hover:border-accent/50"
                  >
                    <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-cyan to-mint text-xs font-bold text-navy">
                      {user.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="max-w-[6rem] truncate">{user.name}</span>
                  </button>
                  <AnimatePresence>
                    {userOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        className="card absolute right-0 top-full mt-3 w-56 p-2 text-sm"
                      >
                        <Link href={href("/dashboard")} className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-surface-2">
                          <LayoutDashboard className="size-4" aria-hidden /> {t.nav.dashboard}
                        </Link>
                        {user.role === "admin" && (
                          <Link href={href("/admin")} className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-surface-2">
                            <Shield className="size-4" aria-hidden /> {t.nav.admin}
                          </Link>
                        )}
                        <button
                          onClick={async () => {
                            await logout();
                            router.push(href("/"));
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-surface-2"
                        >
                          <LogOut className="size-4" aria-hidden /> {t.nav.logout}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Link href={href("/login")} className={buttonClass("ghost", "sm", "xl:max-2xl:hidden")}>
                    {t.nav.login}
                  </Link>
                  <Link href={href("/login")} className={buttonClass("primary", "sm", "hidden xl:max-2xl:inline-flex")}>
                    {t.nav.login}
                  </Link>
                  <Link href={href("/register")} className={buttonClass("primary", "sm", "xl:max-2xl:hidden")}>
                    {t.nav.register}
                  </Link>
                </>
              )}
            </div>
            <button
              className={cn(buttonClass("ghost", "icon"), "xl:hidden")}
              onClick={() => setMobileOpen(true)}
              aria-label={t.nav.openMenu}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / tablet navigation drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="fixed inset-0 z-[60] xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label={t.nav.closeMenu} />
            <motion.nav
              id="mobile-nav"
              aria-label="Mobile"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute right-0 top-0 flex h-full w-full max-w-sm flex-col overflow-y-auto bg-bg shadow-2xl"
            >
              <div className="flex h-16 items-center justify-between border-b border-line px-5">
                <Logo />
                <button className={buttonClass("ghost", "icon")} onClick={() => setMobileOpen(false)} aria-label={t.nav.closeMenu}>
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              <ul className="flex flex-col gap-0.5 p-3">
                {main.map((it) => (
                  <li key={it.path}>
                    <Link
                      href={href(it.path)}
                      className={cn(
                        "flex min-h-12 items-center rounded-xl px-4 text-base font-medium",
                        isActive(it.path) ? "bg-accent/10 text-accent" : "hover:bg-surface-2",
                      )}
                    >
                      {it.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="px-7 pb-2 pt-3 text-xs font-semibold uppercase tracking-widest text-subtle">{t.nav.services}</p>
              <ul className="grid grid-cols-2 gap-2 px-3">
                {services.map((s) => (
                  <li key={s.path}>
                    <Link href={href(s.path)} className="flex h-full flex-col gap-2 rounded-xl border border-line p-3 text-sm hover:border-accent/50">
                      <s.icon className="size-5 text-accent" aria-hidden />
                      <span className="font-medium leading-tight">{s.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-2 border-t border-line p-5">
                {user ? (
                  <>
                    <Link href={href("/dashboard")} className={buttonClass("secondary", "md")}>
                      <User className="size-4" aria-hidden /> {t.nav.dashboard}
                    </Link>
                    <button
                      onClick={async () => {
                        await logout();
                        setMobileOpen(false);
                      }}
                      className={buttonClass("ghost", "md")}
                    >
                      {t.nav.logout}
                    </button>
                  </>
                ) : (
                  <>
                    <Link href={href("/register")} className={buttonClass("primary", "md")}>
                      <Sparkles className="size-4" aria-hidden /> {t.nav.register}
                    </Link>
                    <Link href={href("/login")} className={buttonClass("secondary", "md")}>
                      {t.nav.login}
                    </Link>
                  </>
                )}
                <p className="pt-2 text-center text-xs text-subtle">{lang === "mn" ? "Монгол / English" : "English / Монгол"}</p>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, href } = useI18n();
  const router = useRouter();
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 30);
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={onClose} aria-label={t.common.close} />
          <motion.form
            role="search"
            initial={{ y: -10, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (q.trim().length < 2) return;
              router.push(`${href("/search")}?q=${encodeURIComponent(q.trim())}`);
              onClose();
            }}
            className="card relative w-full max-w-xl p-2"
          >
            <label htmlFor="global-search" className="sr-only">
              {t.search.title}
            </label>
            <div className="flex items-center gap-3 px-3">
              <Search className="size-5 text-subtle" aria-hidden />
              <input
                ref={inputRef}
                id="global-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t.search.placeholder}
                className="h-12 flex-1 bg-transparent text-base outline-none placeholder:text-subtle"
                autoComplete="off"
              />
              <kbd className="hidden rounded border border-line px-1.5 py-0.5 text-[0.7rem] text-subtle sm:block">Esc</kbd>
            </div>
            <p className="px-4 pb-2 pt-1 text-xs text-subtle">{t.search.hint} · Enter ↵</p>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
