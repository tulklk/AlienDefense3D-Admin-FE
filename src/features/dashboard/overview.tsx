"use client";
import { useI18n } from "@/providers/locale-provider";
import { useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  CalendarClock,
  CircleDot,
  Headset,
  Inbox,
  Search,
  Send,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useAdmin } from "@/providers/admin-provider";
import { api } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { Badge, PageHeader, Skeleton, StatusBadge } from "@/components/ui/primitives";
import { QueryState } from "@/components/tables/data-table";

const MailChart = dynamic(() => import("./charts").then((module) => module.MailChart), {
  ssr: false,
  loading: () => <Skeleton />,
});
const metrics: [string, LucideIcon][] = [
  ["Known players", Users],
  ["Published mail", Send],
  ["Scheduled mail", CalendarClock],
  ["Reward transactions", Wallet],
  ["Pending recovery", CircleDot],
  ["Open support tickets", Headset],
];
export function OverviewPage() {
  const { t, number } = useI18n();
  const { admin } = useAdmin();
  const data = useQuery({ queryKey: ["overview"], queryFn: ({ signal }) => api.overview(signal) });
  return (
    <>
      <PageHeader
        title="Command Overview"
        description="Welcome, Commander. Manage your galaxy from a single command center."
        actions={
          can(admin, "compose") && (
            <Link className="button primary" href="/mail/compose">
              <Send size={17} /> {t("Compose Mail")}
            </Link>
          )
        }
      />
      {!data.data ? (
        <QueryState loading={data.isPending} error={data.error} retry={() => void data.refetch()} />
      ) : (
        <>
          <div className="cards-grid overview-metrics">
            {metrics.map(([label, Icon], index) => (
              <section className="panel stat" key={label}>
                <h2 className="stat-label">
                  {t(label)}
                  <Icon size={19} />
                </h2>
                <p
                  className={"stat-value" + (data.data.counts[index] == null ? " unavailable" : "")}
                >
                  {data.data.counts[index] == null
                    ? t("Not available")
                    : number(data.data.counts[index]!)}
                </p>
              </section>
            ))}
          </div>
          <div className="section-cards">
            <section className="panel section-card">
              <div className="flex items-center justify-between gap-2">
                <h2>{t("Mail activity")}</h2>
                <Badge tone="purple">{t("Mock records")}</Badge>
              </div>
              <MailChart data={data.data.status} />
            </section>
            <section className="panel section-card">
              <h2>{t("Recent mail activity")}</h2>
              <ul>
                {data.data.activity.map((item) => (
                  <li key={item.id}>
                    <span>
                      {item.target}
                      <br />
                      <code>{item.id}</code>
                    </span>
                    <StatusBadge status={item.action} />
                  </li>
                ))}
              </ul>
              <Link className="text-link" href="/mail">
                {t("Open Mail Overview")}
              </Link>
            </section>
          </div>
        </>
      )}
      <section className="panel section-card">
        <h2>{t("Quick actions")}</h2>
        <div className="action-list">
          {can(admin, "players") && (
            <Link className="button secondary" href="/players">
              <Search size={16} /> {t("Find Player")}
            </Link>
          )}
          {can(admin, "transactions") && (
            <Link className="button secondary" href="/transactions">
              <Wallet size={16} /> {t("View Transactions")}
            </Link>
          )}
          {can(admin, "support") && (
            <Link className="button secondary" href="/support">
              <Inbox size={16} /> {t("Open Support Tickets")}
            </Link>
          )}
          {can(admin, "health") && (
            <Link className="button secondary" href="/system-health">
              {t("View System Health")}
            </Link>
          )}
        </div>
      </section>
    </>
  );
}
