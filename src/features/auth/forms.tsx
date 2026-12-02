"use client";
import { useI18n } from "@/providers/locale-provider";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { request } from "@/lib/api/client";
import { messageFor } from "@/lib/api/http";
import { Field, Notice } from "@/components/ui/primitives";

export function LoginForm({ mock, expired }: { mock: boolean; expired: boolean }) {
  const { t } = useI18n();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const profile = new FormData(event.currentTarget).get("profile");
    setError("");
    setPending(true);
    try {
      await request("auth/login", { method: "POST", body: { profile } });
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Clear the router cache when crossing an auth boundary.
      window.location.assign("/verify-mfa");
    } catch (error) {
      setError(messageFor(error));
      setPending(false);
    }
  }
  return (
    <div className="auth-card panel">
      <span className="section-icon">
        <LockKeyhole size={22} />
      </span>
      <h1>{t("Sign in")}</h1>
      <p>{t("Access the Galactic Command admin workspace.")}</p>
      {!mock ? (
        <Notice tone="warning">
          {t("Live sign-in is unavailable. The backend authentication contract is required.")}
        </Notice>
      ) : (
        <form onSubmit={signIn} className="stack">
          {expired && (
            <Notice tone="warning">
              {t("Your previous session expired. Sign in again to continue.")}
            </Notice>
          )}
          {error && <Notice tone="error">{error}</Notice>}
          <Field
            label="Mock profile"
            htmlFor="profile"
            hint="Profiles use sample data in an isolated local session."
          >
            <select id="profile" name="profile">
              <option value="owner">{t("Alex Morgan · Owner")}</option>
              <option value="analyst">{t("Jordan Lee · Analyst")}</option>
            </select>
          </Field>
          <button className="button primary" disabled={pending}>
            {pending ? t("Signing in…") : t("Sign in")}
          </button>
        </form>
      )}
    </div>
  );
}
export function MfaForm() {
  const { t } = useI18n();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get("code");
    setError("");
    setPending(true);
    try {
      await request("auth/mfa", { method: "POST", body: { code } });
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Clear the router cache when crossing an auth boundary.
      window.location.assign("/");
    } catch (error) {
      setError(messageFor(error));
      setPending(false);
    }
  }
  return (
    <div className="auth-card panel">
      <span className="section-icon">
        <ShieldCheck size={23} />
      </span>
      <h1>{t("Verify your sign-in")}</h1>
      <p>{t("Complete the mock MFA challenge to open your workspace.")}</p>
      <form className="stack" onSubmit={verify}>
        {error && <Notice tone="error">{error}</Notice>}
        <Field
          label="Verification code"
          htmlFor="code"
          hint={
            <>
              {t("Mock verification code")} <code>123456</code>
            </>
          }
        >
          <input
            className="otp"
            id="code"
            name="code"
            maxLength={6}
            minLength={6}
            pattern="[0-9]{6}"
            autoComplete="one-time-code"
            inputMode="numeric"
            required
          />
        </Field>
        <button className="button primary" disabled={pending}>
          {pending ? t("Verifying…") : t("Verify and continue")}
        </button>
        <Link href="/login" className="auth-back">
          {t("Back to sign in")}
        </Link>
      </form>
    </div>
  );
}
