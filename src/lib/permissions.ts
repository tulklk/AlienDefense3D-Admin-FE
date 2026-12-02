export const sections = [
  "overview",
  "players",
  "mail",
  "compose",
  "publish",
  "drafts",
  "templates",
  "schedule",
  "economy",
  "transactions",
  "reconciliation",
  "liveops",
  "events",
  "seasons",
  "rankings",
  "support",
  "admins",
  "roles",
  "audit",
  "health",
  "settings",
] as const;
export type Capability = (typeof sections)[number];
export type Admin = {
  name: string;
  initials: string;
  role: string;
  permissions: readonly Capability[];
};
export function can(user: Admin, capability: Capability) {
  return user.permissions.includes(capability);
}
export const profiles: Record<"owner" | "analyst", Admin> = {
  owner: { name: "Alex Morgan", initials: "AM", role: "Owner", permissions: sections },
  analyst: {
    name: "Jordan Lee",
    initials: "JL",
    role: "Analyst",
    permissions: [
      "overview",
      "players",
      "mail",
      "economy",
      "transactions",
      "liveops",
      "events",
      "seasons",
      "rankings",
      "health",
      "settings",
    ],
  },
};
