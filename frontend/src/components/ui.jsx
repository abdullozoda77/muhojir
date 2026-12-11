import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m } from "motion/react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, Loader2, X, XCircle } from "lucide-react";
import { t } from "../i18n.js";
import { daysText } from "../format.js";
import { useScrollLock } from "../hooks.js";
import { Emblem } from "./Pattern.jsx";
import { Intro, IntroItem } from "./motion.jsx";
import { errorText } from "../api.js";
import { categoryOf } from "../categories.js";

const BUTTON = {
  primary: "bg-ink text-on-ink hover:bg-ink/90",
  soft: "bg-primary-fixed text-on-primary-fixed hover:bg-primary-fixed/70",
  plain: "bg-surface-container-lowest text-on-surface ring-1 ring-inset ring-outline-variant hover:bg-surface-container-low",
  danger: "bg-error text-on-error hover:opacity-90",
  accent: "bg-primary text-on-primary hover:bg-primary/90",
  light: "bg-surface-container-lowest text-on-surface ring-1 ring-inset ring-outline-variant hover:bg-surface-container-low",
  ghost: "text-on-surface-variant hover:bg-surface-container-low",
  telegram: "bg-[#229ED9] text-white shadow-sm shadow-[#229ED9]/30 hover:bg-[#1c8cc2]",
};

export function Button({ variant = "primary", icon: Icon, loading, className = "", children, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-5 py-2 text-label-lg transition-colors active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : Icon && <Icon className="h-5 w-5 shrink-0" aria-hidden />}
      {children}
    </button>
  );
}

export const STATUS = {
  expired: { box: "bg-error-container text-on-error-container", bar: "bg-error", icon: XCircle, accent: "text-error" },
  expiring: { box: "bg-warning-fixed text-on-warning-fixed", bar: "bg-warning-container", icon: Clock, accent: "text-warning" },
  valid: { box: "bg-tertiary-fixed text-on-tertiary-fixed", bar: "bg-tertiary-container", icon: CheckCircle2, accent: "text-tertiary" },
};

export function statusText(doc) {
  if (doc.status === "expired") return t("Мӯҳлат гузашт");
  if (doc.status === "expiring") return daysText(doc.days_left);
  return t("Эътибор дорад ({0} рӯз)", doc.days_left);
}

export function StatusBadge({ doc, className = "" }) {
  const s = STATUS[doc.status] || STATUS.valid;
  const Icon = s.icon;
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-label-md ${s.box} ${className}`}>
      <Icon className="h-4 w-4" aria-hidden />
      {statusText(doc)}
    </span>
  );
}

export function Chip({ icon: Icon, children, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-3 py-1 text-label-md text-on-surface-variant ${className}`}>
      {Icon && <Icon className="h-4 w-4 text-primary" aria-hidden />}
      {children}
    </span>
  );
}

export function ErrorBox({ error, className = "" }) {
  if (!error) return null;
  return (
    <div role="alert" className={`flex items-start gap-2 rounded-xl bg-error-container p-3 text-body-sm text-on-error-container ${className}`}>
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-error" aria-hidden />
      <span>{error.message || String(error)}</span>
    </div>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-3xl bg-surface-container ${className}`} />;
}

export function EmptyState({ icon: Icon, title, text, children }) {
  const { pathname } = useLocation();
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
      {Icon && (
        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ring-1 ring-inset ${categoryOf(pathname).icon}`}>
          <Icon className="h-6 w-6" aria-hidden />
        </div>
      )}
      <h3 className="text-headline-sm">{title}</h3>
      {text && <p className="max-w-md text-body-md text-on-surface-variant">{text}</p>}
      {children}
    </div>
  );
}

export function Field({ label, required, error, children, hint }) {
  return (
    <label className="block">
      <span className="label">
        {label} {required && <span className="text-error">*</span>}
      </span>
      {children}
      {hint && !error && <span className="mt-1 block text-body-sm text-on-surface-variant">{hint}</span>}
      {error && <span className="mt-1 block text-body-sm text-error">{errorText(error)}</span>}
    </label>
  );
}

export function Drawer({ open, onClose, title, subtitle, icon: Icon, footer, children }) {
  useScrollLock(open);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <m.div key="drawer" className="fixed inset-0 z-[70] flex justify-end" role="dialog" aria-modal="true" aria-label={title} exit={{ opacity: 1 }}>
          <m.div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
          <m.div className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto overscroll-contain bg-background pb-[env(safe-area-inset-bottom)] shadow-2xl ring-1 ring-outline-variant md:my-3 md:pb-0 md:mr-3 md:h-[calc(100%-24px)] md:rounded-3xl" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 380, damping: 38 }}>
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-outline-variant bg-background/90 px-4 pb-4 pt-[calc(env(safe-area-inset-top)+1rem)] backdrop-blur md:px-6 md:pt-5">
              <div className="flex min-w-0 items-center gap-3">
                {Icon && (
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-fixed text-primary ring-1 ring-primary/15">
                    <Icon className="h-5 w-5" aria-hidden />
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="truncate text-[18px] font-semibold leading-tight">{title}</h2>
                  {subtitle && <p className="truncate text-body-sm text-on-surface-variant">{subtitle}</p>}
                </div>
              </div>
              <button type="button" onClick={onClose} aria-label={t("Пӯшидан")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-container-high text-on-surface ring-1 ring-inset ring-outline-variant transition-colors hover:bg-surface-container-highest active:scale-95">
                <X className="h-5 w-5" strokeWidth={2.5} />
              </button>
            </div>
            <div className="flex-1 p-4 md:p-6">{children}</div>
            {footer && <div className="sticky bottom-0 z-10 border-t border-outline-variant bg-background/95 p-4 backdrop-blur md:px-6">{footer}</div>}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function PageHeader({ eyebrow, title, text, children, icon: Icon, back = "/", backText }) {
  const { pathname } = useLocation();
  const cat = categoryOf(pathname);
  return (
    <section className="mb-2 pt-1 md:pt-3">
      {back && <div className="mb-2"><BackLink to={back}>{backText}</BackLink></div>}
      <div className={`relative overflow-hidden rounded-3xl p-5 ring-1 ring-inset md:p-8 ${cat.soft}`}>
        <span aria-hidden className={`pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full blur-3xl ${cat.glow}`} />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <Intro className="flex max-w-3xl flex-col gap-3">
            {eyebrow && (
              <IntroItem as="span" className="inline-flex w-fit items-center gap-2 rounded-full bg-surface-container-lowest/80 py-1 pl-1.5 pr-3 text-label-md text-on-surface-variant ring-1 ring-outline-variant/60">
                <Emblem className="h-3 w-[18px]" />
                {eyebrow}
              </IntroItem>
            )}
            <IntroItem as="h1" className="flex items-center gap-3.5 font-display text-[28px] font-bold leading-[1.1] tracking-tight text-on-surface md:gap-4 md:text-[40px]">
              {Icon && (
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm md:h-14 md:w-14 ${cat.solid}`}>
                  <Icon className="h-5 w-5 md:h-7 md:w-7" strokeWidth={2.2} aria-hidden />
                </span>
              )}
              {title}
            </IntroItem>
            {text && <IntroItem as="p" className="max-w-2xl text-body-lg text-on-surface-variant">{text}</IntroItem>}
          </Intro>
          {children && (
            <Intro className="flex shrink-0 flex-wrap gap-2">
              <IntroItem className="flex flex-wrap gap-2">{children}</IntroItem>
            </Intro>
          )}
        </div>
      </div>
    </section>
  );
}

export function BrandBadge() {
  return (
    <>
      <img src="/logo.png" alt="" className="pointer-events-none absolute -bottom-6 -right-6 h-32 w-32 opacity-[0.12] sm:hidden" aria-hidden />
      <span className="relative hidden shrink-0 flex-col items-center gap-1.5 sm:flex" aria-hidden>
        <span className="absolute inset-0 -z-10 rounded-full bg-white/15 blur-2xl" />
        <img src="/logo.png" alt="" className="h-16 w-16 drop-shadow-[0_8px_20px_rgba(0,0,0,0.35)] lg:h-20 lg:w-20" />
        <span className="text-[13px] font-semibold tracking-tight text-white/90">Muhojir</span>
      </span>
    </>
  );
}

export function useGoBack(fallback = "/") {
  const navigate = useNavigate();
  const location = useLocation();
  return (event) => {
    if (event?.metaKey || event?.ctrlKey || event?.shiftKey || event?.button > 0) return;
    event?.preventDefault();
    if (location.key !== "default" && window.history.state?.idx > 0) navigate(-1);
    else navigate(fallback);
  };
}

export function BackLink({ to = "/", children }) {
  const goBack = useGoBack(to);
  return (
    <Link to={to} onClick={goBack} className="group inline-flex min-h-[40px] items-center gap-1.5 self-start text-label-md text-on-surface-variant transition-colors hover:text-on-surface">
      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" aria-hidden />
      {children ?? t("Бозгашт")}
    </Link>
  );
}

export function Switch({ checked, onChange, icon: Icon, title, text }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex w-full items-center gap-3 rounded-2xl p-3.5 text-left ring-1 ring-inset transition-colors ${checked ? "bg-primary-fixed/60 ring-primary/40" : "bg-surface-container-lowest ring-outline-variant hover:bg-surface-container-low"}`}
    >
      {Icon && (
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${checked ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant"}`}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-body-md font-medium text-on-surface">{title}</span>
        {text && <span className="text-body-sm text-on-surface-variant">{text}</span>}
      </span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-primary" : "bg-outline-variant"}`} aria-hidden>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-6" : "translate-x-1"}`} />
      </span>
    </button>
  );
}
