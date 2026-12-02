import { ApiError } from "./http";
import type {
  Options,
  Overview,
  Page,
  Player,
  Reconciliation,
  Row,
  Section,
  SessionInfo,
} from "./types";
import type { MailInput, MailPreview, MailRecord } from "@/features/mail/model";

type RequestOptions = {
  method?: string;
  body?: unknown;
  csrf?: string;
  key?: string;
  signal?: AbortSignal;
};
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers({ accept: "application/json" });
  if (options.body !== undefined) headers.set("content-type", "application/json");
  if (options.csrf) headers.set("x-csrf-token", options.csrf);
  if (options.key) headers.set("idempotency-key", options.key);
  const timeout = AbortSignal.timeout(10000);
  const response = await fetch("/api/admin/" + path, {
    method: options.method ?? "GET",
    headers,
    credentials: "same-origin",
    cache: "no-store",
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal ? AbortSignal.any([timeout, options.signal]) : timeout,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && result?.code === "SESSION" && typeof window !== "undefined")
      window.dispatchEvent(new Event("admin-session-expired"));
    throw new ApiError(
      response.status,
      result?.code ?? "RESPONSE",
      result?.message ?? "The admin API could not complete this request.",
    );
  }
  return result as T;
}
const encode = encodeURIComponent;
const query = (options: Options) =>
  "?" +
  new URLSearchParams(
    Object.entries(options)
      .filter(([, value]) => value !== undefined && value !== "")
      .map(([key, value]) => [key, String(value)]),
  );
export const api = {
  session: (signal?: AbortSignal) => request<SessionInfo>("auth/session", { signal }),
  overview: (signal?: AbortSignal) => request<Overview>("overview", { signal }),
  lookup: (id: string, signal?: AbortSignal) =>
    request<Player>("players/" + encode(id), { signal }),
  reconcile: (id: string, signal?: AbortSignal) =>
    request<Reconciliation>("reconciliation/" + encode(id), { signal }),
  list: (section: Section, options: Options, signal?: AbortSignal) =>
    request<Page<Row>>("records/" + section + query(options), { signal }),
  detail: (section: Section, id: string, signal?: AbortSignal) =>
    request<Row>("records/" + section + "/" + encode(id), { signal }),
  mailSummary: (signal?: AbortSignal) =>
    request<{ status: string; count: number }[]>("mail/summary", { signal }),
  mailList: (box: string, options: Options, signal?: AbortSignal) =>
    request<Page<MailRecord>>("mail/" + box + query(options), { signal }),
  mailGet: (box: string, id: string, signal?: AbortSignal) =>
    request<MailRecord>("mail/" + box + "/" + encode(id), { signal }),
  save: (
    csrf: string,
    box: "drafts" | "templates",
    mail: MailInput,
    id?: string,
    revision?: number,
  ) =>
    request<MailRecord>("mail/" + box + (id ? "/" + encode(id) : ""), {
      method: id ? "PATCH" : "POST",
      body: { mail, revision },
      csrf,
    }),
  remove: (csrf: string, box: string, id: string, revision: number) =>
    request("mail/" + box + "/" + encode(id), { method: "DELETE", body: { revision }, csrf }),
  cancel: (csrf: string, id: string, revision: number) =>
    request<MailRecord>("mail/scheduled/" + encode(id), {
      method: "PATCH",
      body: { revision },
      csrf,
    }),
  validate: (csrf: string, mail: MailInput) =>
    request<MailPreview>("mail/validate", { method: "POST", body: mail, csrf }),
  publish: (csrf: string, previewId: string, key: string, acknowledgement: string) =>
    request<MailRecord>("mail/publish", {
      method: "POST",
      body: { previewId, acknowledgement },
      key,
      csrf,
    }),
  operation: (id: string) => request<MailRecord>("mail/operations/" + encode(id)),
};
