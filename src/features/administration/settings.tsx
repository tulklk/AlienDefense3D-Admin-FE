"use client";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { useI18n } from "@/providers/locale-provider";
import { Badge, PageHeader } from "@/components/ui/primitives";
import { useAdmin } from "@/providers/admin-provider";

export function SettingsPage() {
  const { t } = useI18n();
  const { admin, mode, environment } = useAdmin();
  return (
    <>
      <PageHeader
        title="Settings"
        description="Review your profile, operating environment, and session information."
      />
      <div className="section-cards">
        <section className="panel section-card">
          <h2>{t("Admin profile")}</h2>
          <div className="setting-row">
            <span>{t("Name")}</span>
            <strong>{admin.name}</strong>
          </div>
          <div className="setting-row">
            <span>{t("Role")}</span>
            <Badge>{admin.role}</Badge>
          </div>
          <div className="setting-row">
            <span>{t("Password change")}</span>
            <span>{t("Unavailable")}</span>
          </div>
          <div className="setting-row">
            <span>MFA</span>
            <span>{t("Mock verified")}</span>
          </div>
        </section>
        <section className="panel section-card">
          <h2>{t("Workspace")}</h2>
          <div className="setting-row">
            <span>{t("Environment")}</span>
            <Badge tone="cyan">{environment}</Badge>
          </div>
          <div className="setting-row">
            <span>{t("Data mode")}</span>
            <Badge tone="purple">{mode.toUpperCase()}</Badge>
          </div>
          <div className="setting-row">
            <span>{t("Appearance")}</span>
            <span>{t("Dark")}</span>
          </div>
          <div className="setting-row">
            <span>{t("Language")}</span>
            <LanguageSwitcher fullName />
          </div>
          <div className="setting-row">
            <span>{t("Timezone")}</span>
            <span>UTC</span>
          </div>
          <div className="setting-row">
            <span>{t("Application version")}</span>
            <code>1.0.0</code>
          </div>
        </section>
        <section className="panel section-card">
          <h2>{t("Session security")}</h2>
          <div className="setting-row">
            <span>{t("Current session")}</span>
            <span>{t("Mock workspace")}</span>
          </div>
          <div className="setting-row">
            <span>{t("Other active sessions")}</span>
            <span>{t("Unavailable")}</span>
          </div>
          <p>{t("Use the account menu to sign out of this session.")}</p>
        </section>
      </div>
    </>
  );
}
