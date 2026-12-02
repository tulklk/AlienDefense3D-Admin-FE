import { notFound, redirect } from "next/navigation";
import { Forbidden } from "@/components/ui/primitives";
import { currentSession } from "@/lib/api/mock-session";
import { can, type Capability } from "@/lib/permissions";
import type { Section } from "@/lib/api/types";
import { OverviewPage } from "@/features/dashboard/overview";
import { Economy, Players, PlayerDetail, Reconcile } from "@/features/players/players";
import { Records } from "@/features/records/records";
import { SettingsPage } from "@/features/administration/settings";
import { mockId } from "@/features/mail/model";

const recordRoutes: Record<string, Section> = {
  transactions: "transactions",
  liveops: "liveops",
  events: "events",
  seasons: "seasons",
  rankings: "rankings",
  support: "support",
  "admin-users": "admins",
  roles: "roles",
  "audit-logs": "audit",
  "system-health": "health",
};
const basicRoutes: Record<string, Capability> = {
  overview: "overview",
  players: "players",
  economy: "economy",
  "economy/reconciliation": "reconciliation",
  settings: "settings",
};
type Props = { params: Promise<{ workspace: string[] }>; searchParams: Promise<{ tab?: string }> };
export default async function Workspace({ params, searchParams }: Props) {
  const segments = (await params).workspace;
  const path = segments.join("/");
  const section = Object.hasOwn(recordRoutes, path) ? recordRoutes[path] : undefined;
  const playerId =
    segments.length === 2 && segments[0] === "players" && mockId.test(segments[1])
      ? segments[1]
      : null;
  const permission = playerId
    ? "players"
    : Object.hasOwn(basicRoutes, path)
      ? basicRoutes[path]
      : section;
  if (!permission) notFound();
  const session = await currentSession();
  if (!session) redirect("/login");
  if (!can(session.admin, permission)) return <Forbidden />;
  if (playerId) return <PlayerDetail id={playerId} tab={(await searchParams).tab} />;
  if (path === "overview") return <OverviewPage />;
  if (path === "players") return <Players />;
  if (path === "economy") return <Economy />;
  if (path === "economy/reconciliation") return <Reconcile />;
  if (path === "settings") return <SettingsPage />;
  if (section) return <Records key={section} section={section} />;
  notFound();
}
