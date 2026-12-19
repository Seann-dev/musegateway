import type { ReactNode } from "react";
import { AlertCircle, LoaderCircle, Radio, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import { AnimatedBadge, type AnimatedBadgeStatus } from "@/components/motion/animated-badge";
import { Button } from "@/components/motion/button/base";
import type { ToastInput } from "@/components/motion/animated-toast-stack";
import type { StreamState } from "@/hooks/use-live-activity";
import { m2t } from "@/lib/language";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./language-switcher";

export type Notify = (toast: ToastInput) => void;

export function Mark({ className }: { className?: string }) {
  return <img className={cn("brand-mark", className)} src="/muse2gate-logo.png" width="36" height="36" alt={m2t("logoAlt")} />;
}

/** Text logo: muse + olive 2 + gate. */
export function Wordmark({ subtitle }: { subtitle?: string }) {
  return (
    <span className="wordmark-text">
      muse<span className="wordmark-two">2</span>gate
      {subtitle && <span className="wordmark-subtitle">{subtitle}</span>}
    </span>
  );
}

export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="page-heading">
    <h1>{title}</h1>
    {children && <div className="page-actions">{children}</div>}
  </header>;
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: AnimatedBadgeStatus }) {
  return <AnimatedBadge size="sm" status={tone} data-status={tone} className="status-badge">{children}</AnimatedBadge>;
}

export function StreamIndicator({ state }: { state: StreamState }) {
  return (
    <span className="stream-indicator" data-live={state === "live"} aria-live="polite">
      <span className="stream-dot"><span /></span>
      {state === "live" ? m2t("realTimeConnection") : state === "connecting" ? m2t("connecting") : m2t("reconnecting")}
    </span>
  );
}

export function Trouble({ children, retry }: { children: ReactNode; retry?: () => void }) {
  return (
    <div className="trouble" role="alert">
      <AlertCircle size={17} aria-hidden="true" />
      <span>{children}</span>
      {retry && <Button size="sm" variant="ghost" onClick={retry}><RefreshCw size={14} />{m2t("retry")}</Button>}
    </div>
  );
}

export function Busy({ children }: { children: ReactNode }) {
  return (
    <div className="busy-state" role="status">
      <LoaderCircle className="motion-safe:animate-spin" size={18} aria-hidden="true" />
      {children}
    </div>
  );
}

export function EmptyState({
  icon, title, children,
}: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">{icon ?? <Radio size={22} />}</span>
      <h2>{title}</h2>
      {children && <div className="empty-detail">{children}</div>}
    </div>
  );
}

/** Split sign-in / gate screen: brand panel beside the form panel. */
export function GateCard({ children }: { children: ReactNode }) {
  return (
    <div className="gate-layout">
      <motion.section className="gate-card" initial={{ opacity: 0, transform: "translateY(4px)" }}
        animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ duration: 0.18 }}
        aria-labelledby="gate-title">
        <div className="gate-brand">
          <div className="gate-brand-top">
            <Mark className="gate-mark" />
            <LanguageSwitcher />
          </div>
          <h1 id="gate-title"><Wordmark /></h1>
          <p className="gate-tagline">{m2t("brandTagline")}</p>
          <ul className="gate-features">
            <li>{m2t("gateFeatureOps")}</li>
            <li>{m2t("gateFeatureConn")}</li>
            <li>{m2t("gateFeatureLang")}</li>
          </ul>
        </div>
        <div className="gate-panel">{children}</div>
      </motion.section>
    </div>
  );
}
