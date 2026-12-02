import { notFound } from "next/navigation";
import { currentSession } from "@/lib/api/mock-session";
import { can } from "@/lib/permissions";
import { Forbidden } from "@/components/ui/primitives";
import { MailLibrary } from "@/features/mail/library";

export default async function Page({ params }: { params: Promise<{ box: string }> }) {
  const { box } = await params;
  if (box !== "drafts" && box !== "templates" && box !== "sent" && box !== "scheduled") notFound();
  const session = await currentSession();
  return session && can(session.admin, box === "drafts" || box === "templates" ? box : "mail") ? (
    <MailLibrary box={box} />
  ) : (
    <Forbidden />
  );
}
