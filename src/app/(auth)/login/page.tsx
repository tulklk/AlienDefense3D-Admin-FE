import { localizedTitle } from "@/lib/i18n/server";
import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/forms";
import { currentSession } from "@/lib/api/mock-session";
import { dataMode } from "@/lib/api/security";
export function generateMetadata() {
  return localizedTitle("Sign in");
}
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  if (await currentSession()) redirect("/");
  return <LoginForm mock={dataMode() === "mock"} expired={(await searchParams).expired === "1"} />;
}
