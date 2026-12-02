import { localizedTitle } from "@/lib/i18n/server";
import { redirect } from "next/navigation";
import { MfaForm } from "@/features/auth/forms";
import { currentChallenge, currentSession } from "@/lib/api/mock-session";
export function generateMetadata() {
  return localizedTitle("Verify sign-in");
}
export default async function Mfa() {
  if (await currentSession()) redirect("/");
  if (!(await currentChallenge())) redirect("/login");
  return <MfaForm />;
}
