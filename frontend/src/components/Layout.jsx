import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import {
  ArrowLeft, Banknote, BarChart3, Bell, Building2, HardHat, BookOpen, Bookmark, Briefcase, Calculator, Car, ChevronDown, FileType2, GraduationCap, Home, Languages, LayoutGrid, LifeBuoy, LogIn, MapPinned, MessagesSquare, Moon, MoonStar,
  MessageCircleQuestion, Newspaper, Package, PenSquare, Plane, ReceiptText, RefreshCw, SearchCheck, Settings, ShieldAlert, ShieldCheck, Store, Sun, UserRound, WifiOff, X,
} from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { api, apiAll } from "../api.js";
import { useAuth } from "../auth.jsx";
import { lang, setLang, t } from "../i18n.js";
import { useTheme } from "../theme.js";
import { useAppUpdate, useOnline } from "../pwa.js";
import { flushLessons } from "../offline.js";
import { useLiveNotifications } from "../live.js";
import { useScrollLock } from "../hooks.js";
import Footer from "./Footer.jsx";
import SeasonFall from "./SeasonFall.jsx";
import LiveToast from "./LiveToast.jsx";
import { InstallBanner, InstallHeaderButton, InstallMenuButton } from "./InstallApp.jsx";
import { TelegramHeaderButton } from "./TelegramConnect.jsx";
import Assistant from "./Assistant.jsx";
import { PageTransition } from "./motion.jsx";
import { Skeleton } from "./ui.jsx";
import { categoryOf } from "../categories.js";

function sections(user) {
  const all = [
    { to: "/", icon: Home, label: t("Асосӣ"), end: true, main: true, dock: 1 },
    user && { to: "/documents", icon: ShieldCheck, label: t("Ҳуҷҷатҳои ман"), short: t("Ҳуҷҷатҳо"), badge: "docs", main: true, dock: 2 },
    { to: "/jobs", icon: Briefcase, label: t("Ҷойи кор"), short: t("Кор"), main: true, dock: user ? 3 : 2 },
    { to: "/housing", icon: Building2, label: t("Манзил"), main: true },
    { to: "/tickets", icon: Plane, label: t("Чиптаҳо"), main: true, wide: true, dock: user ? null : 3 },
    { to: "/places", icon: MapPinned, label: t("Ҷойҳо"), main: true, dock: 4 },
    { to: "/shops", icon: Store, label: t("Мағозаҳо"), main: true, wide: true },
    { to: "/calculator", icon: Calculator, label: t("Нархи патент"), group: "more" },
    { to: "/guides", icon: BookOpen, label: t("Роҳнамо ва қонунҳо"), group: "more" },
    { to: "/checks", icon: SearchCheck, label: t("Санҷиши ҳуҷҷатҳо"), group: "more" },
    { to: "/translate", icon: FileType2, label: t("Тарҷумаи ҳуҷҷатҳо"), group: "more" },
    { to: "/course", icon: Languages, label: t("Курси забони русӣ"), group: "more" },
    { to: "/driving", icon: Car, label: t("Курси ронандагӣ"), group: "more" },
    { to: "/exam", icon: GraduationCap, label: t("Машқ барои имтиҳон"), group: "more" },
    { to: "/help", icon: LifeBuoy, label: t("Маркази ёрии ҳуқуқӣ"), group: "more" },
    { to: "/questions", icon: MessageCircleQuestion, label: t("Саволу ҷавоб"), group: "more" },
    { to: "/groups", icon: HardHat, label: t("Кори гурӯҳӣ"), group: "more" },
    { to: "/parcels", icon: Package, label: t("Посылка ба Ватан"), group: "more" },
    { to: "/scams", icon: ShieldAlert, label: t("Огоҳӣ аз қаллобон"), group: "more" },
    user && { to: "/saved-jobs", icon: Bookmark, label: t("Захира ва огоҳиҳо"), group: "more" },
    user && { to: "/payments", icon: ReceiptText, label: t("Архиви чекҳо"), group: "more" },
    user && { to: "/report", icon: BarChart3, label: t("Ҳисоботи моҳона"), group: "more" },
    { to: "/rate", icon: Banknote, label: t("Қурби расмӣ"), group: "home" },
    { to: "/news", icon: Newspaper, label: t("Хабарҳо"), group: "home" },
    { to: "/prayer", icon: MoonStar, label: t("Вақти намоз"), group: "home" },
    { to: "/feedback", icon: MessagesSquare, label: t("Фикру мулоҳиза"), group: "home" },
    user && { to: "/notifications", icon: Bell, label: t("Огоҳиҳо"), badge: "unread", group: "account" },
    user && { to: "/profile", icon: Settings, label: t("Профил ва танзимот"), group: "account" },
    !user && { to: "/login", icon: LogIn, label: t("Ворид шудан") },
  ];
  return all.filter(Boolean);
}

export const canEdit = (user) => user && (user.role === "editor" || user.role === "admin");

function useCounters(user, onNew) {
  const [counts, setCounts] = useState({ unread: 0, docs: 0 });
  const { pathname } = useLocation();
  useLiveNotifications(user, (msg) => {
    if (typeof msg.unread === "number") setCounts((c) => ({ ...c, unread: msg.unread }));
    if (msg.type === "notification") onNew?.(msg.notification);
  });
  useEffect(() => {
    if (!user) {
      setCounts({ unread: 0, docs: 0 });
      return;
    }
    let alive = true;
    const unread = api("/auth/notifications/unread-count/").then((r) => r.count).catch(() => 0);
    const docs = apiAll("/documents/my-documents/").then((list) => list.filter((d) => d.status !== "valid").length).catch(() => 0);
    Promise.all([unread, docs]).then(([u, d]) => alive && setCounts({ unread: u, docs: d }));
    return () => {
      alive = false;
    };
  }, [user, pathname]);
  return counts;
}

function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Muhojir">
      <img src="/logo.png" alt="" className="h-10 w-10 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="text-[18px] font-bold tracking-tight text-on-surface">Muhojir</span>
        <span className="mt-1 hidden text-[11px] font-medium text-on-surface-variant 2xl:block">{t("Ёрдамчии муҳоҷир")}</span>
      </span>
    </Link>
  );
}

function Count({ n, tone = "bg-secondary text-on-secondary" }) {
  if (!n) return null;
  return <span className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${tone}`}>{n}</span>;
}

const FLAGS = {
  tg: "linear-gradient(to bottom, #cc0000 0 28.6%, #ffffff 28.6% 71.4%, #006600 71.4% 100%)",
  ru: "linear-gradient(to bottom, #ffffff 0 33.4%, #0039a6 33.4% 66.7%, #d52b1e 66.7% 100%)",
};

export function LangSwitch() {
  const { user, setUser } = useAuth();
  const { dark } = useTheme();
  const choose = async (next) => {
    if (next === lang) return;
    setLang(next);
    if (user) {
      const data = await api("/auth/profile/", { method: "PATCH", body: { language: next } }).catch(() => null);
      if (data) setUser(data);
    }
  };
  return (
    <div className={`relative inline-flex items-center gap-0.5 rounded-lg p-[2px] ring-1 bg-surface-container-lowest ring-outline-variant/70`} role="group" aria-label={t("Забон")}>
      <m.span
        aria-hidden
        className={`absolute left-[2px] top-[2px] h-6 w-7 rounded-[5px] ${dark ? "bg-white" : "bg-white shadow-sm ring-1 ring-black/10"}`}
        initial={false}
        animate={{ x: lang === "ru" ? 30 : 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 32 }}
      />
      {[
        ["tg", "TJ", "Тоҷикӣ"],
        ["ru", "RU", "Русский"],
      ].map(([code, name, label]) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => choose(code)}
            aria-pressed={active}
            aria-label={label}
            title={label}
            className={`relative z-10 flex h-6 w-7 items-center justify-center rounded-[5px] text-[11px] font-semibold leading-none tracking-wide transition-[color,transform,opacity] duration-300 active:scale-90 ${
              dark ? (active ? "text-background" : "text-white/60 hover:text-white") : active ? "" : "opacity-45 hover:opacity-80"
            }`}
          >
            {dark ? name : <span className="block h-3.5 w-5 rounded-[2px] ring-1 ring-black/15" style={{ background: FLAGS[code] }} />}
          </button>
        );
      })}
    </div>
  );
}

function IconButton({ children, label, ...props }) {
  const Tag = props.to ? Link : "button";
  return (
    <Tag aria-label={label} title={label} className="relative flex h-9 w-9 items-center justify-center rounded-xl text-on-surface-variant transition-colors hover:bg-surface-container-lowest hover:text-on-surface hover:shadow-sm" {...(Tag === "button" ? { type: "button" } : {})} {...props}>
      {children}
    </Tag>
  );
}

export function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <IconButton onClick={toggle} label={dark ? t("Мавзӯи равшан") : t("Мавзӯи торик")}>
      <AnimatePresence mode="wait" initial={false}>
        <m.span key={dark ? "sun" : "moon"} className="block" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
          {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </m.span>
      </AnimatePresence>
    </IconButton>
  );
}


function AppsMenu({ items, counts, user }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const sheet = useRef(null);
  const [spot, setSpot] = useState({ top: 0, right: 0 });
  const { pathname } = useLocation();
  const list = items.filter((i) => i.wide || i.group === "more" || i.group === "home");

  useEffect(() => setOpen(false), [pathname]);
  useScrollLock(open);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !box.current?.contains(e.target) && !sheet.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onResize = () => setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <div ref={box} className="relative hidden lg:block">
      <button type="button" onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setSpot({ top: r.bottom + 14, right: Math.max(16, window.innerWidth - r.right) });
        setOpen((v) => !v);
      }} aria-expanded={open} aria-haspopup="true" className={`flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-label-md transition-colors 2xl:px-3.5 ${open ? "bg-primary-fixed text-primary dark:text-on-primary-fixed" : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"}`}>
        <LayoutGrid className="hidden h-4 w-4 xl:block" aria-hidden />
        {t("Ҳама")}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {createPortal(
        <AnimatePresence>
          {open && (
            <m.div className="fixed inset-0 z-[66] hidden bg-black/45 backdrop-blur-[2px] lg:block" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} onClick={() => setOpen(false)} aria-hidden />
          )}
        </AnimatePresence>,
        document.body,
      )}
      {createPortal(
        <AnimatePresence>
          {open && (
            <m.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              ref={sheet}
              style={{ transformOrigin: "top right", top: spot.top, right: spot.right }}
              className="fixed z-[67] w-[468px] rounded-3xl bg-surface-container-lowest p-3 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)] ring-1 ring-outline-variant"
              role="menu"
            >
              <div className="grid grid-cols-4 gap-1">
                {list.map((i) => (
                  <NavLink key={i.to} to={i.to} role="menuitem" className={({ isActive }) => `group relative ${i.wide ? "flex xl:hidden" : "flex"} min-h-[84px] flex-col items-center justify-start gap-1.5 rounded-xl px-1.5 pb-1.5 pt-3 text-center transition-colors ${isActive ? "bg-surface-container-high" : "hover:bg-surface-container-low"}`}>
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 ${categoryOf(i.to).icon}`}>
                      <i.icon className="h-5 w-5" strokeWidth={2.2} aria-hidden />
                    </span>
                    <span className="line-clamp-2 text-[12px] leading-tight text-on-surface">{i.short || i.label}</span>
                    {i.badge && counts[i.badge] > 0 && <span className="absolute right-2 top-2"><Count n={counts[i.badge]} /></span>}
                  </NavLink>
                ))}
                <button type="button" onClick={() => setOpen(false)} className="group flex min-h-[84px] flex-col items-center justify-start gap-1.5 rounded-xl px-1.5 pb-1.5 pt-3 text-center transition-colors hover:bg-surface-container-low">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-transparent text-on-surface-variant ring-1 ring-inset ring-outline-variant transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-on-surface">
                    <ArrowLeft className="h-5 w-5" strokeWidth={2.2} aria-hidden />
                  </span>
                  <span className="text-[12px] leading-tight text-on-surface-variant group-hover:text-on-surface">{t("Бозгашт")}</span>
                </button>
              </div>
              {canEdit(user) && (
                <a href="/admin/" className="mt-2 flex min-h-[40px] items-center justify-center gap-2 rounded-xl border-t border-outline-variant pt-2 text-label-md text-on-surface-variant hover:text-on-surface">
                  <PenSquare className="h-4 w-4" aria-hidden />
                  {t("Идораи мундариҷа")}
                </a>
              )}
            </m.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}

function MenuSheet({ open, onClose, items, counts, user }) {
  useScrollLock(open);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <m.div className="fixed inset-0 z-[70] touch-none lg:hidden" role="dialog" aria-modal="true" aria-label={t("Ҳамаи бахшҳо")} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/55 backdrop-blur-[3px]" onClick={onClose} />
          <m.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 380, damping: 36 }} className="absolute inset-x-0 bottom-0 max-h-[88vh] touch-pan-y overflow-y-auto overscroll-contain rounded-t-2xl bg-background p-5 ring-1 ring-outline-variant pb-[calc(env(safe-area-inset-bottom)+20px)]">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[18px] font-semibold">{t("Ҳамаи бахшҳо")}</span>
              <button type="button" onClick={onClose} aria-label={t("Пӯшидан")} className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-high">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {items.map((i) => (
                <NavLink key={i.to} to={i.to} end={i.end} onClick={onClose} className={({ isActive }) => `relative flex min-h-[96px] flex-col items-center justify-start gap-2 rounded-2xl px-2 pb-2 pt-3.5 text-center text-label-md ring-1 ${isActive ? "bg-primary-fixed text-on-primary-fixed ring-primary/30" : "bg-surface-container-lowest text-on-surface ring-outline-variant"}`}>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset ${categoryOf(i.to).icon}`}>
                    <i.icon className="h-5 w-5" strokeWidth={2.2} aria-hidden />
                  </span>
                  <span className="leading-tight">{i.label}</span>
                  {i.badge && counts[i.badge] > 0 && <span className="absolute right-3 top-3"><Count n={counts[i.badge]} /></span>}
                </NavLink>
              ))}
            </div>
            <InstallMenuButton onDone={onClose} />
            <div className="mt-4 flex items-center justify-between rounded-xl bg-surface-container-lowest p-3 ring-1 ring-outline-variant">
              <LangSwitch />
              <ThemeToggle />
              {canEdit(user) && (
                <a href="/admin/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-label-md text-on-surface ring-1 ring-outline-variant">
                  <PenSquare className="h-4 w-4" aria-hidden />
                  {t("Идора")}
                </a>
              )}
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export default function Layout() {
  const { user } = useAuth();
  const items = sections(user);
  const [toast, setToast] = useState(null);
  const [sheet, setSheet] = useState(false);
  const closeToast = useCallback(() => setToast(null), []);
  const counts = useCounters(user, setToast);
  const { pathname } = useLocation();
  const online = useOnline();
  const update = useAppUpdate();

  useEffect(() => {
    if (user && online) flushLessons();
  }, [user, online]);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setSheet(false);
  }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const firstName = user?.full_name?.trim().split(/\s+/)[0];
  const tabs = items.filter((i) => i.main);
  const dock = items.filter((i) => i.dock).sort((a, b) => a.dock - b.dock);

  return (
    <div className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        <SeasonFall className="absolute inset-0" density={pathname === "/" ? 0.6 : 0.35} />
      </div>
      <div className="fixed inset-x-0 top-0 z-50 h-[env(safe-area-inset-top)] bg-background" aria-hidden />
      <div className="flag-line fixed inset-x-0 top-[env(safe-area-inset-top)] z-50 h-[3px]" aria-hidden />

      <header className={`fixed inset-x-0 top-[calc(env(safe-area-inset-top)+3px)] z-40 border-b transition-[background-color,box-shadow,border-color] duration-300 ${scrolled ? "border-outline-variant bg-surface-container-lowest/85 shadow-[0_10px_30px_-20px_rgb(20_33_61/0.45)] backdrop-blur-xl" : "border-transparent bg-background"}`}>
        <div className="relative mx-auto flex h-16 max-w-[1200px] items-center gap-3 px-4 md:px-6 lg:max-w-[1440px] lg:gap-4">
          <Logo />
          <nav className="mx-auto hidden min-w-0 shrink-0 items-center gap-0.5 rounded-2xl bg-surface-container-low/80 p-1 ring-1 ring-inset ring-outline-variant/70 lg:flex" aria-label={t("Менюи асосӣ")}>
            {tabs.map((i) => (
              <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `group relative ${i.wide ? "hidden xl:flex" : "flex"} h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-label-md transition-all duration-200 2xl:px-3.5 ${isActive ? "bg-surface-container-lowest text-on-surface shadow-[0_1px_2px_rgb(20_33_61/0.08),0_4px_12px_-6px_rgb(20_33_61/0.25)] ring-1 ring-outline-variant/60 dark:bg-surface-container-high dark:ring-outline-variant" : "text-on-surface-variant hover:text-on-surface"}`}>
                {({ isActive }) => (
                  <>
                    <i.icon className={`hidden h-4 w-4 shrink-0 transition-colors xl:block ${isActive ? categoryOf(i.to).text : categoryOf(i.to).hover}`} strokeWidth={2.2} aria-hidden />
                    {i.short || i.label}
                    {i.badge && <Count n={counts[i.badge]} tone="bg-warning-container text-on-warning-container" />}
                  </>
                )}
              </NavLink>
            ))}
            <AppsMenu items={items} counts={counts} user={user} />
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
            <InstallHeaderButton />
            <div className="hidden items-center gap-0.5 rounded-2xl bg-surface-container-low/80 p-1 ring-1 ring-inset ring-outline-variant/70 sm:flex">
              <div className="px-1">
                <LangSwitch />
              </div>
              <ThemeToggle />
              <TelegramHeaderButton />
              {user && (
                <IconButton to="/notifications" label={t("Огоҳиҳо")}>
                  <Bell className="h-5 w-5" />
                  {counts.unread > 0 && (
                    <m.span key={counts.unread} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-cat-alert px-1 text-[10px] font-semibold text-white ring-2 ring-surface-container-low">
                      {counts.unread}
                    </m.span>
                  )}
                </IconButton>
              )}
            </div>
            <div className="sm:hidden">
              <TelegramHeaderButton />
            </div>
            {user ? (
              <>
                <IconButton to="/notifications" label={t("Огоҳиҳо")} className="relative flex h-9 w-9 items-center justify-center rounded-xl text-on-surface-variant sm:hidden">
                  <Bell className="h-5 w-5" />
                  {counts.unread > 0 && (
                    <m.span key={counts.unread} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-cat-alert px-1 text-[10px] font-semibold text-white ring-2 ring-background">
                      {counts.unread}
                    </m.span>
                  )}
                </IconButton>
                <Link
                  to="/profile"
                  aria-label={t("Профил ва танзимот")}
                  className="group flex items-center gap-2.5 rounded-2xl p-1 transition-colors sm:bg-surface-container-low/80 sm:ring-1 sm:ring-inset sm:ring-outline-variant/70 sm:hover:ring-primary/40 min-[1360px]:pr-3.5"
                >
                  <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[conic-gradient(#cc1a22_0deg_120deg,#ffffff_120deg_240deg,#167a32_240deg_360deg)] p-[3px] shadow-sm transition-transform duration-500 group-hover:rotate-[120deg]" aria-hidden>
                    {user?.avatar ? (
                      <img src={user.avatar} alt="" className="h-full w-full rounded-full border-2 border-background object-cover transition-transform duration-500 group-hover:-rotate-[120deg]" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#172f73] to-[#1d4ed8] border-2 border-background text-[14px] font-semibold text-white transition-transform duration-500 group-hover:-rotate-[120deg] dark:from-[#1e3a8a] dark:to-[#2b59d9]">
                        {firstName ? firstName[0].toUpperCase() : <UserRound className="h-4 w-4" />}
                      </span>
                    )}
                  </span>
                  <span className="hidden min-w-0 flex-col leading-tight min-[1360px]:flex">
                    <span className="max-w-[130px] truncate text-label-md text-on-surface">{firstName || t("Профил")}</span>
                    <span className="text-[11px] text-on-surface-variant">{t("Ҳисоби ман")}</span>
                  </span>
                </Link>
              </>
            ) : (
              <Link to="/login" className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-label-md text-on-ink transition-colors hover:bg-ink/90">
                <LogIn className="h-4 w-4" aria-hidden />
                {t("Ворид шудан")}
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className={`relative z-[1] flex min-h-screen flex-col pt-[calc(env(safe-area-inset-top)+68px)]`}>
        <div className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-16 pt-4 md:px-6 md:pt-6 lg:pb-24">
          {update.ready && (
            <p role="status" className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-primary-fixed px-4 py-3 text-label-md text-on-primary-fixed">
              <RefreshCw className="h-4 w-4 shrink-0" aria-hidden />
              <span className="flex-1">{t("Версияи нави сайт омад.")}</span>
              <button type="button" onClick={update.apply} className="rounded-lg bg-primary px-3 py-1.5 text-label-md text-on-primary hover:bg-primary/90">
                {t("Навсозӣ кардан")}
              </button>
            </p>
          )}
          {!online && (
            <p role="status" className="mb-4 flex items-center gap-2 rounded-xl bg-warning-fixed px-4 py-3 text-label-md text-on-warning-fixed">
              <WifiOff className="h-4 w-4 shrink-0" aria-hidden />
              {t("Интернет нест. Маълумоти охирини захирашуда нишон дода мешавад.")}
            </p>
          )}
          <Suspense fallback={<Skeleton className="h-64" />}>
            <PageTransition pageKey={pathname}>
              <Outlet />
            </PageTransition>
          </Suspense>
        </div>
        <Footer />
      </main>

      <nav className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+10px)] z-50 mx-auto flex max-w-md items-center justify-between gap-1 rounded-[22px] bg-surface-container-lowest/95 p-1 shadow-[0_12px_32px_-12px_rgb(20_33_61/0.3)] ring-1 ring-outline-variant backdrop-blur-xl lg:hidden" aria-label={t("Менюи асосӣ")}>
        {dock.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `relative flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[10.5px] font-semibold transition-colors ${isActive ? "bg-primary-fixed text-primary dark:text-on-primary-fixed" : "text-on-surface-variant hover:text-on-surface"}`}>
            <i.icon className="h-5 w-5" aria-hidden />
            <span className="max-w-full truncate px-1">{i.short || i.label}</span>
            {i.badge && counts[i.badge] > 0 && <span className="absolute right-3 top-2 h-2 w-2 rounded-full bg-warning-container ring-2 ring-surface-container-lowest" />}
          </NavLink>
        ))}
        <button type="button" onClick={() => setSheet(true)} className="flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[10.5px] font-medium text-on-surface-variant hover:text-on-surface">
          <LayoutGrid className="h-5 w-5" aria-hidden />
          {t("Ҳама")}
        </button>
      </nav>
      <MenuSheet open={sheet} onClose={() => setSheet(false)} items={items} counts={counts} user={user} />

      <Assistant />
      <InstallBanner />
      <LiveToast notification={toast} onClose={closeToast} />
    </div>
  );
}
