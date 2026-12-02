"use client";
import { useI18n } from "@/providers/locale-provider";
import { Notice } from "@/components/ui/primitives";
export default function ErrorBoundary({ reset }: { reset: () => void }) {
  const { t } = useI18n();
  return (
    <div className="panel padded stack">
      <Notice tone="error">{t("This admin page could not be loaded.")}</Notice>
      <button className="button secondary" onClick={reset}>
        {t("Try again")}
      </button>
    </div>
  );
}
