"use client";
import { useI18n } from "@/providers/locale-provider";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  FlaskConical,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";
import { can } from "@/lib/permissions";
import { messageFor } from "@/lib/api/http";
import { useAdmin } from "@/providers/admin-provider";
import { Badge } from "@/components/ui/primitives";
import { Branding } from "./branding";
import { navigation } from "./navigation";
import { LanguageSwitcher } from "./language-switcher";

export function Shell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const session = useAdmin();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const current = navigation
    .flatMap((group) => group.items.map((item) => ({ ...item, group: group.label })))
    .filter((item) => pathname === item.href || pathname.startsWith(item.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0];
  const Toggle = collapsed ? PanelLeftOpen : PanelLeftClose;
  const sidebar = (
    <>
      <div className="sidebar-brand">
        <Branding />
      </div>
      <nav className="sidebar-nav" aria-label={t("Main navigation")}>
        {navigation.map((group) => {
          const items = group.items.filter((item) => can(session.admin, item.permission));
          return (
            items.length > 0 && (
              <div className="nav-group" key={group.label}>
                <p>{t(group.label)}</p>
                {items.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    prefetch={false}
                    onClick={() => setOpen(false)}
                    aria-current={current?.href === href ? "page" : undefined}
                    aria-label={t(label)}
                    title={t(label)}
                  >
                    <Icon size={17} strokeWidth={1.7} />
                    <span>{t(label)}</span>
                  </Link>
                ))}
              </div>
            )
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <FlaskConical size={16} />
        <span>{t("Mock workspace")}</span>
      </div>
    </>
  );
  return (
    <div className={"app-shell" + (collapsed ? " collapsed" : "")}>
      <a href="#main" className="skip-link">
        {t("Skip to main content")}
      </a>
      <aside className="sidebar desktop-sidebar">{sidebar}</aside>
      <div className="shell-content">
        <header className="topbar">
          <div className="topbar-start">
            <button
              className="icon-button desktop-toggle"
              aria-label={collapsed ? t("Expand sidebar") : t("Collapse sidebar")}
              onClick={() => setCollapsed(!collapsed)}
            >
              <Toggle size={18} />
            </button>
            <Dialog.Root open={open} onOpenChange={setOpen}>
              <Dialog.Trigger asChild>
                <button aria-label={t("Open navigation")} className="icon-button mobile-toggle">
                  <Menu size={20} />
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="dialog-overlay" />
                <Dialog.Content className="sidebar mobile-sidebar">
                  <Dialog.Title className="sr-only">{t("Workspace navigation")}</Dialog.Title>
                  <Dialog.Description className="sr-only">
                    {t("Navigate between administration modules.")}
                  </Dialog.Description>
                  <Dialog.Close asChild>
                    <button className="icon-button mobile-close" aria-label={t("Close navigation")}>
                      <X size={19} />
                    </button>
                  </Dialog.Close>
                  {sidebar}
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
            <nav aria-label={t("Breadcrumb")} className="breadcrumbs">
              <span>{t(current?.group ?? "Workspace")}</span>
              <ChevronRight size={13} />
              <strong>{t(current?.label ?? "Page")}</strong>
            </nav>
          </div>
          <div className="topbar-end">
            <Badge tone="cyan">{session.environment}</Badge>
            <Badge tone="purple">MOCK</Badge>
            <LanguageSwitcher />
            <Dropdown.Root>
              <Dropdown.Trigger asChild>
                <button className="account" aria-label={t("Account menu")}>
                  <span className="avatar">{session.admin.initials}</span>
                  <span className="account-text">
                    <strong>{session.admin.name}</strong>
                    <small>{t(session.admin.role)}</small>
                  </span>
                  <ChevronDown size={14} />
                </button>
              </Dropdown.Trigger>
              <Dropdown.Portal>
                <Dropdown.Content className="dropdown" align="end" sideOffset={10}>
                  <Dropdown.Label>
                    {session.admin.name} · {t(session.admin.role)}
                  </Dropdown.Label>
                  <Dropdown.Item asChild>
                    <Link href="/settings">
                      <Settings size={16} /> {t("Settings")}
                    </Link>
                  </Dropdown.Item>
                  <Dropdown.Item
                    disabled={leaving}
                    onSelect={async () => {
                      setLeaving(true);
                      try {
                        await session.logout();
                      } catch (error) {
                        toast.error(t(messageFor(error)));
                        setLeaving(false);
                      }
                    }}
                  >
                    <LogOut size={16} /> {leaving ? t("Signing out…") : t("Sign out")}
                  </Dropdown.Item>
                </Dropdown.Content>
              </Dropdown.Portal>
            </Dropdown.Root>
          </div>
        </header>
        <main className="main" id="main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
