import type { Admin } from "@/lib/permissions";
export type SessionInfo = { admin: Admin; csrf: string; environment: "DEVELOPMENT"; mode: "mock" };
export type Player = {
  id: string;
  name: string;
  level: number;
  gems: number | null;
  energy: number | null;
  updated: string;
};
export type Row = { id: string; [key: string]: string | number | null };
export type Page<T> = { rows: T[]; total: number };
export type Section =
  | "transactions"
  | "liveops"
  | "events"
  | "seasons"
  | "rankings"
  | "support"
  | "admins"
  | "roles"
  | "audit"
  | "health";
export type Options = {
  page?: number;
  search?: string;
  status?: string;
  category?: string;
  source?: string;
  from?: string;
  to?: string;
  player?: string;
};
export type Overview = {
  counts: (number | null)[];
  status: { name: string; count: number }[];
  activity: { id: string; action: string; target: string; date: string }[];
};
export type Reconciliation = {
  player: Player;
  expected: number | null;
  count: number;
  status: string;
  pending: string | null;
};
