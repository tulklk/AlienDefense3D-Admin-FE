import { expect, test } from "@playwright/test";

test("template creation, draft editing, scheduling and cancellation", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByLabel("Verification code").fill("123456");
  await page.getByRole("button", { name: "Verify and continue" }).click();
  await expect(page).toHaveURL(/\/mail\/compose$/);
  await page.goto("/mail/templates");
  await page.getByRole("button", { name: "Create template" }).click();
  await page.getByRole("dialog").getByLabel("Subject").fill("Scheduled support");
  await page
    .getByRole("dialog")
    .getByLabel("Message", { exact: true })
    .fill("A scheduled Galactic Mail test.");
  await page.getByRole("button", { name: "Save template" }).click();
  const template = page.getByRole("row").filter({ hasText: "Scheduled support" });
  await expect(template).toBeVisible();
  await template.getByRole("button", { name: /View TPL/ }).click();
  await page.getByRole("link", { name: "Use template" }).click();
  await expect(page.getByLabel("Subject", { exact: true })).toHaveValue("Scheduled support");
  await page.getByLabel("Recipient", { exact: true }).fill("SIM-1042");
  await page.getByLabel("Internal reason").fill("Schedule test review.");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Mock draft saved.")).toBeVisible();
  await page.goto("/mail/drafts");
  const draft = page.getByRole("row").filter({ hasText: "Scheduled support" });
  await draft.getByRole("button", { name: /View DRAFT/ }).click();
  await page.getByRole("link", { name: "Continue composing" }).click();
  await expect(page.getByLabel("Recipient", { exact: true })).toHaveValue("SIM-1042");
  const future = new Date(Date.now() + 86400000).toISOString().slice(0, 16);
  await page.getByLabel("Delivery time (UTC)").fill(future);
  await page.getByRole("button", { name: "Validate & preview" }).click();
  await page.getByRole("button", { name: "Schedule mock mail" }).click();
  await expect(page.getByText("Mock mail scheduled")).toBeVisible();
  await page.getByRole("link", { name: "View scheduled mail" }).click();
  await page
    .getByRole("row")
    .filter({ hasText: "Scheduled support" })
    .getByRole("button", { name: /View MAIL/ })
    .click();
  await page.getByRole("button", { name: "Cancel schedule" }).click();
  await page.getByRole("button", { name: "Cancel delivery" }).click();
  await expect(page.getByText("Mock schedule cancelled.")).toBeVisible();
  await expect(page.getByRole("row").filter({ hasText: "Scheduled support" })).toHaveCount(0);
});

test("compose layout fits all requested widths and stale draft revisions are rejected", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByLabel("Verification code").fill("123456");
  await page.getByRole("button", { name: "Verify and continue" }).click();
  await expect(page.getByRole("heading", { name: "Compose Mail", exact: true })).toBeVisible();
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1280, 800],
    [1024, 768],
    [768, 900],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  const session = await (await page.request.get("/api/admin/auth/session")).json();
  const result = await page.request.delete("/api/admin/mail/drafts/DRAFT-120", {
    headers: { origin: new URL(page.url()).origin, "x-csrf-token": session.csrf },
    data: { revision: 999 },
  });
  expect(result.status()).toBe(409);
});
