import { expect, test, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const captures = process.env.CAPTURE_SCREENSHOTS === "1";
async function shot(page: Page, name: string, fullPage = true) {
  if (!captures) return;
  await mkdir("docs/screenshots", { recursive: true });
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo(0, 0);
  });
  await page.screenshot({
    path: "docs/screenshots/" + name + ".png",
    fullPage,
    animations: "disabled",
  });
}
async function login(page: Page, profile = "owner") {
  await page.goto("/login");
  await page.getByLabel("Mock profile").selectOption(profile);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/verify-mfa$/);
  await page.getByLabel("Verification code").fill("123456");
  await page.getByRole("button", { name: "Verify and continue" }).click();
  await expect(page).toHaveURL(profile === "owner" ? /\/mail\/compose$/ : /\/overview$/);
}
async function fillMail(page: Page, subject = "Galactic Support", reward = 100) {
  await page.getByLabel("Recipient", { exact: true }).fill("SIM-1042");
  await page.getByRole("button", { name: "Verify ID" }).click();
  await expect(page.getByText("Nova Sentinel verified")).toBeVisible();
  await page.getByLabel("Subject", { exact: true }).fill(subject);
  await page
    .getByLabel("Mail content", { exact: true })
    .fill(
      "Hello, Commander!\n\nYour support request has been reviewed. Thank you for defending the galaxy.",
    );
  await page.getByRole("button", { name: "Add reward" }).click();
  await page.getByLabel("Quantity", { exact: true }).fill(String(reward));
  await page.getByLabel("Internal reason").fill("Support compensation verification.");
  await page.getByLabel("Support ticket").fill("TKT-2041");
}

test("authentication, MFA, visual preview, validated publication, and same-operation replay", async ({
  page,
}) => {
  await page.goto("/mail/compose");
  await expect(page).toHaveURL(/\/login$/);
  await shot(page, "01_Login");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/verify-mfa$/);
  await page.goto("/overview");
  await expect(page).toHaveURL(/\/login$/);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/verify-mfa$/);
  await expect(page.getByRole("heading", { name: "Verify your sign-in" })).toBeVisible();
  await shot(page, "02_MFA");
  await page.getByLabel("Verification code").fill("654321");
  await page.getByRole("button", { name: "Verify and continue" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "That verification code is incorrect." }),
  ).toBeVisible();
  await page.getByLabel("Verification code").fill("123456");
  await page.getByRole("button", { name: "Verify and continue" }).click();
  await expect(page.getByRole("heading", { name: "Compose Mail", exact: true })).toBeVisible();
  await fillMail(page);
  await shot(page, "06_ComposeMail");
  await expect(page.getByRole("heading", { name: "Galactic Support", exact: true })).toBeVisible();
  if (captures)
    await page
      .getByRole("group", { name: "Galactic Mail visual preview" })
      .screenshot({ path: "docs/screenshots/07_MailPreview.png", animations: "disabled" });
  await page.getByRole("button", { name: "Validate & preview" }).click();
  const review = page.getByRole("dialog");
  await expect(review).toContainText("Review transmission");
  await expect(review).toContainText("100 Gems");
  await shot(page, "08_MailConfirmation", false);
  await review.getByRole("button", { name: "Back to compose" }).click();
  await expect(review).toBeHidden();
  await page.getByLabel("Subject", { exact: true }).fill("Galactic Support updated");
  await page.getByRole("button", { name: "Validate & preview" }).click();
  await expect(review).toContainText("Galactic Support updated");
  const outgoing = page.waitForRequest((request) =>
    request.url().endsWith("/api/admin/mail/publish"),
  );
  const result = page.waitForResponse((response) =>
    response.url().endsWith("/api/admin/mail/publish"),
  );
  await review.getByRole("button", { name: "Publish mock mail" }).click();
  const sent = await outgoing;
  const created = await (await result).json();
  await expect(page.getByText("Mock mail published")).toBeVisible();
  const headers = await sent.allHeaders();
  const replay = await page.request.post("/api/admin/mail/publish", {
    data: sent.postDataJSON(),
    headers: {
      origin: new URL(page.url()).origin,
      "x-csrf-token": headers["x-csrf-token"],
      "idempotency-key": headers["idempotency-key"],
    },
  });
  expect(replay.ok()).toBe(true);
  expect((await replay.json()).id).toBe(created.id);
  await page.getByRole("link", { name: "View sent mail", exact: true }).click();
  await expect(page.getByRole("cell", { name: "Galactic Support updated" })).toHaveCount(1);
  await shot(page, "09_SentMail");
  await page.getByRole("button", { name: "Account menu" }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect((await page.request.get("/api/admin/auth/session")).status()).toBe(401);
});

test("lookup, records, support deep link, and screenshot coverage", async ({ page }) => {
  await login(page);
  await page.goto("/overview");
  await expect(page.getByText("Known players")).toBeVisible();
  await expect(page.getByRole("img", { name: /Published/ })).toBeVisible();
  await shot(page, "03_Overview");
  await page.goto("/players");
  await expect(page.getByRole("heading", { name: "Players", exact: true })).toBeVisible();
  await page.getByLabel("Player ID", { exact: true }).fill("SIM-1042");
  await page.getByRole("button", { name: "Find player" }).click();
  await expect(page.getByText("Nova Sentinel")).toBeVisible();
  await shot(page, "04_Players");
  await page.getByRole("link", { name: "Open player details" }).click();
  await expect(page.getByRole("heading", { name: "Nova Sentinel" })).toBeVisible();
  await shot(page, "05_PlayerDetail");

  const routes = [
    ["/mail/templates", "Mail Templates", "10_MailTemplates"],
    ["/transactions", "Reward Transactions", "11_Transactions"],
    ["/liveops", "Live Operations", "13_LiveOps"],
    ["/events", "Events", "14_Events"],
    ["/support", "Customer Support", "15_CustomerSupport"],
    ["/admin-users", "Admin Users", "16_AdminUsers"],
    ["/audit-logs", "Audit Logs", "17_AuditLogs"],
  ];
  for (const [route, table, file] of routes) {
    await page.goto(route);
    await expect(page.getByRole("table", { name: table, exact: true })).toBeVisible();
    await shot(page, file);
    if (route === "/transactions") {
      await page.getByRole("combobox", { name: "Resource", exact: true }).selectOption("Energy");
      await expect(page.getByRole("cell", { name: "TX-7813 Copy ID", exact: true })).toBeVisible();
      await expect(page.getByRole("cell", { name: "TX-7814 Copy ID", exact: true })).toHaveCount(0);
    }
    if (route === "/support") {
      await page.getByRole("button", { name: "View TKT-2041" }).click();
      await expect(page.getByRole("dialog")).toContainText("Internal notes");
      await page.getByRole("link", { name: "Open compensation mail" }).click();
      await expect(page.getByLabel("Recipient", { exact: true })).toHaveValue("SIM-1042");
      await expect(page.getByLabel("Support ticket")).toHaveValue("TKT-2041");
    }
  }
  await page.goto("/economy/reconciliation");
  await page.getByLabel("Player ID", { exact: true }).fill("SIM-2085");
  await page.getByRole("button", { name: "Run check" }).click();
  await expect(page.getByText("Pending", { exact: true })).toBeVisible();
  await shot(page, "12_Reconciliation");
  await page.goto("/system-health");
  await expect(page.getByText("Not checked", { exact: true })).toHaveCount(6);
  await shot(page, "18_SystemHealth");
});

test("restricted routes and API access, and session loss", async ({ page, context }) => {
  await login(page, "analyst");
  await expect(page.getByRole("link", { name: "Compose Mail", exact: true })).toHaveCount(0);
  await page.goto("/mail/compose");
  await expect(page.getByRole("heading", { name: "Access restricted" })).toBeVisible();
  expect((await page.request.get("/api/admin/records/admins")).status()).toBe(403);
  expect((await page.request.post("/api/admin/auth/logout")).status()).toBe(403);
  await context.clearCookies();
  await page.goto("/transactions");
  await expect(page).toHaveURL(/\/login$/);
});

test("high-value confirmation and interrupted response recovery", async ({ page }) => {
  await login(page);
  await fillMail(page, "High-value mail", 1000);
  await page.getByRole("button", { name: "Validate & preview" }).click();
  const review = page.getByRole("dialog");
  await expect(review.getByRole("button", { name: "Publish mock mail" })).toBeDisabled();
  await review.getByLabel("High-value confirmation").fill("CONFIRM MOCK");
  await page.route("**/api/admin/mail/publish", async (route) => {
    const result = await route.fetch();
    expect(result.ok()).toBe(true);
    await route.abort("failed");
  });
  await review.getByRole("button", { name: "Publish mock mail" }).click();
  await expect(page.getByText("Pending verification", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Check operation status" }).click();
  await expect(page.getByText("Mock mail published")).toBeVisible();
});

test("mobile form, focus, navigation, and viewport overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  await expect(page.getByRole("heading", { name: "Compose Mail", exact: true })).toBeVisible();
  await shot(page, "19_Mobile");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.getByRole("dialog", { name: "Workspace navigation" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeFocused();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Reward Transactions" }).click();
  await expect(page.getByRole("table", { name: "Reward Transactions" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
