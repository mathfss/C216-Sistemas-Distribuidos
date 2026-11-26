import { expect, test } from "@playwright/test";

test("abre a aplicação e mostra o cabeçalho", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "TaskFlow" })).toBeVisible();
});
