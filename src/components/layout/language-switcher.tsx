"use client";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { Check, Globe2 } from "lucide-react";
import { getLocale, locales } from "@/lib/i18n";
import { useI18n } from "@/providers/locale-provider";

const names = { en: "English", vi: "Tiếng Việt" };

export function LanguageSwitcher({ fullName = false }: { fullName?: boolean }) {
  const { locale, setLocale, t } = useI18n();
  return (
    <Dropdown.Root>
      <Dropdown.Trigger asChild>
        <button
          type="button"
          className="language-trigger"
          aria-label={t("Language")}
          title={t("Language")}
        >
          <Globe2 size={16} />
          <span lang={locale}>{fullName ? names[locale] : locale.toUpperCase()}</span>
        </button>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content className="dropdown language-dropdown" align="end" sideOffset={8}>
          <Dropdown.Label>{t("Language")}</Dropdown.Label>
          <Dropdown.RadioGroup
            value={locale}
            onValueChange={(value) => setLocale(getLocale(value))}
          >
            {locales.map((option) => (
              <Dropdown.RadioItem value={option} key={option}>
                <span lang={option}>{names[option]}</span>
                <Dropdown.ItemIndicator>
                  <Check size={15} />
                </Dropdown.ItemIndicator>
              </Dropdown.RadioItem>
            ))}
          </Dropdown.RadioGroup>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}
