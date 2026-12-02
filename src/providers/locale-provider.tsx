"use client";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { useRouter } from "next/navigation";
import { formatNumber, formatUtc, localeCookie, translate, type Locale } from "@/lib/i18n";

function formatting(locale: Locale) {
  return {
    locale,
    t: (message: string, values?: Parameters<typeof translate>[2]) =>
      translate(locale, message, values),
    date: (value?: string | null) => formatUtc(value, locale),
    number: (value: number) => formatNumber(value, locale),
  };
}

type LocaleContextValue = ReturnType<typeof formatting> & { setLocale: (locale: Locale) => void };
const LocaleContext = createContext<LocaleContextValue>({ ...formatting("en"), setLocale() {} });

export function LocaleProvider({ initial, children }: { initial: Locale; children: ReactNode }) {
  const router = useRouter();
  const [locale, setLanguage] = useState(initial);
  const value = useMemo(
    () => ({
      ...formatting(locale),
      setLocale(next: Locale) {
        if (next === locale) return;
        const secure = window.location.protocol === "https:" ? "; Secure" : "";
        document.cookie =
          localeCookie + "=" + next + "; Path=/; Max-Age=31536000; SameSite=Lax" + secure;
        document.documentElement.lang = next;
        setLanguage(next);
        router.refresh();
      },
    }),
    [locale, router],
  );

  return (
    <LocaleContext.Provider value={value}>
      {children}
      <Toaster
        theme="dark"
        position="bottom-right"
        richColors
        closeButton
        containerAriaLabel={value.t("Notifications")}
        toastOptions={{ closeButtonAriaLabel: value.t("Close toast") }}
      />
    </LocaleContext.Provider>
  );
}

export function useI18n() {
  return useContext(LocaleContext);
}

export function Text({ message }: { message: string }) {
  return useI18n().t(message);
}
