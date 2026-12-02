import { z } from "zod";
import { formatNumber, translate, type Locale } from "@/lib/i18n";
export const kinds = ["Targeted", "Multi-player", "Global"] as const;
export const categories = ["Compensation", "Announcement", "Event", "Maintenance"] as const;
export const catalog = [
  { id: "gems", label: "Gems", cap: 10000, high: 1000 },
  { id: "energy", label: "Energy", cap: 500, high: 100 },
] as const;
export const recipientList = (text: string) => text.split(/[\s,]+/).filter(Boolean);
export const mockId = /^SIM-\d{4}$/;
export const toUtc = (value: string) => value && value + "Z";
function validDate(value: string, timestamp: number) {
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 16) === value;
}
export const storedMail = z.object({
  kind: z.enum(kinds),
  recipients: z.string().max(250),
  category: z.enum(categories),
  subject: z.string().max(80),
  sender: z.string().max(48),
  body: z.string().max(1000),
  rewards: z
    .array(
      z.object({
        item: z.enum(["gems", "energy"]),
        quantity: z
          .number("Enter a whole number.")
          .int("Enter a whole number.")
          .min(1, "Enter at least 1."),
      }),
    )
    .max(2),
  delivery: z.string().max(32),
  expiry: z.string().max(32),
  reason: z.string().max(250),
  ticket: z.string().max(30),
});
export const mailSchema = storedMail.superRefine((mail, ctx) => {
  const issue = (path: (string | number)[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  for (const [key, message] of [
    ["subject", "Enter a subject."],
    ["sender", "Enter a sender."],
    ["body", "Enter a message."],
    ["reason", "Enter an internal reason (at least 5 characters)."],
  ] as const) {
    if (mail[key].trim().length < (key === "reason" ? 5 : 1)) issue([key], message);
  }
  const ids = recipientList(mail.recipients);
  if (mail.kind === "Targeted" && ids.length !== 1)
    issue(["recipients"], "Enter exactly one Player ID.");
  if (mail.kind === "Multi-player" && (ids.length < 2 || ids.length > 20))
    issue(["recipients"], "Enter between 2 and 20 Player IDs.");
  if (mail.kind !== "Global" && ids.some((id) => !mockId.test(id)))
    issue(["recipients"], "Use exact mock IDs, such as SIM-1042.");
  if (mail.kind !== "Global" && new Set(ids).size !== ids.length)
    issue(["recipients"], "Remove duplicate Player IDs.");
  if (mail.kind === "Global" && mail.rewards.length)
    issue(["rewards", "root"], "Global mail cannot include rewards.");
  if (new Set(mail.rewards.map((reward) => reward.item)).size !== mail.rewards.length)
    issue(["rewards", "root"], "Combine duplicate reward types.");
  mail.rewards.forEach((reward, index) => {
    const limit = catalog.find((item) => item.id === reward.item)!.cap;
    if (reward.quantity > limit)
      issue(["rewards", index, "quantity"], "Mock maximum is " + limit + ".");
  });
  const now = Date.now();
  const delivery = mail.delivery ? Date.parse(toUtc(mail.delivery)) : now;
  const expiry = Date.parse(toUtc(mail.expiry));
  if (mail.delivery && (!validDate(mail.delivery, delivery) || delivery <= now))
    issue(["delivery"], "Enter a future UTC delivery time.");
  if (mail.expiry && (!validDate(mail.expiry, expiry) || expiry <= delivery))
    issue(["expiry"], "Enter a UTC expiry after delivery.");
  if (mail.ticket && !/^TKT-\d+$/.test(mail.ticket))
    issue(["ticket"], "Use a mock ticket ID, such as TKT-2041.");
});
export type MailInput = z.infer<typeof storedMail>;
export const blankMail: MailInput = {
  kind: "Targeted",
  recipients: "",
  category: "Compensation",
  subject: "",
  sender: "Galactic Command",
  body: "",
  rewards: [],
  delivery: "",
  expiry: "",
  reason: "",
  ticket: "",
};
export type MailPreview = {
  id: string;
  expiresAt: string;
  environment: "DEVELOPMENT";
  mail: MailInput;
  recipients: string[];
  highValue: boolean;
};
export type MailRecord = {
  id: string;
  updated: string;
  revision: number;
  mail: MailInput;
  status: "Draft" | "Scheduled" | "Published" | "Cancelled" | "Template";
  operator: string;
  operationId?: string;
};
export const rewardText = (mail: MailInput, locale: Locale = "en") =>
  mail.rewards
    .map((reward) => {
      const label = catalog.find((item) => item.id === reward.item)?.label ?? reward.item;
      return formatNumber(reward.quantity, locale) + " " + translate(locale, label);
    })
    .join(", ") || translate(locale, "None");
