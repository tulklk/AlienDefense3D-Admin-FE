import "server-only";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { profiles, type Admin } from "@/lib/permissions";
import { mailSeed } from "./fixtures";
import { dataMode } from "./security";
import type { MailPreview, MailRecord } from "@/features/mail/model";

type Profile = keyof typeof profiles;
type Challenge = { profile: Profile; until: number; attempts: number };
export type MockSession = {
  admin: Admin;
  csrf: string;
  until: number;
  records: Map<string, MailRecord>;
  previews: Map<string, MailPreview>;
  operations: Map<string, { previewId: string; record: MailRecord }>;
};
type Store = { sessions: Map<string, MockSession>; challenges: Map<string, Challenge> };
const holder = globalThis as typeof globalThis & { alienDemo?: Store };
const store: Store = (holder.alienDemo ??= { sessions: new Map(), challenges: new Map() });
const principal = "alien_mock_session";
const pending = "alien_mock_challenge";
const options = (maxAge: number) => ({
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.APP_ORIGIN?.startsWith("https:") ?? false,
  path: "/",
  maxAge,
});
export async function currentSession() {
  if (dataMode() !== "mock") return null;
  const key = (await cookies()).get(principal)?.value;
  const session = key ? store.sessions.get(key) : undefined;
  if (session && session.until > Date.now()) return session;
  if (key) store.sessions.delete(key);
  return null;
}
export async function currentChallenge() {
  if (dataMode() !== "mock") return null;
  const key = (await cookies()).get(pending)?.value;
  const challenge = key ? store.challenges.get(key) : undefined;
  if (key && challenge && challenge.until > Date.now()) return { key, challenge };
  if (key) store.challenges.delete(key);
  return null;
}
export async function startChallenge(profile: Profile) {
  const now = Date.now();
  for (const [key, value] of store.sessions) if (value.until <= now) store.sessions.delete(key);
  for (const [key, value] of store.challenges) if (value.until <= now) store.challenges.delete(key);
  const jar = await cookies();
  const previous = jar.get(pending)?.value;
  if (previous) store.challenges.delete(previous);
  const key = randomUUID();
  store.challenges.set(key, { profile, until: now + 300000, attempts: 0 });
  jar.set(pending, key, options(300));
}
export async function verifyChallenge(code: string) {
  const current = await currentChallenge();
  if (!current || !store.challenges.has(current.key)) return "expired";
  const { key, challenge } = current;
  if (code !== "123456") {
    challenge.attempts++;
    if (challenge.attempts < 5) return "invalid";
    store.challenges.delete(key);
    return "expired";
  }
  store.challenges.delete(key);
  const jar = await cookies();
  jar.delete(pending);
  const previous = jar.get(principal)?.value;
  if (previous) store.sessions.delete(previous);
  const token = randomUUID();
  store.sessions.set(token, {
    admin: profiles[challenge.profile],
    csrf: randomUUID(),
    until: Date.now() + 3600000,
    records: new Map(mailSeed.map((record) => [record.id, structuredClone(record)])),
    previews: new Map(),
    operations: new Map(),
  });
  jar.set(principal, token, options(3600));
  return "verified";
}
export async function endSession() {
  const jar = await cookies();
  const key = jar.get(principal)?.value;
  if (key) store.sessions.delete(key);
  jar.delete(principal);
}
