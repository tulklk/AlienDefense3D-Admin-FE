import { expect, test, type Page } from "@playwright/test";

async function chooseLanguage(
  page: Page,
  current: "Language" | "Ngôn ngữ",
  next: "English" | "Tiếng Việt",
) {
  await page.getByRole("button", { name: current, exact: true }).click();
  await page.getByRole("menuitemradio", { name: next, exact: true }).click();
}

test("language is retained through mock sign-in, navigation, and reload", async ({ page }) => {
  await page.goto("/login");
  await chooseLanguage(page, "Language", "Tiếng Việt");
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await expect(page.getByRole("heading", { name: "Đăng nhập", exact: true })).toBeVisible();
  await expect(page).toHaveTitle(/Đăng nhập/);

  await page.reload();
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.getByLabel("Mã xác minh", { exact: true }).fill("123456");
  await page.getByRole("button", { name: "Xác minh và tiếp tục" }).click();

  await expect(page.getByRole("heading", { name: "Soạn thư", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Xem trước trong game" })).toBeVisible();
  const subject = page.getByLabel("Tiêu đề", { exact: true });
  await subject.fill("Keep this draft");
  await expect(page.getByLabel("Danh mục", { exact: true })).toHaveValue("Compensation");
  await page.getByRole("button", { name: "Kiểm tra và xem trước" }).click();
  await expect(page.getByText("Nhập chính xác một mã người chơi.", { exact: true })).toBeVisible();

  await chooseLanguage(page, "Ngôn ngữ", "English");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle(/Compose Mail/);
  await expect(page.getByLabel("Subject", { exact: true })).toHaveValue("Keep this draft");
  await expect(page.getByText("Enter exactly one Player ID.", { exact: true })).toBeVisible();

  await chooseLanguage(page, "Language", "Tiếng Việt");
  await page.getByRole("link", { name: "Giao dịch phần thưởng", exact: true }).click();
  const table = page.getByRole("table", { name: "Giao dịch phần thưởng" });
  await expect(table.getByRole("columnheader", { name: "Mã giao dịch" })).toBeVisible();
  await page.getByRole("combobox", { name: "Tài nguyên" }).selectOption({ label: "Năng lượng" });
  await expect(table.getByText("TX-7813", { exact: true })).toBeVisible();
  await expect(table.getByText("TX-7814", { exact: true })).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Menu tài khoản" }).click();
  await page.getByRole("menuitem", { name: "Đăng xuất" }).click();
  await expect(page.getByRole("heading", { name: "Đăng nhập", exact: true })).toBeVisible();
});
