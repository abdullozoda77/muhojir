import { Link } from "react-router-dom";
import {
  ArrowRight, BarChart3, Banknote, BellRing, BookOpen, Bookmark, Briefcase, Calculator, CalendarClock, Car, FilePlus2, FileType2, GraduationCap, Languages,
  Building2, HardHat, MapPinned, LifeBuoy, MessageCircleQuestion, MessagesSquare, MoonStar, Newspaper, Package, Plane, Plus, ReceiptText, SearchCheck, ShieldAlert, ShieldCheck, Store, Wallet,
} from "lucide-react";
import { CATEGORY } from "../categories.js";
import { useAuth } from "../auth.jsx";
import { useApi, useDocuments } from "../hooks.js";
import { t } from "../i18n.js";
import { PRAYER_CITIES, PRAYER_NAMES, clock, nextPrayer, savedPrayerCity } from "../prayer.js";
import { date, num, todayTitle } from "../format.js";
import { JobRow } from "../components/JobCard.jsx";
import RubleRate from "../components/RubleRate.jsx";
import FeedbackBanner from "../components/Feedback.jsx";
import NavruzBanner from "../components/Navruz.jsx";
import { Emblem } from "../components/Pattern.jsx";
import { STATUS, Skeleton, statusText } from "../components/ui.jsx";
import { CountUp, EASE, Intro, IntroItem, Reveal, Stagger, StaggerItem, m, startShown } from "../components/motion.jsx";

function HeroStage({ children, aside }) {
  return (
    <section className="grid grid-cols-1 items-center gap-10 pt-6 md:pt-14 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:gap-16">
      {children}
      <m.div initial={startShown() ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.35 }}>
        {aside}
      </m.div>
    </section>
  );
}

function Eyebrow({ children }) {
  return (
    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-surface-container-lowest py-1 pl-1.5 pr-3 text-label-md text-on-surface-variant ring-1 ring-outline-variant">
      <Emblem className="h-3 w-[18px]" />
      {children}
    </span>
  );
}

const STAT_COLORS = { docs: "text-cat-docs", work: "text-cat-work", home: "text-cat-home" };

function Stat({ value, label, tone }) {
  return (
    <StaggerItem className="flex flex-row-reverse items-center justify-between gap-3 rounded-3xl bg-surface-container-lowest px-5 py-4 ring-1 ring-outline-variant/70 dark:ring-outline-variant sm:flex-col sm:items-start sm:justify-start sm:gap-1 sm:rounded-3xl sm:p-5">
      <span className={`whitespace-nowrap text-[26px] font-bold leading-none tracking-tight tabular-nums sm:text-[32px] ${STAT_COLORS[tone]}`}>
        {value == null ? "—" : <CountUp value={value} duration={1.6} format={num} />}
      </span>
      <span className="text-body-sm text-on-surface-variant">{label}</span>
    </StaggerItem>
  );
}

const btnInk = "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-ink px-6 text-label-lg text-on-ink transition-colors hover:bg-ink/90";
const btnPlain = "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-surface-container-lowest px-6 text-label-lg text-on-surface ring-1 ring-inset ring-outline-variant transition-colors hover:bg-surface-container-low";
const tile = "group flex h-full flex-col justify-between gap-6 rounded-3xl bg-surface-container-lowest p-5 ring-1 ring-outline-variant/70 dark:ring-outline-variant transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgb(16_36_84/0.35)] hover:ring-outline/50 md:p-6";

const START = [
  { to: "/calculator", icon: Calculator, tone: "docs", title: () => t("Патент"), text: () => t("Нарх, пардохт ва мӯҳлат") },
  { to: "/jobs", icon: Briefcase, tone: "work", title: () => t("Кор"), text: () => t("Вакансияҳо аз «Работа России»") },
  { to: "/housing", icon: Building2, tone: "home", title: () => t("Манзил"), text: () => t("Хона, хобгоҳ ва ҳамхона") },
  { to: "/documents", icon: ShieldCheck, tone: "learn", title: () => t("Ҳуҷҷатҳо"), text: () => t("Ҳама дар як ҷо, мӯҳлатҳо дар ёд") },
];

function StartTiles() {
  return (
    <section className="flex flex-col gap-5">
      <Reveal>
        <SectionTitle title={t("Аз чӣ оғоз мекунем?")} />
      </Reveal>
      <Stagger inView className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {START.map((s) => (
          <StaggerItem key={s.to}>
            <Link to={s.to} className={`group flex h-full min-h-[150px] flex-col justify-between gap-6 rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgb(20_33_61/0.5)] md:min-h-[176px] md:p-6 ${CATEGORY[s.tone].tile}`}>
              <span className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-inset ring-white/25 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                  <s.icon className="h-6 w-6" aria-hidden />
                </span>
                <ArrowRight className="h-5 w-5 opacity-70 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-[19px] font-bold leading-tight tracking-tight md:text-[22px]">{s.title()}</span>
                <span className="text-body-sm text-white/85">{s.text()}</span>
              </span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

const GROUPS = (user) => [
  {
    tone: "docs",
    title: t("Ҳуҷҷат ва қонун"),
    items: [
      { to: "/documents", icon: ShieldCheck, title: t("Ҳуҷҷатҳои ман"), text: t("Мӯҳлатҳо ва ёдраскунӣ ба почта.") },
      { to: "/calculator", icon: Calculator, title: t("Нархи патент"), text: t("Барои ҳамаи 83 минтақаи Русия, соли 2026 — ва маблағ барои 1–12 моҳ.") },
      { to: "/checks", icon: SearchCheck, title: t("Санҷиши ҳуҷҷатҳо"), text: t("Патент, манъи даромадан, қарз.") },
      { to: "/translate", icon: FileType2, title: t("Тарҷумаи ҳуҷҷатҳо"), text: t("Тоҷикӣ, русӣ, англисӣ ва чинӣ — дар чанд сония бо ИИ.") },
      { to: "/guides", icon: BookOpen, title: t("Роҳнамо ва қонунҳо"), text: t("Қадам ба қадам: куҷо равед, чӣ баред.") },
      { to: "/help", icon: LifeBuoy, title: t("Маркази ёрии ҳуқуқӣ"), text: t("Рақамҳои сафорат, хати боварӣ ва ҳуқуқшиносон.") },
      { to: "/scams", icon: ShieldAlert, tone: "alert", title: t("Огоҳӣ аз қаллобон"), text: t("Пеш аз пардохт рақам, Telegram ё кортро санҷед.") },
      user && { to: "/payments", icon: ReceiptText, title: t("Архиви чекҳо"), text: t("Ҳамаи пардохтҳо ва сурати чекҳо дар як ҷо. Чекҳоро танҳо шумо мебинед.") },
      user && { to: "/report", icon: BarChart3, title: t("Ҳисоботи моҳона"), text: t("Хароҷоти патент ва пардохтҳо дар як моҳ.") },
    ],
  },
  {
    tone: "work",
    title: t("Кор ва пул"),
    items: [
      { to: "/jobs", icon: Briefcase, title: t("Ҷойи кор"), text: t("Вакансияҳои воқеӣ аз «Работа России» бо суроға.") },
      { to: "/groups", icon: HardHat, title: t("Кори гурӯҳӣ"), text: t("Устоҳо гурӯҳ месозанд, фармоишгар тамоми гурӯҳро якбора киро мекунад.") },
      user && { to: "/saved-jobs", icon: Bookmark, title: t("Захира ва огоҳиҳо"), text: t("Ҷойҳои кори захирашуда ва огоҳӣ дар бораи кори нав.") },
      { to: "/rate", icon: Banknote, title: t("Қурби рубл"), text: t("Қурби расмии рубл ба сомонӣ ва баръакс.") },
      { to: "/tickets", icon: Plane, title: t("Чиптаҳо"), text: t("Тоҷикистон ⇄ Русия, арзонтарин рӯзҳо.") },
      { to: "/parcels", icon: Package, title: t("Посылка ба Ватан"), text: t("Касе, ки ба Тоҷикистон меравад, посылкаи шуморо мебарад.") },
    ],
  },
  {
    tone: "home",
    title: t("Зиндагӣ дар Русия"),
    items: [
      { to: "/housing", icon: Building2, title: t("Манзил ва ҳамхона"), text: t("Ҷойи хоб, ҳуҷра, хона ва ҳамхона барои иҷораи якҷоя.") },
      { to: "/places", icon: MapPinned, title: t("Ҷойҳо дар харита"), text: t("Марказҳои муҳоҷират, масҷид, сафорат, ошхона.") },
      { to: "/shops", icon: Store, title: t("Мағозаҳои тоҷикӣ"), text: t("Озуқа, гӯшти ҳалол, нон ва ошхонаҳо дар шаҳри шумо — бо нарх ва телефони фурӯшанда.") },
      { to: "/prayer", icon: MoonStar, title: t("Вақти намоз"), text: t("Барои 70 шаҳри Русия, ҳар рӯз.") },
      { to: "/news", icon: Newspaper, title: t("Хабарҳо"), text: t("Қонунҳо ва хабарҳои нав барои муҳоҷирон.") },
    ],
  },
  {
    tone: "learn",
    title: t("Омӯзиш ва ҷомеа"),
    items: [
      { to: "/course", icon: Languages, title: t("Курси забони русӣ"), text: t("Аз алифбо то гуфтугӯи озод: 7 сатҳ, 70 дарс ва сертификат.") },
      { to: "/driving", icon: Car, title: t("Курси ронандагӣ"), text: t("Қоидаҳои ҳаракат (ПДД) барои шаҳодатномаи русӣ: 5 сатҳ, 25 дарс, имтиҳонҳо ва сертификат.") },
      { to: "/exam", icon: GraduationCap, title: t("Машқ барои имтиҳон"), text: t("100 саволи машқӣ бо шарҳ.") },
      { to: "/questions", icon: MessageCircleQuestion, title: t("Саволу ҷавоб"), text: t("Савол диҳед — муҳоҷироне, ки ин роҳро гузаштаанд, ҷавоб медиҳанд. Ҷавоби беҳтарин қайд карда мешавад.") },
      { to: "/feedback", icon: MessagesSquare, title: t("Фикру мулоҳиза"), text: t("Фикр ва пешниҳоди худро ба мо нависед.") },
    ],
  },
];

function GroupCard({ g }) {
  return (
    <StaggerItem className="card flex flex-col p-2">
      <span className="flex items-center gap-2.5 px-4 pb-2 pt-4 text-[17px] font-bold">
        <span className={`h-2.5 w-2.5 rounded-full ${CATEGORY[g.tone].dot}`} aria-hidden />
        {g.title}
      </span>
      {g.items.filter(Boolean).map((i) => (
        <Link key={i.to} to={i.to} className="group flex items-center gap-4 rounded-2xl p-3 transition-colors hover:bg-surface-container-low">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 ${CATEGORY[i.tone || g.tone].icon}`}>
            <i.icon className="h-5 w-5" strokeWidth={2.2} aria-hidden />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className={`text-[16px] font-semibold leading-tight ${i.tone === "alert" ? "text-cat-alert" : ""}`}>{i.title}</span>
            <span className="truncate text-body-sm text-on-surface-variant">{i.text}</span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-outline transition-all group-hover:translate-x-0.5 group-hover:text-on-surface" aria-hidden />
        </Link>
      ))}
    </StaggerItem>
  );
}

function ServicesGrid({ user }) {
  const [docs, work, home, learn] = GROUPS(user);
  return (
    <section className="flex flex-col gap-5">
      <Reveal>
        <SectionTitle title={t("Ҳама хизматҳо")} />
      </Reveal>
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <Stagger inView className="flex flex-col gap-4">
          <GroupCard g={docs} />
          <GroupCard g={learn} />
        </Stagger>
        <Stagger inView className="flex flex-col gap-4">
          <GroupCard g={work} />
          <GroupCard g={home} />
        </Stagger>
      </div>
    </section>
  );
}

function TileIcon({ icon: Icon }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary ring-1 ring-primary/15 transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110 dark:text-on-primary-fixed">
      <Icon className="h-5 w-5" aria-hidden />
    </span>
  );
}

function SectionTitle({ kicker, title, to, linkText }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="flex flex-col gap-1.5">
        {kicker && <span className="text-label-md text-on-surface-variant">{kicker}</span>}
        <h2 className="text-[24px] font-bold leading-tight tracking-tight text-on-surface md:text-[28px]">{title}</h2>
      </div>
      {to && (
        <Link to={to} className="inline-flex min-h-[40px] shrink-0 items-center gap-1 text-label-md text-on-surface-variant transition-colors hover:text-on-surface">
          {linkText}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

function HowItWorks() {
  const steps = [
    [FilePlus2, t("Ҳуҷҷатҳоро илова кунед"), t("Патент, бақайдгирӣ, корти муҳоҷиратӣ — бо санаи тамомшавӣ.")],
    [BellRing, t("Ёдраскунӣ гиред"), t("Пеш аз тамом шудани мӯҳлат ба почта ва дар сайт хабар меояд.")],
    [ShieldCheck, t("Ором кор кунед"), t("Ҷарима ва бекор шудани патент — на барои шумо.")],
  ];
  return (
    <Reveal as="section" className="grid grid-cols-1 gap-10 border-y border-outline-variant py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:py-16">
      <div className="flex flex-col gap-4">
        <span className="text-label-md text-on-surface-variant">{t("Чӣ тавр кор мекунад")}</span>
        <h2 className="text-[26px] font-semibold leading-tight text-on-surface md:text-[32px]">{t("Се қадам то оромӣ")}</h2>
        <Link to="/login" className={`${btnInk} mt-2 w-fit`}>
          {t("Оғоз кардан — бепул")}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <Stagger as="ol" inView className="grid gap-8 md:grid-cols-3 md:gap-6">
        {steps.map(([Icon, title, text], i) => (
          <StaggerItem as="li" key={title} className="group flex flex-col gap-3">
            <span className="flex items-center gap-3">
              <TileIcon icon={Icon} />
              <span className="text-label-md tabular-nums text-outline">0{i + 1}</span>
            </span>
            <span className="text-[17px] font-semibold leading-tight">{title}</span>
            <span className="text-body-sm text-on-surface-variant">{text}</span>
          </StaggerItem>
        ))}
      </Stagger>
    </Reveal>
  );
}

function JobsPanel({ city }) {
  const cityJobs = useApi(city ? `/jobs/jobs/?city=${encodeURIComponent(city)}&page_size=4` : null);
  const anyJobs = useApi(!city || (cityJobs.data && cityJobs.data.count === 0) ? "/jobs/jobs/?page_size=4" : null);
  const jobs = cityJobs.data?.count ? cityJobs.data : anyJobs.data;
  return (
    <Reveal as="section" className="flex min-w-0 flex-col gap-5">
      <SectionTitle kicker={t("Кор")} title={cityJobs.data?.count ? t("Кори нав дар {0}", city) : t("Ҷойҳои кории нав")} to="/jobs" linkText={t("Ҳама")} />
      <div className="card p-2">
        {cityJobs.loading || anyJobs.loading ? (
          <Skeleton className="h-60" />
        ) : jobs?.results?.length ? (
          <Stagger className="flex flex-col divide-y divide-outline-variant">
            {jobs.results.map((job) => (
              <StaggerItem key={job.id}>
                <JobRow job={job} compact />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <p className="px-4 py-8 text-body-md text-on-surface-variant">{t("Ҳоло эълони кор нест. Ба наздикӣ илова мешавад.")}</p>
        )}
      </div>
    </Reveal>
  );
}

function NewsPanel() {
  const news = useApi("/documents/news/?page_size=3");
  return (
    <Reveal as="section" delay={0.1} className="flex min-w-0 flex-col gap-5">
      <SectionTitle kicker={t("Қонун")} title={t("Хабарҳо")} to="/news" linkText={t("Ҳама")} />
      <div className="card px-5">
        {news.loading && <Skeleton className="my-4 h-52" />}
        {news.data?.results && (
          <Stagger inView className="flex flex-col divide-y divide-outline-variant">
            {news.data.results.map((n) => (
              <StaggerItem key={n.id}>
                <Link to={`/news/${n.id}`} className="group flex flex-col gap-1.5 py-4">
                  <span className="text-label-sm font-medium tracking-normal text-on-surface-variant">{date(n.published_at || n.created_at)}</span>
                  <span className="text-[15px] font-medium leading-snug [overflow-wrap:anywhere] transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary">{n.title}</span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </Reveal>
  );
}

const DOT = { expired: "bg-error", expiring: "bg-warning-container", valid: "bg-tertiary-container" };

function DocTile({ doc }) {
  return (
    <Link to="/documents" className={tile}>
      <span className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${DOT[doc.status]}`} />
        <span className={`text-label-md ${STATUS[doc.status].accent}`}>{statusText(doc)}</span>
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-[17px] font-semibold leading-tight">{t(doc.document_type_title)}</span>
        <span className="text-body-sm text-on-surface-variant">{t("то {0}", date(doc.expires_at))}</span>
      </span>
    </Link>
  );
}

function GuestHome() {
  const jobs = useApi("/jobs/jobs/?page_size=1");
  const regions = useApi("/documents/regions/?page_size=1");
  const places = useApi("/places/summary/");
  const placesCount = places.data ? Object.values(places.data.categories).reduce((a, b) => a + b, 0) : null;
  const stats = (
    <div className="flex flex-col gap-3">
      <Link to="/login" className="group flex flex-col gap-4 rounded-3xl bg-warning-fixed p-5 ring-1 ring-warning-container/40 transition-transform duration-300 hover:-translate-y-0.5 md:p-6">
        <span className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-warning-container text-on-warning-container">
            <CalendarClock className="h-6 w-6" aria-hidden />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-[18px] font-bold leading-tight text-on-surface">{t("Мӯҳлати патентро ёд доред?")}</span>
            <span className="text-body-sm text-on-warning-fixed">{t("Санаро илова кунед — пеш аз анҷом хабар медиҳем.")}</span>
          </span>
        </span>
        <span className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-xl bg-ink px-5 text-label-lg text-on-ink">
          {t("Санаро илова кардан")}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </Link>
      <Stagger className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
        <Stat tone="work" value={jobs.data?.count} label={t("ҷойи кори фаъол")} />
        <Stat tone="docs" value={regions.data?.count} label={t("минтақа бо нархи патент")} />
        <Stat tone="home" value={placesCount || null} label={t("ҷойи муфид дар харита")} />
      </Stagger>
    </div>
  );
  return (
    <div className="flex flex-col gap-16 md:gap-24">
      <HeroStage aside={stats}>
        <Intro className="flex flex-col gap-6">
          <IntroItem><Eyebrow>{t("Барои муҳоҷирони тоҷик дар Русия")}</Eyebrow></IntroItem>
          <IntroItem as="h1" className="text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] md:text-[64px]">
            {t("Ҳуҷҷатҳо сари вақт.")}
            <br />
            <span className="text-primary">{t("Кори боэътимод.")}</span>
          </IntroItem>
          <IntroItem as="p" className="max-w-xl text-body-lg text-on-surface-variant md:text-[18px] md:leading-[30px]">
            {t("Мӯҳлати патент ва бақайдгириро фаромӯш накунед, нархи патентро ҳисоб кунед ва ҷойҳои кори воқеиро аз сайти давлатӣ ёбед. Ҳамааш бепул ва бо забони тоҷикӣ.")}
          </IntroItem>
          <IntroItem className="flex flex-col gap-3 sm:flex-row">
            <Link to="/login" className={btnInk}>
              {t("Оғоз кардан — бепул")}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link to="/jobs" className={btnPlain}>
              <Briefcase className="h-4 w-4" aria-hidden />
              {t("Кор ҷустан")}
            </Link>
          </IntroItem>
        </Intro>
      </HeroStage>

      <StartTiles />
      <ServicesGrid />
      <HowItWorks />
      <div className="grid grid-cols-1 items-start gap-10 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <JobsPanel />
        <NewsPanel />
      </div>
    </div>
  );
}

function QuickActions({ next, city }) {
  const { data: rates } = useApi("/rates/");
  const prayerCity = savedPrayerCity(city);
  const place = PRAYER_CITIES[prayerCity];
  const prayer = nextPrayer(place);
  const rate = rates?.latest?.nbt || rates?.latest?.cbr;
  const ru = rate ? (rate.value * 1000).toFixed(2) : null;
  const small = [
    { to: "/checks", icon: SearchCheck, tone: "docs", title: t("Санҷиши патент"), value: null, text: t("Патент, манъи даромадан, қарз.") },
    { to: "/rate", icon: Banknote, tone: "work", title: t("Қурби рубл"), value: ru, text: ru ? t("сомонӣ барои 1 000 ₽") : t("Қурби расмӣ") },
    { to: "/prayer", icon: MoonStar, tone: "learn", title: prayer ? PRAYER_NAMES[prayer.key]() : t("Вақти намоз"), value: prayer ? clock(prayer.time, place[2]) : null, text: prayer ? prayerCity : t("Вақти намоз") },
  ];
  return (
    <div className="flex flex-col gap-3">
      <Link to="/documents?add=1" className="group flex flex-col gap-4 rounded-3xl bg-warning-fixed p-5 ring-1 ring-warning-container/40 transition-transform duration-300 hover:-translate-y-0.5 md:p-6">
        <span className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-warning-container text-on-warning-container">
            <FilePlus2 className="h-6 w-6" aria-hidden />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[18px] font-bold leading-tight text-on-surface">{next ? t(next.document_type_title) : t("Мӯҳлати патентро ёд доред?")}</span>
            <span className="flex min-w-0 items-center gap-1.5 text-body-sm text-on-warning-fixed">
              {next && <span className={`h-2 w-2 shrink-0 rounded-full ${DOT[next.status]}`} aria-hidden />}
              <span className="line-clamp-2 sm:truncate">{next ? `${statusText(next)} · ${t("то {0}", date(next.expires_at))}` : t("Санаро илова кунед — пеш аз анҷом хабар медиҳем.")}</span>
            </span>
          </span>
        </span>
        <span className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-xl bg-ink px-5 text-label-lg text-on-ink">
          <Plus className="h-4 w-4" aria-hidden />
          {t("Ҳуҷҷат илова кардан")}
        </span>
      </Link>
      <Stagger className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
        {small.map((a) => (
          <StaggerItem key={a.to}>
            <Link to={a.to} className="group flex h-full items-center gap-4 rounded-3xl bg-surface-container-lowest p-3.5 ring-1 sm:min-h-[148px] sm:flex-col sm:items-start sm:justify-between sm:gap-3 sm:rounded-3xl sm:p-4 ring-outline-variant/70 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgb(20_33_61/0.4)] dark:ring-outline-variant">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${CATEGORY[a.tone].icon}`}>
                <a.icon className="h-5 w-5" strokeWidth={2.2} aria-hidden />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:w-full sm:flex-none">
                <span className="truncate text-label-md text-on-surface-variant">{a.title}</span>
                {a.value ? (
                  <span className="whitespace-nowrap text-[20px] font-bold leading-tight tracking-tight tabular-nums text-on-surface sm:text-[24px]">{a.value}</span>
                ) : (
                  <span className="text-[16px] font-bold leading-tight text-on-surface">{t("Санҷидан")}</span>
                )}
                <span className="truncate text-[12px] text-on-surface-variant">{a.text}</span>
              </span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
}

function MigrantHome({ user }) {
  const { docs, types, loading } = useDocuments();
  const order = { expired: 0, expiring: 1, valid: 2 };
  const sorted = [...docs].sort((a, b) => order[a.status] - order[b.status] || a.expires_at.localeCompare(b.expires_at));
  const next = sorted[0];
  const firstName = user.full_name?.split(" ")[0];
  const needAttention = docs.filter((d) => d.status !== "valid").length;
  const isPatent = next && /patent/.test(types.find((x) => x.id === next.document_type)?.slug || "");

  const summary = loading
    ? ""
    : needAttention
      ? t("{0} ҳуҷҷат диққати шуморо талаб мекунад.", needAttention)
      : docs.length
        ? t("Ҳамаи ҳуҷҷатҳо тартиб аст. Мо пеш аз мӯҳлат хабар медиҳем.")
        : t("Ҳуҷҷатҳои худро илова кунед — мо мӯҳлатҳоро назорат мекунем.");

  const aside = <QuickActions next={next} city={user.city} />;

  return (
    <div className="flex flex-col gap-14 md:gap-20">
      <HeroStage aside={aside}>
        <Intro className="flex flex-col gap-5">
          <IntroItem><Eyebrow>{todayTitle()}</Eyebrow></IntroItem>
          <IntroItem as="h1" className="text-[36px] font-bold leading-[1.05] tracking-[-0.035em] md:text-[56px]">{firstName ? t("Салом, {0}!", firstName) : t("Салом!")}</IntroItem>
          <IntroItem as="p" className="max-w-lg text-body-lg text-on-surface-variant md:text-[18px]">{summary}</IntroItem>
          {docs.length > 0 && (
            <IntroItem className="flex flex-wrap gap-2">
              {["expired", "expiring", "valid"].map((k) => {
                const n = docs.filter((d) => d.status === k).length;
                if (!n) return null;
                const Icon = STATUS[k].icon;
                return (
                  <span key={k} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-label-md ${STATUS[k].box}`}>
                    <Icon className="h-4 w-4" aria-hidden />
                    {n} · {k === "expired" ? t("Мӯҳлат гузашт") : k === "expiring" ? t("Мӯҳлат наздик") : t("Эътибор дорад")}
                  </span>
                );
              })}
            </IntroItem>
          )}
          <IntroItem className="flex flex-wrap gap-3">
            {isPatent && (
              <Link to={`/documents?pay=${next.id}`} className={btnInk}>
                <Wallet className="h-4 w-4" aria-hidden />
                {t("Пардохтро сабт кардан")}
              </Link>
            )}
            <Link to="/documents" className={isPatent ? btnPlain : btnInk}>
              {docs.length ? t("Ҳамаи ҳуҷҷатҳо") : t("Ҳуҷҷат илова кардан")}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </IntroItem>
        </Intro>
      </HeroStage>

      {docs.length > 0 && (
        <section className="flex flex-col gap-6">
          <Reveal>
            <SectionTitle kicker={t("Ҳуҷҷатҳо")} title={t("Ҳолати ҳуҷҷатҳо")} to="/documents" linkText={t("Ҳама")} />
          </Reveal>
          <Stagger inView className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {sorted.slice(0, 3).map((d) => (
              <StaggerItem key={d.id}>
                <DocTile doc={d} />
              </StaggerItem>
            ))}
            <StaggerItem>
              <Link to="/documents" className="flex h-full min-h-[130px] flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-outline/50 p-5 text-center text-label-md text-on-surface-variant transition-colors hover:border-outline hover:text-on-surface">
                <Plus className="h-5 w-5" aria-hidden />
                {t("Ҳуҷҷат илова кардан")}
              </Link>
            </StaggerItem>
          </Stagger>
        </section>
      )}

      <StartTiles />
      <ServicesGrid user={user} />
      <div className="grid grid-cols-1 items-start gap-10 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <JobsPanel city={user.city} />
        <NewsPanel />
      </div>
      <Reveal>
        <Link to="/exam" className="card group flex flex-col items-start justify-between gap-5 p-6 transition-colors hover:ring-outline/50 md:flex-row md:items-center md:p-8">
          <span className="flex items-center gap-4">
            <TileIcon icon={GraduationCap} />
            <span className="flex flex-col gap-0.5">
              <span className="text-[19px] font-semibold leading-tight">{t("Ба имтиҳон омода шавед")}</span>
              <span className="text-body-sm text-on-surface-variant">{t("Забони русӣ, таърих ва қонун — 100 савол бо шарҳ.")}</span>
            </span>
          </span>
          <span className={btnPlain}>
            <CalendarClock className="h-4 w-4" aria-hidden />
            {t("Машқ кардан")}
          </span>
        </Link>
      </Reveal>
    </div>
  );
}

export default function Home() {
  const { user, loading } = useAuth();
  if (loading) return <Skeleton className="h-96" />;
  return (
    <div className="flex flex-col gap-14 md:gap-20">
      <NavruzBanner />
      {user ? <MigrantHome user={user} /> : <GuestHome />}
      <Reveal>
        <RubleRate />
      </Reveal>
      <Reveal>
        <FeedbackBanner />
      </Reveal>
    </div>
  );
}
