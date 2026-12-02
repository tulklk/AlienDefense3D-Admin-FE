"use client";
import { useI18n } from "@/providers/locale-provider";
import { AlertCircle, Archive, Info, Shield, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: ReactNode;
  description: string;
  actions?: ReactNode;
  eyebrow?: string;
}) {
  const { t } = useI18n();
  return (
    <header className="page-heading">
      <div>
        {eyebrow && <p className="eyebrow">{t(eyebrow)}</p>}
        <h1>{typeof title === "string" ? t(title) : title}</h1>
        <p>{t(description)}</p>
      </div>
      {actions && <div className="heading-actions">{actions}</div>}
    </header>
  );
}
export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "cyan" | "purple" | "green" | "warning" | "danger";
}) {
  const { t } = useI18n();
  return (
    <span className={"badge badge-" + tone}>
      {typeof children === "string" ? t(children) : children}
    </span>
  );
}
export function StatusBadge({ status }: { status: string }) {
  const tone = /^(Published|Recorded|Consistent|Active|SERVER)$/.test(status)
    ? "green"
    : /^(Scheduled|Upcoming|Provisional)$/.test(status)
      ? "cyan"
      : /^(Pending|In review|Under review|LOCAL|High)$/.test(status)
        ? "warning"
        : /^(Cancelled|Mismatch)$/.test(status)
          ? "danger"
          : "neutral";
  return <Badge tone={tone}>{status}</Badge>;
}
export function Notice({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "error" | "warning";
}) {
  const { t } = useI18n();
  const Icon = tone === "info" ? Info : AlertCircle;
  return (
    <div className={"notice notice-" + tone} role={tone === "error" ? "alert" : "status"}>
      <Icon size={17} />
      <div>{typeof children === "string" ? t(children) : children}</div>
    </div>
  );
}
export function Empty({
  title = "No matching records",
  text = "Adjust your filters and try again.",
  icon: Icon = Archive,
}: {
  title?: string;
  text?: string;
  icon?: LucideIcon;
}) {
  const { t } = useI18n();
  return (
    <div className="empty-state">
      <span className="section-icon">
        <Icon size={20} />
      </span>
      <h2>{t(title)}</h2>
      <p>{t(text)}</p>
    </div>
  );
}
export function Forbidden() {
  return (
    <>
      <PageHeader
        title="Access restricted"
        description="This module requires a permission your session does not have."
      />
      <section className="panel">
        <Empty
          title="Permission required"
          text="Ask your workspace owner about access to this module."
          icon={Shield}
        />
      </section>
    </>
  );
}
export function Skeleton() {
  const { t } = useI18n();
  return (
    <div className="skeletons" role="status" aria-label={t("Loading records")}>
      {[0, 1, 2].map((index) => (
        <div className="skeleton" key={index} />
      ))}
    </div>
  );
}
export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="field">
      <label htmlFor={htmlFor}>{t(label)}</label>
      {children}
      {error ? (
        <span className="field-error" id={htmlFor + "-help"} role="alert">
          {t(error)}
        </span>
      ) : (
        hint && (
          <span className="field-hint" id={htmlFor + "-help"}>
            {typeof hint === "string" ? t(hint) : hint}
          </span>
        )
      )}
    </div>
  );
}
export { formatUtc } from "@/lib/i18n";
