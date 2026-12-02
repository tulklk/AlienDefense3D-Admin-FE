import Link from "next/link";
import { PageHeader } from "@/components/ui/primitives";
import { Text } from "@/providers/locale-provider";

export default function NotFound() {
  return (
    <main className="main">
      <PageHeader
        title="Page not found"
        description="The requested page could not be found."
        actions={
          <Link className="button secondary" href="/">
            <Text message="Return to workspace" />
          </Link>
        }
      />
    </main>
  );
}
