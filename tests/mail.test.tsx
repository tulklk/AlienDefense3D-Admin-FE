import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { blankMail, mailSchema } from "@/features/mail/model";
import { InGamePreview } from "@/features/mail/preview";
import { can, profiles } from "@/lib/permissions";
import { formatUtc, StatusBadge } from "@/components/ui/primitives";
import { ApiError, messageFor } from "@/lib/api/http";

const good = {
  ...blankMail,
  subject: "Galactic Support",
  body: "Hello, Commander!",
  recipients: "SIM-1042",
  reason: "Support verification",
};
describe("Mail validation", () => {
  it("accepts targeted mock mail", () => expect(mailSchema.safeParse(good).success).toBe(true));
  it("rejects duplicates, unsupported global rewards and out-of-range rewards", () => {
    for (const mail of [
      { ...good, kind: "Multi-player", recipients: "SIM-1042, SIM-1042" },
      { ...good, kind: "Global", rewards: [{ item: "gems", quantity: 3 }] },
      { ...good, rewards: [{ item: "energy", quantity: 501 }] },
    ])
      expect(mailSchema.safeParse(mail).success).toBe(false);
  });
  it("requires future UTC delivery and later expiry", () => {
    expect(mailSchema.safeParse({ ...good, delivery: "2020-01-01T13:30" }).success).toBe(false);
    const delivery = new Date(Date.now() + 86400000).toISOString().slice(0, 16);
    expect(mailSchema.safeParse({ ...good, delivery, expiry: delivery }).success).toBe(false);
    expect(mailSchema.safeParse({ ...good, delivery }).success).toBe(true);
  });
  it("renders text literally and exposes only a visual Claim element", () => {
    render(
      <InGamePreview
        mail={{
          ...good,
          body: "<img src=x onerror=alert(1)>",
          rewards: [{ item: "gems", quantity: 12 }],
        }}
      />,
    );
    expect(screen.getByText("<img src=x onerror=alert(1)>")).toBeInTheDocument();
    expect(screen.getByText("×12")).toBeInTheDocument();
    expect(screen.getByText("Claim")).toHaveAttribute("aria-disabled", "true");
    expect(screen.queryByRole("button", { name: "Claim" })).toBeNull();
  });
});
describe("Admin state", () => {
  it("uses permissions from the session", () => {
    expect(can(profiles.owner, "publish")).toBe(true);
    expect(can({ ...profiles.analyst, role: "Owner" }, "publish")).toBe(false);
  });
  it("gives authority and unchecked state readable labels", () => {
    render(
      <>
        <StatusBadge status="LOCAL" />
        <StatusBadge status="Not checked" />
      </>,
    );
    expect(screen.getByText("LOCAL")).toBeInTheDocument();
    expect(screen.getByText("Not checked")).toBeInTheDocument();
  });
  it("formats UTC and reports unavailable values and safe errors", () => {
    expect(formatUtc("2026-11-28T10:25:00Z")).toContain("10:25 UTC");
    expect(formatUtc(null)).toBe("Not available");
    expect(messageFor(new ApiError(403, "RBAC", "Permission required."))).toBe(
      "Permission required.",
    );
    expect(messageFor(new Error("private stack"))).not.toContain("private stack");
  });
});
