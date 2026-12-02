import {
  LayoutDashboard,
  Users,
  Inbox,
  SquarePen,
  PanelsTopLeft,
  FileText,
  CalendarClock,
  Send,
  Wallet,
  ArrowLeftRight,
  ListChecks,
  RadioTower,
  CalendarDays,
  Orbit,
  Trophy,
  Headset,
  UserCog,
  ShieldCheck,
  ScrollText,
  Activity,
  Settings,
} from "lucide-react";
import type { Capability } from "@/lib/permissions";

export const navigation = [
  {
    label: "Workspace",
    items: [
      { href: "/overview", label: "Overview", icon: LayoutDashboard, permission: "overview" },
      { href: "/players", label: "Players", icon: Users, permission: "players" },
    ],
  },
  {
    label: "Galactic Mail",
    items: [
      { href: "/mail", label: "Mail Overview", icon: Inbox, permission: "mail" },
      { href: "/mail/compose", label: "Compose Mail", icon: SquarePen, permission: "compose" },
      {
        href: "/mail/templates",
        label: "Mail Templates",
        icon: PanelsTopLeft,
        permission: "templates",
      },
      { href: "/mail/drafts", label: "Drafts", icon: FileText, permission: "drafts" },
      { href: "/mail/scheduled", label: "Scheduled Mail", icon: CalendarClock, permission: "mail" },
      { href: "/mail/sent", label: "Sent Mail", icon: Send, permission: "mail" },
    ],
  },
  {
    label: "Economy",
    items: [
      { href: "/economy", label: "Wallet Overview", icon: Wallet, permission: "economy" },
      {
        href: "/transactions",
        label: "Reward Transactions",
        icon: ArrowLeftRight,
        permission: "transactions",
      },
      {
        href: "/economy/reconciliation",
        label: "Reconciliation",
        icon: ListChecks,
        permission: "reconciliation",
      },
    ],
  },
  {
    label: "Live Operations",
    items: [
      { href: "/liveops", label: "LiveOps", icon: RadioTower, permission: "liveops" },
      { href: "/events", label: "Events", icon: CalendarDays, permission: "events" },
      { href: "/seasons", label: "Seasons", icon: Orbit, permission: "seasons" },
      { href: "/rankings", label: "Rankings", icon: Trophy, permission: "rankings" },
    ],
  },
  {
    label: "Customer Service",
    items: [{ href: "/support", label: "Customer Support", icon: Headset, permission: "support" }],
  },
  {
    label: "Administration",
    items: [
      { href: "/admin-users", label: "Admin Users", icon: UserCog, permission: "admins" },
      { href: "/roles", label: "Roles & Permissions", icon: ShieldCheck, permission: "roles" },
      { href: "/audit-logs", label: "Audit Logs", icon: ScrollText, permission: "audit" },
      { href: "/system-health", label: "System Health", icon: Activity, permission: "health" },
      { href: "/settings", label: "Settings", icon: Settings, permission: "settings" },
    ],
  },
] satisfies {
  label: string;
  items: { href: string; label: string; icon: typeof Inbox; permission: Capability }[];
}[];
