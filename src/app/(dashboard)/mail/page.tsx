import { localizedTitle } from "@/lib/i18n/server";
import { currentSession } from "@/lib/api/mock-session";
import { can } from "@/lib/permissions";
import { Forbidden } from "@/components/ui/primitives";
import { MailLibrary } from "@/features/mail/library";
export function generateMetadata() {
  return localizedTitle("Mail Overview");
}
export default async function Page() {
  const session = await currentSession();
  return session && can(session.admin, "mail") ? <MailLibrary box="all" /> : <Forbidden />;
}
