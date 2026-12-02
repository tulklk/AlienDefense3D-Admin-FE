import type { Section } from "@/lib/api/types";

type Module = {
  title: string;
  description: string;
  columns: [string, string][];
  statuses?: string[];
  categories?: [string, string[]];
  sources?: [string, string[]];
  dates?: boolean;
  limitation?: string;
};
export const modules: Record<Section, Module> = {
  transactions: {
    title: "Reward Transactions",
    description: "Inspect recorded reward activity and pending ledger operations.",
    columns: [
      ["id", "Transaction ID"],
      ["player", "Player ID"],
      ["resource", "Resource"],
      ["amount", "Amount"],
      ["source", "Source"],
      ["before", "Balance before"],
      ["after", "Balance after"],
      ["status", "Status"],
      ["date", "Created (UTC)"],
    ],
    statuses: ["Recorded", "Pending"],
    categories: ["Resource", ["Gems", "Energy"]],
    sources: ["Source", ["Galactic Mail", "Gameplay"]],
    dates: true,
  },
  liveops: {
    title: "Live Operations",
    description: "Review operation periods, schedules, and settlement states.",
    columns: [
      ["name", "Operation"],
      ["status", "Status"],
      ["date", "Start (UTC)"],
      ["end", "End (UTC)"],
      ["settlement", "Settlement"],
    ],
    statuses: ["Active", "Upcoming", "Ended"],
    limitation: "Read-only. Changes to schedules and rewards require backend capabilities.",
  },
  events: {
    title: "Events",
    description: "Browse event windows and inspect available reward information.",
    columns: [
      ["name", "Event"],
      ["status", "Status"],
      ["date", "Start (UTC)"],
      ["end", "End (UTC)"],
      ["rewards", "Rewards"],
    ],
    statuses: ["Active", "Upcoming", "Ended"],
  },
  seasons: {
    title: "Seasons",
    description: "Inspect season windows, settlement, and available reward information.",
    columns: [
      ["id", "Season ID"],
      ["name", "Season"],
      ["status", "Status"],
      ["date", "Start (UTC)"],
      ["end", "End (UTC)"],
      ["settlement", "Settlement"],
    ],
    statuses: ["Active", "Upcoming", "Ended"],
  },
  rankings: {
    title: "Rankings",
    description: "Inspect leaderboard snapshots by season.",
    columns: [
      ["rank", "Rank"],
      ["name", "Player"],
      ["player", "Player ID"],
      ["score", "Score"],
      ["source", "Season"],
      ["status", "Status"],
    ],
    sources: ["Season", ["S-08", "S-09"]],
  },
  support: {
    title: "Customer Support",
    description: "Review player tickets and prepare compensation through Galactic Mail.",
    columns: [
      ["id", "Ticket ID"],
      ["name", "Subject"],
      ["priority", "Priority"],
      ["status", "Status"],
      ["assignee", "Assigned admin"],
      ["player", "Player ID"],
      ["date", "Updated (UTC)"],
    ],
    statuses: ["Open", "In review", "Closed"],
    categories: ["Priority", ["High", "Normal"]],
    limitation: "Ticket assignment and conversation updates are unavailable in this workspace.",
  },
  admins: {
    title: "Admin Users",
    description: "Review account access, roles, and MFA enrollment.",
    columns: [
      ["name", "Administrator"],
      ["contact", "Email"],
      ["role", "Role"],
      ["mfa", "MFA"],
      ["status", "Status"],
    ],
    statuses: ["Active", "Disabled"],
    limitation:
      "Account creation, changes, and session revocation require verified backend operations.",
  },
  roles: {
    title: "Roles & Permissions",
    description: "Review which operations are available to each mock role.",
    columns: [
      ["name", "Role"],
      ["scope", "Modules"],
      ["read", "Read"],
      ["create", "Create"],
      ["update", "Update"],
      ["publish", "Publish"],
      ["cancel", "Cancel"],
      ["manage", "Manage"],
    ],
    limitation: "Read-only permission matrix.",
  },
  audit: {
    title: "Audit Logs",
    description: "Trace administrative activity by actor, action, and request ID.",
    columns: [
      ["date", "Timestamp (UTC)"],
      ["actor", "Actor"],
      ["role", "Role"],
      ["action", "Action"],
      ["target", "Target"],
      ["environment", "Environment"],
      ["status", "Result"],
      ["id", "Request ID"],
    ],
    statuses: ["Simulated"],
    categories: ["Action", ["Publish mail", "Validate recipient"]],
    sources: ["Actor", ["Alex Morgan", "Jordan Lee"]],
    dates: true,
  },
  health: {
    title: "System Health",
    description: "Review integration dependencies and their verification status.",
    columns: [
      ["name", "Dependency"],
      ["status", "Status"],
      ["date", "Last checked"],
    ],
  },
};
