"use client";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/providers/locale-provider";
export function CopyButton({ value, label = "Copy ID" }: { value: string; label?: string }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="icon-button copy-button"
      aria-label={t(label)}
      title={t(label)}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          toast.success(t("Copied to clipboard"));
        } catch {
          toast.error(t("Clipboard access is unavailable."));
        }
      }}
    >
      <Copy size={15} />
    </button>
  );
}
