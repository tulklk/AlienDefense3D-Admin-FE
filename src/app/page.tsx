import { redirect } from "next/navigation";
import { currentSession } from "@/lib/api/mock-session";
import { can } from "@/lib/permissions";
export default async function Home() {
  const session = await currentSession();
  redirect(session ? (can(session.admin, "compose") ? "/mail/compose" : "/overview") : "/login");
}
