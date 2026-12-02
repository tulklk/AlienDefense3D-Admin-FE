"use client";
import { useI18n } from "@/providers/locale-provider";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, Plus, Send } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import {
  DataTable,
  FilterBar,
  FilterSelect,
  QueryState,
  useFilters,
} from "@/components/tables/data-table";
import { Badge, Field, Notice, PageHeader, StatusBadge } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/dialog";
import { CopyButton } from "@/components/ui/copy";
import { api } from "@/lib/api/client";
import { messageFor } from "@/lib/api/http";
import { can } from "@/lib/permissions";
import { useAdmin } from "@/providers/admin-provider";
import { blankMail, categories, rewardText, toUtc, type MailInput, type MailRecord } from "./model";
import { InGamePreview } from "./preview";

export const boxes = {
  all: [
    "Mail Overview",
    "Review Galactic Mail activity, delivery schedules, and publication status.",
  ],
  drafts: ["Drafts", "Resume or remove unfinished transmissions."],
  templates: [
    "Mail Templates",
    "Manage reusable message content and start a new transmission from a template.",
  ],
  scheduled: ["Scheduled Mail", "Inspect upcoming and pending mock delivery schedules in UTC."],
  sent: ["Sent Mail", "Inspect publication records and available delivery information."],
} as const;
export type Box = keyof typeof boxes;

function TemplateEditor({
  initial,
  onSave,
  isPending,
}: {
  initial: MailInput;
  onSave: (mail: MailInput) => void;
  isPending: boolean;
}) {
  const { t } = useI18n();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSave({
      ...initial,
      category: data.get("category") as MailInput["category"],
      subject: String(data.get("subject")),
      sender: String(data.get("sender")),
      body: String(data.get("body")),
    });
  }
  return (
    <form className="stack" onSubmit={submit}>
      <div className="form-grid">
        <Field label="Category" htmlFor="template-category">
          <select id="template-category" name="category" defaultValue={initial.category}>
            {categories.map((item) => (
              <option key={item} value={item}>
                {t(item)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Sender" htmlFor="template-sender">
          <input
            id="template-sender"
            name="sender"
            maxLength={48}
            defaultValue={initial.sender}
            required
          />
        </Field>
      </div>
      <Field label="Subject" htmlFor="template-subject">
        <input
          id="template-subject"
          name="subject"
          maxLength={80}
          defaultValue={initial.subject}
          required
        />
      </Field>
      <Field label="Message" htmlFor="template-body">
        <textarea
          id="template-body"
          name="body"
          maxLength={1000}
          rows={5}
          defaultValue={initial.body}
          required
        />
      </Field>
      <div className="dialog-actions">
        <button className="button primary" disabled={isPending}>
          {isPending ? t("Saving…") : t("Save template")}
        </button>
      </div>
    </form>
  );
}

export function MailLibrary({
  box,
  player,
  embedded = false,
}: {
  box: Box;
  player?: string;
  embedded?: boolean;
}) {
  const { t, date, locale, number } = useI18n();
  const { admin, csrf } = useAdmin();
  const client = useQueryClient();
  const filters = useFilters();
  const options = { ...filters.options, player };
  const [selected, setSelected] = useState<string | null>(null);
  const [mode, setMode] = useState<
    "details" | "preview" | "edit" | "duplicate" | "create" | "delete" | "cancel"
  >("details");
  const [notice, setNotice] = useState("");
  const listing = useQuery({
    queryKey: ["mail", box, options],
    queryFn: ({ signal }) => api.mailList(box, options, signal),
  });
  const summary = useQuery({
    queryKey: ["mail", "summary"],
    queryFn: ({ signal }) => api.mailSummary(signal),
    enabled: box === "all" && !embedded,
  });
  const detail = useQuery({
    queryKey: ["mail-record", box, selected],
    queryFn: ({ signal }) => api.mailGet(box, selected!, signal),
    enabled: !!selected,
  });
  const item = detail.data;
  const action = useMutation({
    mutationFn: async (input?: MailInput) => {
      if (mode === "cancel" && item) return api.cancel(csrf, item.id, item.revision);
      if (mode === "delete" && item) return api.remove(csrf, box, item.id, item.revision);
      if (input)
        return api.save(
          csrf,
          "templates",
          input,
          mode === "edit" ? item?.id : undefined,
          mode === "edit" ? item?.revision : undefined,
        );
      throw Error("Missing mail action data.");
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["mail"] });
      void client.invalidateQueries({ queryKey: ["mail-record"] });
      void client.invalidateQueries({ queryKey: ["overview"] });
      if (mode === "delete" || mode === "cancel") filters.change("page", 0);
      toast.success(
        mode === "cancel"
          ? t("Mock schedule cancelled.")
          : mode === "delete"
            ? t("Mock record deleted.")
            : t("Mock template saved."),
      );
      setSelected(null);
      setMode("details");
    },
    onError: (error) => setNotice(messageFor(error)),
  });
  function change(next: typeof mode, id: string | null = selected) {
    setNotice("");
    setMode(next);
    setSelected(id);
  }
  const columns: ColumnDef<MailRecord>[] = [
    {
      id: "subject",
      header: "Subject",
      cell: ({ row }) => <strong>{row.original.mail.subject || t("Untitled draft")}</strong>,
    },
    {
      id: "id",
      header: "Mail ID",
      cell: ({ row }) => (
        <span className="simple-cell">
          <code>{row.original.id}</code>
          <CopyButton value={row.original.id} />
        </span>
      ),
    },
    {
      id: "category",
      header: "Category",
      cell: ({ row }) => <Badge>{row.original.mail.category}</Badge>,
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
  ];
  if (box !== "templates")
    columns.push(
      { id: "kind", header: "Type", cell: ({ row }) => t(row.original.mail.kind) },
      {
        id: "recipients",
        header: "Recipients",
        cell: ({ row }) =>
          row.original.mail.kind === "Global"
            ? t("Global")
            : row.original.mail.recipients || t("None"),
      },
    );
  if (box === "sent")
    columns.push(
      {
        id: "rewards",
        header: "Rewards",
        cell: ({ row }) => rewardText(row.original.mail, locale),
      },
      {
        id: "expiry",
        header: "Expiry (UTC)",
        cell: ({ row }) =>
          row.original.mail.expiry ? date(toUtc(row.original.mail.expiry)) : t("No expiry"),
      },
      { id: "operator", header: "Operator", cell: ({ row }) => row.original.operator },
    );
  columns.push({
    id: "date",
    header: box === "scheduled" || box === "sent" ? "Delivery (UTC)" : "Updated (UTC)",
    cell: ({ row }) =>
      date(
        row.original.mail.delivery && (box === "scheduled" || box === "sent")
          ? toUtc(row.original.mail.delivery)
          : row.original.updated,
      ),
  });
  columns.push({
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <button
        className="button secondary small"
        aria-label={t("View {id}", { id: row.original.id })}
        onClick={() => change("details", row.original.id)}
      >
        <Eye size={15} /> {t("Details")}
      </button>
    ),
  });
  const isEditor = mode === "create" || mode === "edit" || mode === "duplicate";
  const title =
    mode === "create"
      ? t("Create template")
      : mode === "edit"
        ? t("Edit template")
        : mode === "duplicate"
          ? t("Duplicate template")
          : mode === "delete"
            ? t("Delete record")
            : mode === "cancel"
              ? t("Cancel scheduled mail")
              : item?.mail.subject || t("Mail details");

  return (
    <>
      {!embedded && (
        <PageHeader
          title={boxes[box][0]}
          description={boxes[box][1]}
          actions={
            box === "templates" ? (
              <button className="button primary" onClick={() => change("create", null)}>
                <Plus size={17} /> {t("Create template")}
              </button>
            ) : (
              can(admin, "compose") && (
                <Link href="/mail/compose" className="button primary">
                  <Send size={17} /> {t("Compose Mail")}
                </Link>
              )
            )
          }
        />
      )}
      {box === "all" &&
        !embedded &&
        (summary.data ? (
          <div className="cards-grid">
            {summary.data.map((item) => (
              <section className="panel stat" key={item.status}>
                <h2 className="stat-label">{t(item.status)}</h2>
                <p className="stat-value">{number(item.count)}</p>
              </section>
            ))}
          </div>
        ) : (
          <section className="panel">
            <QueryState
              loading={summary.isPending}
              error={summary.error}
              retry={() => void summary.refetch()}
            />
          </section>
        ))}
      {box === "all" && !embedded && (
        <div className="section-cards">
          <section className="panel section-card">
            <h2>{t("Delivery queues")}</h2>
            <p>{t("Open a queue to see the full set of matching records.")}</p>
            <div className="action-list">
              <Link className="button secondary small" href="/mail/scheduled">
                {t("Scheduled Mail")}
              </Link>
              <Link className="button secondary small" href="/mail/sent">
                {t("Sent Mail")}
              </Link>
            </div>
          </section>
          <section className="panel section-card">
            <h2>{t("Publication status")}</h2>
            <p>
              {t(
                "Published mail has a publication record. Recipient delivery and claim statistics are unavailable.",
              )}
            </p>
          </section>
        </div>
      )}
      <section className="panel">
        <FilterBar filters={filters} label={t("Search mail")}>
          <FilterSelect
            label={t("Category")}
            values={[...categories]}
            value={options.category}
            onChange={(value) => filters.change("category", value)}
          />
          {(box === "all" || box === "sent") && (
            <FilterSelect
              label={t("Status")}
              values={
                box === "all" ? ["Published", "Scheduled", "Cancelled"] : ["Published", "Cancelled"]
              }
              value={options.status}
              onChange={(value) => filters.change("status", value)}
            />
          )}
        </FilterBar>
        <DataTable
          label={boxes[box][0]}
          columns={columns}
          data={listing.data}
          loading={listing.isPending}
          error={listing.error}
          retry={() => void listing.refetch()}
          page={options.page ?? 0}
          onPage={(value) => filters.change("page", value)}
        />
      </section>
      <Modal
        drawer={mode === "details" || mode === "preview"}
        open={!!selected || mode === "create"}
        onOpenChange={(open) => {
          if (!open && !action.isPending) change("details", null);
        }}
        title={title}
        description={
          item ? item.id + " · " + t("Mock record") : t("Galactic Mail · Mock workspace")
        }
      >
        <div className="stack review-content">
          {notice && <Notice tone="error">{notice}</Notice>}
          {isEditor ? (
            <TemplateEditor
              key={mode + selected}
              initial={
                mode === "duplicate" && item
                  ? {
                      ...item.mail,
                      subject: t("{subject} (copy)", { subject: item.mail.subject }).slice(0, 80),
                    }
                  : (item?.mail ?? blankMail)
              }
              onSave={(mail) => action.mutate(mail)}
              isPending={action.isPending}
            />
          ) : item && (mode === "delete" || mode === "cancel") ? (
            <>
              <Notice tone="warning">
                {mode === "cancel"
                  ? t("Cancel the selected mock delivery?")
                  : t("Delete the selected mock record?")}
              </Notice>
              <div className="dialog-actions">
                <button
                  className="button secondary"
                  disabled={action.isPending}
                  onClick={() => change("details")}
                >
                  {t("Back")}
                </button>
                <button
                  className="button danger"
                  disabled={action.isPending}
                  onClick={() => action.mutate(undefined)}
                >
                  {action.isPending
                    ? t("Working…")
                    : mode === "cancel"
                      ? t("Cancel delivery")
                      : t("Delete record")}
                </button>
              </div>
            </>
          ) : item && mode === "preview" ? (
            <>
              <Notice>{t("Visual preview only")}</Notice>
              <div className="preview-stage">
                <InGamePreview mail={item.mail} />
              </div>
              <button className="button secondary" onClick={() => change("details")}>
                {t("Back to details")}
              </button>
            </>
          ) : item ? (
            <>
              <StatusBadge status={item.status} />
              <dl className="detail-grid">
                {[
                  ["Type", t(item.mail.kind)],
                  ["Category", t(item.mail.category)],
                  ["Sender", item.mail.sender],
                  [
                    "Recipients",
                    item.mail.kind === "Global" ? t("Global") : item.mail.recipients || t("None"),
                  ],
                  ["Rewards", rewardText(item.mail, locale)],
                  ["Updated", date(item.updated)],
                  [
                    "Delivery time",
                    item.mail.delivery
                      ? date(toUtc(item.mail.delivery))
                      : t("Immediate upon publication"),
                  ],
                  ["Expiry", item.mail.expiry ? date(toUtc(item.mail.expiry)) : t("No expiry")],
                  ["Internal reason", item.mail.reason || t("None")],
                  ["Support ticket", item.mail.ticket || t("None")],
                  ["Operator", item.operator],
                  ["Request ID", item.operationId ?? t("Not available")],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{t(label)}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <section className="panel section-card">
                <h2>{t("Mail content")}</h2>
                <p className="whitespace-pre-wrap breakable">
                  {item.mail.body || t("No content yet.")}
                </p>
              </section>
              {(box === "all" || box === "sent") && (
                <Notice>
                  {t(
                    "Recipient delivery, read, claim, and ledger references are unavailable for this mock record.",
                  )}
                </Notice>
              )}
              <div className="action-list">
                <button className="button secondary" onClick={() => change("preview")}>
                  <Eye size={16} /> {t("Visual preview")}
                </button>
                {box === "templates" && (
                  <>
                    {can(admin, "compose") && (
                      <Link
                        className="button primary"
                        href={"/mail/compose?template=" + encodeURIComponent(item.id)}
                      >
                        {t("Use template")}
                      </Link>
                    )}
                    <button className="button secondary" onClick={() => change("edit")}>
                      {t("Edit")}
                    </button>
                    <button className="button secondary" onClick={() => change("duplicate")}>
                      {t("Duplicate")}
                    </button>
                  </>
                )}
                {box === "drafts" && can(admin, "compose") && (
                  <Link
                    className="button primary"
                    href={"/mail/compose?draft=" + encodeURIComponent(item.id)}
                  >
                    {t("Continue composing")}
                  </Link>
                )}
                {(box === "drafts" || box === "templates") && (
                  <button className="button danger" onClick={() => change("delete")}>
                    {t("Delete")}
                  </button>
                )}
                {box === "scheduled" && can(admin, "schedule") && (
                  <button className="button danger" onClick={() => change("cancel")}>
                    {t("Cancel schedule")}
                  </button>
                )}
              </div>
            </>
          ) : (
            <QueryState
              loading={detail.isPending}
              error={detail.error}
              retry={() => void detail.refetch()}
            />
          )}
        </div>
      </Modal>
    </>
  );
}
