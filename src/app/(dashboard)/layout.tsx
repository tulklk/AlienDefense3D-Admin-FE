import { redirect } from "next/navigation";
import { currentSession } from "@/lib/api/mock-session";
import { AdminProvider } from "@/providers/admin-provider";
import { Shell } from "@/components/layout/shell";
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await currentSession();
  if (!session) redirect("/login");
  return (
    <AdminProvider
      initial={{
        admin: session.admin,
        csrf: session.csrf,
        mode: "mock",
        environment: "DEVELOPMENT",
      }}
    >
      <Shell>{children}</Shell>
    </AdminProvider>
  );
}
