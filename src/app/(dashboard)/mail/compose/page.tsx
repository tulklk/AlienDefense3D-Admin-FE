import { localizedTitle } from "@/lib/i18n/server";
import { redirect } from "next/navigation";
import { ComposeMail } from "@/features/mail/compose";
import { blankMail, mockId } from "@/features/mail/model";
import { currentSession } from "@/lib/api/mock-session";
import { Forbidden, Notice, PageHeader } from "@/components/ui/primitives";
import { can } from "@/lib/permissions";

export function generateMetadata() {
  return localizedTitle("Compose Mail");
}
export default async function Compose({
  searchParams,
}: {
  searchParams: Promise<{ draft?: string; template?: string; player?: string; ticket?: string }>;
}) {
  const session = await currentSession();
  if (!session) redirect("/login");
  if (!can(session.admin, "compose")) return <Forbidden />;
  const params = await searchParams;
  const draft =
    params.draft && can(session.admin, "drafts") ? session.records.get(params.draft) : undefined;
  const template =
    params.template && can(session.admin, "templates")
      ? session.records.get(params.template)
      : undefined;
  if (
    (params.draft && draft?.status !== "Draft") ||
    (params.template && template?.status !== "Template")
  ) {
    return (
      <>
        <PageHeader title="Compose Mail" description="Create a Galactic Mail transmission." />
        <Notice tone="error">The requested draft or template is unavailable.</Notice>
      </>
    );
  }
  const initial = { ...blankMail, ...(draft ?? template)?.mail };
  if (!draft && typeof params.player === "string" && mockId.test(params.player))
    initial.recipients = params.player;
  if (
    !draft &&
    typeof params.ticket === "string" &&
    /^TKT-\d+$/.test(params.ticket) &&
    can(session.admin, "support")
  )
    initial.ticket = params.ticket;
  return <ComposeMail key={JSON.stringify(params)} initial={initial} draft={draft ?? null} />;
}
