"use client";
import { useI18n } from "@/providers/locale-provider";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Gem, Mail, Search, ShieldCheck, UserRound, Zap } from "lucide-react";
import Link from "next/link";
import { QueryState } from "@/components/tables/data-table";
import { Badge, Empty, Field, Notice, PageHeader, StatusBadge } from "@/components/ui/primitives";
import { CopyButton } from "@/components/ui/copy";
import { api } from "@/lib/api/client";
import { can } from "@/lib/permissions";
import { useAdmin } from "@/providers/admin-provider";
import { MailLibrary } from "@/features/mail/library";
import { Records } from "@/features/records/records";
import { mockId } from "@/features/mail/model";
import type { Player } from "@/lib/api/types";

export function Lookup({
  onLookup,
  label = "Find player",
}: {
  onLookup: (id: string) => void;
  label?: string;
}) {
  const { t } = useI18n();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    const id = input.trim();
    if (!mockId.test(id)) {
      setError("Enter the exact Player ID, e.g. SIM-1042.");
      return;
    }
    setError("");
    onLookup(id);
  }
  return (
    <form className="panel padded player-lookup" onSubmit={submit}>
      <Field
        label="Player ID"
        htmlFor="lookup"
        error={error}
        hint={
          <>
            {t("Example mock ID")} <code>SIM-1042</code>
          </>
        }
      >
        <div className="input-action">
          <input
            className="mono"
            id="lookup"
            aria-invalid={!!error}
            aria-describedby="lookup-help"
            maxLength={15}
            placeholder={t("Enter exact Player ID")}
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <button className="button primary">
            <Search size={17} />
            {t(label)}
          </button>
        </div>
      </Field>
    </form>
  );
}

function Identity({ player }: { player: Player }) {
  const { t } = useI18n();
  return (
    <div className="player-identity">
      <code>{player.id}</code>
      <CopyButton value={player.id} />
      <Badge>
        {t("Level")} {player.level}
      </Badge>
      <StatusBadge status={player.gems === null && player.energy === null ? "LOCAL" : "SERVER"} />
    </div>
  );
}
export function Players() {
  const { t } = useI18n();
  const [id, setId] = useState<string | null>(null);
  const player = useQuery({
    queryKey: ["player", id],
    queryFn: ({ signal }) => api.lookup(id!, signal),
    enabled: !!id,
  });
  return (
    <>
      <PageHeader
        title="Players"
        description="Find a player by their exact ID and review available account data."
      />
      <Lookup
        onLookup={(value) => {
          if (id === value) void player.refetch();
          else setId(value);
        }}
      />
      <section className="panel">
        {!id ? (
          <Empty
            title="Look up a player"
            text="Search using an exact Player ID to open the player record."
            icon={UserRound}
          />
        ) : player.data ? (
          <div className="section-card">
            <span className="section-icon">
              <UserRound size={21} />
            </span>
            <h2>{player.data.name}</h2>
            <Identity player={player.data} />
            <div>
              <Link className="button secondary" href={"/players/" + id}>
                {t("Open player details")}
              </Link>
            </div>
          </div>
        ) : (
          <QueryState
            loading={player.isPending}
            error={player.error}
            retry={() => void player.refetch()}
          />
        )}
      </section>
    </>
  );
}
const tabs = [
  { id: "overview", label: "Overview", permission: "players" },
  { id: "economy", label: "Economy", permission: "economy" },
  { id: "mail", label: "Mail History", permission: "mail" },
  { id: "transactions", label: "Transactions", permission: "transactions" },
  { id: "reconciliation", label: "Reconciliation", permission: "reconciliation" },
  { id: "support", label: "Support Tickets", permission: "support" },
] as const;
export function PlayerDetail({ id, tab }: { id: string; tab?: string }) {
  const { t, date } = useI18n();
  const { admin, environment } = useAdmin();
  const selected =
    tabs.find((item) => item.id === tab && can(admin, item.permission))?.id ?? "overview";
  const record = useQuery({
    queryKey: ["player", id],
    queryFn: ({ signal }) => api.lookup(id, signal),
  });
  if (!record.data)
    return (
      <>
        <PageHeader
          title="Player detail"
          description="Account, wallet authority, and related administrative activity."
        />
        <section className="panel">
          <QueryState
            loading={record.isPending}
            error={record.error}
            retry={() => void record.refetch()}
          />
        </section>
      </>
    );
  const player = record.data;
  return (
    <>
      <PageHeader
        title={<>{player.name}</>}
        description="Player account and administrative history."
        actions={
          can(admin, "compose") && (
            <Link
              className="button primary"
              href={"/mail/compose?player=" + encodeURIComponent(id)}
            >
              <Mail size={17} /> {t("Send Mail")}
            </Link>
          )
        }
      />
      <section className="panel section-card">
        <div className="flex items-center gap-3">
          <span className="section-icon">
            <UserRound size={21} />
          </span>
          <Identity player={player} />
          <Badge tone="cyan">{environment}</Badge>
        </div>
        <p>
          {t("Updated")} {date(player.updated)}
        </p>
      </section>
      <nav className="tabs" aria-label={t("Player detail sections")}>
        {tabs
          .filter((item) => can(admin, item.permission))
          .map((item) => (
            <Link
              key={item.id}
              href={"/players/" + id + "?tab=" + item.id}
              aria-current={selected === item.id ? "page" : undefined}
            >
              {t(item.label)}
            </Link>
          ))}
      </nav>
      {(selected === "overview" || selected === "economy") && <PlayerWallet player={player} />}
      {selected === "mail" && <MailLibrary box="all" player={id} embedded />}
      {selected === "transactions" && <Records section="transactions" player={id} embedded />}
      {selected === "support" && <Records section="support" player={id} embedded />}
      {selected === "reconciliation" && <Reconcile preset={id} embedded />}
    </>
  );
}

const resources = [
  { name: "Gems", icon: Gem },
  { name: "Energy", icon: Zap },
  { name: "Coins", icon: ShieldCheck },
  { name: "Inventory", icon: ShieldCheck },
];
function PlayerWallet({ player }: { player: Player }) {
  const { t, number } = useI18n();
  const balances = [player.gems, player.energy, null, null];
  return (
    <div className="cards-grid">
      {resources.map(({ name, icon: Icon }, index) => (
        <section className="panel section-card" key={name}>
          <span className="section-icon">
            <Icon size={19} />
          </span>
          <h2>{t(name)}</h2>
          <StatusBadge
            status={index > 1 ? "UNAVAILABLE" : balances[index] === null ? "LOCAL" : "SERVER"}
          />
          <p>
            {index > 1
              ? t("Not available")
              : balances[index] == null
                ? t("Not available on server")
                : number(balances[index]!)}
          </p>
        </section>
      ))}
    </div>
  );
}
export function Economy() {
  const { t } = useI18n();
  const { admin } = useAdmin();
  return (
    <>
      <PageHeader
        title="Wallet Overview"
        description="Review economy resources, data authority, and supported operations."
        actions={
          can(admin, "reconciliation") && (
            <Link href="/economy/reconciliation" className="button secondary">
              {t("Open reconciliation")}
            </Link>
          )
        }
      />
      <div className="cards-grid">
        {resources.map(({ name, icon: Icon }, index) => (
          <section className="panel section-card" key={name}>
            <span className="section-icon">
              <Icon size={19} />
            </span>
            <h2>{t(name)}</h2>
            <StatusBadge status={index > 1 ? "UNAVAILABLE" : "SERVER / LOCAL"} />
            <p>
              {index > 1
                ? t("No mock resource capability.")
                : t("Player balance lookup when server-authoritative.")}
            </p>
          </section>
        ))}
      </div>
      <Notice>
        {t("Wallet authority can vary by player. Workspace-wide resource totals are unavailable.")}
      </Notice>
    </>
  );
}
export function Reconcile({ preset, embedded = false }: { preset?: string; embedded?: boolean }) {
  const { t, number } = useI18n();
  const [id, setId] = useState(preset);
  const check = useQuery({
    queryKey: ["reconciliation", id],
    queryFn: ({ signal }) => api.reconcile(id!, signal),
    enabled: !!id,
    staleTime: 0,
  });
  const data = check.data;
  return (
    <>
      {!embedded && (
        <>
          <PageHeader
            title="Reconciliation"
            description="Compare a player’s server-authoritative Gem balance with the recorded ledger."
            actions={<Badge>{t("Read-only")}</Badge>}
          />
          <Lookup
            label={t("Run check")}
            onLookup={(value) => {
              if (id === value) void check.refetch();
              else setId(value);
            }}
          />
        </>
      )}
      <section className="panel">
        {!id ? (
          <Empty
            title="Run a reconciliation"
            text="Enter an exact Player ID to check available balances and pending operations."
          />
        ) : data ? (
          <div className="section-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2>
                {data.player.name} {t("· Gems")}
              </h2>
              <StatusBadge status={data.status} />
            </div>
            <dl className="detail-grid">
              {(
                [
                  ["Player ID", data.player.id],
                  ["Authoritative balance", data.player.gems ?? "Not available on server"],
                  ["Expected ledger balance", data.expected ?? "Not available"],
                  ["Recorded transactions", data.count],
                  ["Pending operation", data.pending ?? "None"],
                  ["Related entitlements", "Not available"],
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <dt>{t(label)}</dt>
                  <dd>{typeof value === "number" ? number(value) : t(value)}</dd>
                </div>
              ))}
            </dl>
            <div>
              <button
                className="button secondary small"
                disabled={check.isFetching}
                onClick={() => void check.refetch()}
              >
                {check.isFetching ? t("Checking…") : t("Check again")}
              </button>
            </div>
          </div>
        ) : (
          <QueryState
            loading={check.isPending}
            error={check.error}
            retry={() => void check.refetch()}
          />
        )}
      </section>
    </>
  );
}
