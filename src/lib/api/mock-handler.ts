import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { can, type Capability } from "@/lib/permissions";
import {
  blankMail,
  catalog,
  mailSchema,
  storedMail,
  recipientList,
  toUtc,
  type MailRecord,
} from "@/features/mail/model";
import { fixtures, players } from "./fixtures";
import type { Section } from "./types";
import { ApiError } from "./http";
import { assertOrigin, readJson } from "./security";
import {
  currentSession,
  endSession,
  startChallenge,
  verifyChallenge,
  type MockSession,
} from "./mock-session";

const missing = () => new ApiError(404, "NOT_FOUND", "No matching record was found.");
const version = z.object({ revision: z.number().int().positive() });
function permit(session: MockSession, permission: Capability) {
  if (!can(session.admin, permission))
    throw new ApiError(
      403,
      "PERMISSION",
      "Your account does not have permission for this operation.",
    );
}
function parse<T>(schema: z.ZodType<T>, value: unknown) {
  const result = schema.safeParse(value);
  if (!result.success) throw new ApiError(422, "VALIDATION", result.error.issues[0].message);
  return result.data;
}
function playerFor(id: string) {
  const player = players.find((item) => item.id === id);
  if (!player)
    throw new ApiError(404, "PLAYER", "No player with that exact ID exists in the mock directory.");
  return player;
}
function list<T>(
  rows: T[],
  params: URLSearchParams,
  fields: (row: T) => {
    values: unknown[];
    status?: unknown;
    category?: unknown;
    source?: unknown;
    date?: unknown;
  },
) {
  const search = (params.get("search") ?? "").slice(0, 120).trim().toLowerCase();
  const page = Math.max(0, Number.parseInt(params.get("page") ?? "0", 10) || 0);
  const found = rows.filter((row) => {
    const data = fields(row);
    const from = params.get("from");
    const to = params.get("to");
    const day = typeof data.date === "string" ? data.date.slice(0, 10) : "";
    return (
      (!search ||
        data.values.some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(search),
        )) &&
      (["status", "category", "source"] as const).every(
        (name) => !params.get(name) || data[name] === params.get(name),
      ) &&
      (!from || day >= from) &&
      (!to || (day && day <= to))
    );
  });
  return { rows: found.slice(page * 10, page * 10 + 10), total: found.length };
}
const boxes: Record<string, MailRecord["status"][]> = {
  all: ["Published", "Scheduled", "Cancelled"],
  sent: ["Published", "Cancelled"],
  scheduled: ["Scheduled"],
  drafts: ["Draft"],
  templates: ["Template"],
};
function checked(session: MockSession, action: string, id: string | undefined, revision: number) {
  const record = id ? session.records.get(id) : undefined;
  if (!record || !boxes[action].includes(record.status) || record.revision !== revision)
    throw new ApiError(409, "REVISION", "This record changed. Reload it before editing again.");
  return record;
}

export async function mockAdmin(request: Request, path: string[]) {
  const [area, action, id] = path;
  const { method } = request;
  const get = method === "GET";
  if (path.length > 3) throw missing();
  if (!get) assertOrigin(request);
  if (area === "auth" && method === "POST" && !id) {
    if (action === "login") {
      const { profile } = parse(
        z.object({ profile: z.enum(["owner", "analyst"]) }),
        await readJson(request),
      );
      await startChallenge(profile);
      return { mfaRequired: true };
    }
    if (action === "mfa") {
      const { code } = parse(
        z.object({ code: z.string().regex(/^\d{6}$/, "Enter a six-digit code.") }),
        await readJson(request),
      );
      const result = await verifyChallenge(code);
      if (result === "invalid")
        throw new ApiError(422, "MFA", "That verification code is incorrect.");
      if (result === "expired")
        throw new ApiError(401, "CHALLENGE", "The verification challenge expired. Sign in again.");
      return { verified: true };
    }
  }

  const session = await currentSession();
  if (!session)
    throw new ApiError(401, "SESSION", "Your session expired. Sign in again to continue.");
  if (!get && request.headers.get("x-csrf-token") !== session.csrf)
    throw new ApiError(403, "CSRF", "The session changed. Refresh and try again.");
  if (area === "auth" && !id) {
    if (action === "session" && get)
      return { admin: session.admin, csrf: session.csrf, environment: "DEVELOPMENT", mode: "mock" };
    if (action === "logout" && method === "POST") {
      await endSession();
      return { ended: true };
    }
  }
  const params = new URL(request.url).searchParams;
  if (area === "overview" && !action && get) {
    permit(session, "overview");
    const records = [...session.records.values()];
    const status = boxes.all.map((name) => ({
      name,
      count: records.filter((record) => record.status === name).length,
    }));
    return {
      counts: [
        players.length,
        status[0].count,
        status[1].count,
        fixtures.transactions.length,
        fixtures.transactions.filter((row) => row.status === "Pending").length,
        can(session.admin, "support") ? fixtures.support.length : null,
      ],
      status,
      activity: records
        .filter((row) => boxes.all.includes(row.status))
        .sort((a, b) => b.updated.localeCompare(a.updated))
        .slice(0, 5)
        .map((row) => ({
          id: row.id,
          action: row.status,
          target: row.mail.subject,
          date: row.updated,
        })),
    };
  }
  if (area === "players" && action && !id && get) {
    permit(session, "players");
    return playerFor(action);
  }
  if (area === "reconciliation" && action && !id && get) {
    permit(session, "reconciliation");
    const player = playerFor(action);
    const rows = fixtures.transactions.filter(
      (row) => row.player === player.id && row.resource === "Gems",
    );
    const expected = rows.find((row) => row.status === "Recorded")?.after ?? null;
    const pending = rows.find((row) => row.status === "Pending")?.id ?? null;
    return {
      player,
      expected,
      count: rows.length,
      pending,
      status:
        player.gems === null
          ? "Unavailable"
          : pending
            ? "Pending"
            : expected === null
              ? "Unavailable"
              : player.gems === expected
                ? "Consistent"
                : "Mismatch",
    };
  }
  if (area === "records" && action && get && Object.hasOwn(fixtures, action)) {
    const section = action as Section;
    permit(session, section);
    const rows = fixtures[section];
    if (id) {
      const row = rows.find((item) => item.id === id);
      if (!row) throw missing();
      return row;
    }
    return list(
      params.has("player") ? rows.filter((row) => row.player === params.get("player")) : rows,
      params,
      (row) => ({
        values: Object.values(row),
        status: row.status,
        category: row.resource ?? row.priority ?? row.action,
        source: row.source ?? row.actor,
        date: row.date,
      }),
    );
  }
  if (area !== "mail" || !action) throw missing();
  if (action === "summary" && !id && get) {
    permit(session, "mail");
    const records = [...session.records.values()];
    return boxes.all.map((status) => ({
      status,
      count: records.filter((record) => record.status === status).length,
    }));
  }
  if (action === "validate" && !id && method === "POST") {
    permit(session, "compose");
    const mail = parse(mailSchema, await readJson(request));
    const recipients = mail.kind === "Global" ? [] : recipientList(mail.recipients);
    recipients.forEach(playerFor);
    if (mail.ticket) {
      permit(session, "support");
      const ticket = fixtures.support.find((row) => row.id === mail.ticket);
      if (!ticket || recipients.length !== 1 || ticket.player !== recipients[0])
        throw new ApiError(
          422,
          "TICKET",
          "The support ticket must belong to the single recipient.",
        );
    }
    const now = Date.now();
    for (const [key, value] of session.previews)
      if (Date.parse(value.expiresAt) <= now) session.previews.delete(key);
    const preview = {
      id: randomUUID(),
      expiresAt: new Date(now + 120000).toISOString(),
      environment: "DEVELOPMENT" as const,
      mail: { ...mail, recipients: recipients.join(", ") },
      recipients,
      highValue: mail.rewards.some(
        (reward) => reward.quantity >= catalog.find((item) => item.id === reward.item)!.high,
      ),
    };
    session.previews.set(preview.id, preview);
    return preview;
  }
  if (action === "publish" && !id && method === "POST") {
    permit(session, "publish");
    const key = parse(z.uuid(), request.headers.get("idempotency-key"));
    const { previewId, acknowledgement } = parse(
      z.object({ previewId: z.uuid(), acknowledgement: z.string().max(40) }),
      await readJson(request),
    );
    const prior = session.operations.get(key);
    if (prior) {
      if (prior.previewId !== previewId)
        throw new ApiError(409, "IDEMPOTENCY", "This operation ID is already in use.");
      return prior.record;
    }
    const preview = session.previews.get(previewId);
    if (!preview || Date.parse(preview.expiresAt) <= Date.now())
      throw new ApiError(
        409,
        "PREVIEW",
        "The preview expired or was used. Validate the message again.",
      );
    if (preview.highValue && acknowledgement !== "CONFIRM MOCK")
      throw new ApiError(422, "ACK", "Enter the high-value mock confirmation phrase.");
    const mail = parse(mailSchema, preview.mail);
    const record: MailRecord = {
      id: "MAIL-" + randomUUID().slice(0, 8).toUpperCase(),
      mail,
      revision: 1,
      status: mail.delivery ? "Scheduled" : "Published",
      updated: new Date().toISOString(),
      operator: session.admin.name,
      operationId: key,
    };
    session.previews.delete(previewId);
    session.operations.set(key, { previewId, record });
    session.records.set(record.id, record);
    return record;
  }
  if (action === "operations" && id && get) {
    permit(session, "publish");
    const operation = session.operations.get(id);
    if (!operation)
      throw new ApiError(404, "OPERATION_UNKNOWN", "No result is recorded for that operation yet.");
    return operation.record;
  }
  if (!Object.hasOwn(boxes, action)) throw missing();
  permit(session, action === "drafts" || action === "templates" ? action : "mail");
  if (get) {
    const records = [...session.records.values()]
      .filter((record) => boxes[action].includes(record.status))
      .sort((a, b) => b.updated.localeCompare(a.updated));
    if (id) {
      const record = records.find((item) => item.id === id);
      if (!record) throw missing();
      return record;
    }
    const matching = params.has("player")
      ? records.filter((item) =>
          recipientList(item.mail.recipients).includes(params.get("player")!),
        )
      : records;
    return list(matching, params, (row) => ({
      values: [row.id, row.mail.subject, row.mail.recipients, row.operator],
      category: row.mail.category,
      status: row.status,
      date: row.updated,
    }));
  }
  if (action === "scheduled" && id && method === "PATCH") {
    permit(session, "schedule");
    const input = parse(version, await readJson(request));
    const record = checked(session, action, id, input.revision);
    if (Date.parse(toUtc(record.mail.delivery)) <= Date.now())
      throw new ApiError(409, "DELIVERY", "The scheduled delivery time has passed.");
    const updated: MailRecord = {
      ...record,
      status: "Cancelled",
      updated: new Date().toISOString(),
      revision: record.revision + 1,
    };
    session.records.set(id, updated);
    return updated;
  }
  if (action === "templates" || action === "drafts") {
    if (method === "DELETE" && id) {
      const input = parse(version, await readJson(request));
      checked(session, action, id, input.revision);
      session.records.delete(id);
      return { removed: true };
    }
    if ((method === "POST" && !id) || (method === "PATCH" && id)) {
      const input = parse(
        z.object({ mail: storedMail, revision: version.shape.revision.optional() }),
        await readJson(request),
      );
      const existing = id ? checked(session, action, id, input.revision ?? 0) : undefined;
      const { category, subject, sender, body, rewards } = input.mail;
      if (action === "templates" && (!subject.trim() || !body.trim()))
        throw new ApiError(422, "TEMPLATE", "Templates require a subject and message.");
      const record: MailRecord = {
        id:
          id ?? (action === "drafts" ? "DRAFT-" : "TPL-") + randomUUID().slice(0, 8).toUpperCase(),
        status: action === "drafts" ? "Draft" : "Template",
        operator: session.admin.name,
        updated: new Date().toISOString(),
        revision: (existing?.revision ?? 0) + 1,
        mail:
          action === "drafts"
            ? input.mail
            : { ...blankMail, category, subject, sender, body, rewards },
      };
      session.records.set(record.id, record);
      return record;
    }
  }
  throw missing();
}
