import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Text } from "@/providers/locale-provider";
import { Branding } from "@/components/layout/branding";
import { Badge } from "@/components/ui/primitives";
import { dataMode } from "@/lib/api/security";
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const mock = dataMode() === "mock";
  return (
    <main className="auth-page">
      <header>
        <Branding />
        <div>
          <Badge tone="cyan">{mock ? "DEVELOPMENT" : "ENVIRONMENT UNVERIFIED"}</Badge>
          {mock && <Badge tone="purple">MOCK</Badge>}
          <LanguageSwitcher />
        </div>
      </header>
      <div className="auth-center">{children}</div>
      <footer>
        <Text message="ALIENDEFENSE3D · GALACTIC COMMAND ADMIN" />
      </footer>
    </main>
  );
}
