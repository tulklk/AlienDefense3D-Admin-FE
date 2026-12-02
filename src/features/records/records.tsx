"use client";
import { useI18n } from "@/providers/locale-provider";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Activity, ArrowUpRight, Mail } from "lucide-react";
import Link from "next/link";
import {
  DataTable,
  FilterBar,
  FilterSelect,
  QueryState,
  useFilters,
} from "@/components/tables/data-table";
import { Badge, Notice, PageHeader, StatusBadge } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/dialog";
import { CopyButton } from "@/components/ui/copy";
import { api } from "@/lib/api/client";
import type { Row, Section } from "@/lib/api/types";
import { can } from "@/lib/permissions";
import { useAdmin } from "@/providers/admin-provider";
import { modules } from "./config";

const labels: Record<string, string> = {
  conversation: "Conversation",
  notes: "Internal notes",
  mail: "Related mail",
  transaction: "Related transaction",
  settlement: "Settlement",
  rewards: "Rewards",
  reference: "Reference",
};
const systemFields = new Set([
  "resource",
  "source",
  "status",
  "priority",
  "role",
  "mfa",
  "settlement",
  "rewards",
  "environment",
  "action",
  "read",
  "create",
  "update",
  "publish",
  "cancel",
  "manage",
  "scope",
  "assignee",
]);

export function Records({
  section,
  player,
  embedded = false,
}: {
  section: Section;
  player?: string;
  embedded?: boolean;
}) {
  const { t, date, number } = useI18n();
  const config = modules[section];

  function shown(key: string, value: Row[string] | undefined) {
    if (key === "date" || key === "end") return date(value == null ? null : String(value));
    if (typeof value === "number") return number(value);
    if (value == null) return t("Not available");
    return systemFields.has(key) ||
      (key === "name" && (section === "health" || section === "roles"))
      ? t(value)
      : value;
  }
  const { admin } = useAdmin();
  const filters = useFilters();
  const [selection, setSelection] = useState<string | null>(null);
  const options = { ...filters.options, player };
  const list = useQuery({
    queryKey: ["records", section, options],
    queryFn: ({ signal }) => api.list(section, options, signal),
  });
  const detail = useQuery({
    queryKey: ["record", section, selection],
    queryFn: ({ signal }) => api.detail(section, selection!, signal),
    enabled: !!selection,
  });
  const columns: ColumnDef<Row>[] = config.columns.map(([key, header]) => ({
    id: key,
    header,
    accessorFn: (row) => row[key],
    cell: ({ row }) => {
      const value = row.original[key];
      if (key === "status" || key === "priority")
        return <StatusBadge status={String(value ?? "Unavailable")} />;
      if (key === "id" || key === "player")
        return (
          <span className="simple-cell">
            <code>{shown(key, value)}</code>
            {typeof value === "string" && <CopyButton value={value} />}
          </span>
        );
      return shown(key, value);
    },
  }));
  columns.push({
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <button
        className="button secondary small"
        aria-label={t("View {id}", { id: row.original.id })}
        onClick={() => setSelection(row.original.id)}
      >
        {t("Details")} <ArrowUpRight size={14} />
      </button>
    ),
  });
  if (section === "health")
    return (
      <>
        <PageHeader title={config.title} description={config.description} />
        <Notice tone="warning">
          {t("Live dependencies are unavailable in the mock workspace.")}
        </Notice>
        {list.data ? (
          <div className="cards-grid">
            {list.data.rows.map((row) => (
              <section className="panel section-card" key={row.id}>
                <span className="section-icon">
                  <Activity size={19} />
                </span>
                <h2>{t(String(row.name))}</h2>
                <StatusBadge status={String(row.status)} />
                <p>
                  {t("Last checked ·")} {date(null)}
                </p>
              </section>
            ))}
          </div>
        ) : (
          <QueryState
            loading={list.isPending}
            error={list.error}
            retry={() => void list.refetch()}
          />
        )}
      </>
    );
  return (
    <>
      {!embedded && (
        <PageHeader
          title={config.title}
          description={config.description}
          actions={config.limitation ? <Badge>{t("Read-only")}</Badge> : undefined}
        />
      )}
      {!embedded && config.limitation && <Notice>{config.limitation}</Notice>}
      <section className="panel">
        {!embedded && (
          <FilterBar
            filters={filters}
            label={t("Search {section}", { section: t(config.title).toLowerCase() })}
          >
            {config.statuses && (
              <FilterSelect
                label={t("Status")}
                values={config.statuses}
                value={options.status}
                onChange={(value) => filters.change("status", value)}
              />
            )}
            {config.categories && (
              <FilterSelect
                label={config.categories[0]}
                values={config.categories[1]}
                value={options.category}
                onChange={(value) => filters.change("category", value)}
              />
            )}
            {config.sources && (
              <FilterSelect
                label={config.sources[0]}
                values={config.sources[1]}
                value={options.source}
                onChange={(value) => filters.change("source", value)}
              />
            )}
            {config.dates && (
              <>
                <label className="filter-label">
                  {t("From (UTC)")}
                  <input
                    type="date"
                    value={options.from ?? ""}
                    max={options.to || undefined}
                    onChange={(event) => filters.change("from", event.target.value)}
                  />
                </label>
                <label className="filter-label">
                  {t("To (UTC)")}
                  <input
                    type="date"
                    min={options.from || undefined}
                    value={options.to ?? ""}
                    onChange={(event) => filters.change("to", event.target.value)}
                  />
                </label>
              </>
            )}
          </FilterBar>
        )}
        <DataTable
          label={config.title}
          columns={columns}
          data={list.data}
          page={options.page ?? 0}
          onPage={(value) => filters.change("page", value)}
          loading={list.isPending}
          error={list.error}
          retry={() => void list.refetch()}
        />
      </section>
      <Modal
        drawer
        open={!!selection}
        onOpenChange={(open) => {
          if (!open) setSelection(null);
        }}
        title={detail.data?.name ? String(detail.data.name) : t("Record details")}
        description={t("Mock record") + " · " + (selection ?? "")}
      >
        {detail.data ? (
          <div className="stack">
            <dl className="detail-grid">
              {Object.entries(detail.data).map(([key, value]) => (
                <div key={key}>
                  <dt>
                    {t(config.columns.find(([name]) => name === key)?.[1] ?? labels[key] ?? key)}
                  </dt>
                  <dd>
                    {shown(key, value)}
                    {(key === "id" || key === "player") && typeof value === "string" && (
                      <CopyButton value={value} />
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            {section === "support" && can(admin, "compose") && (
              <Link
                className="button primary"
                href={
                  "/mail/compose?player=" +
                  encodeURIComponent(String(detail.data.player)) +
                  "&ticket=" +
                  encodeURIComponent(detail.data.id)
                }
              >
                <Mail size={17} /> {t("Open compensation mail")}
              </Link>
            )}
          </div>
        ) : (
          <QueryState
            loading={detail.isPending}
            error={detail.error}
            retry={() => void detail.refetch()}
          />
        )}
      </Modal>
    </>
  );
}
