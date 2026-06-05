import { expect, test, type Page } from "@playwright/test";

async function resetPlanner(page: Page) {
  await page.goto("/");
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
}

async function createTask(page: Page, title: string, category: "signal" | "noise" = "noise") {
  await page.getByLabel("Task title").fill(title);
  await page.getByLabel("Notes").fill(`${title} notes`);
  await page.getByLabel("Category").selectOption(category);
  await page.getByRole("button", { name: "Add task" }).click();
  await expect(section(page, category === "signal" ? "Active signals" : "Active noise")).toContainText(title);
}

function section(page: Page, name: string) {
  return page.getByRole("heading", { name }).locator("xpath=ancestor::section[1]");
}

test.describe("Signal Noise Planner", () => {
  test.beforeEach(async ({ page }) => {
    await resetPlanner(page);
  });

  test("primary navigation is keyboard reachable", async ({ page }) => {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to planner" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Today" })).toBeFocused();
  });

  test("creates three signals, prevents a fourth, then restores capacity", async ({ page }) => {
    await createTask(page, "Signal one", "signal");
    await createTask(page, "Signal two", "signal");
    await createTask(page, "Signal three", "signal");
    await page.getByLabel("Task title").fill("Signal four");
    await page.getByLabel("Notes").fill("Signal four notes");
    await page.getByLabel("Category").selectOption("signal");
    await page.getByRole("button", { name: "Add task" }).click();

    await expect(page.getByText("This day already has three active signal tasks")).toBeVisible();
    await page.getByRole("button", { name: "Change to noise" }).first().click();
    await page.getByRole("button", { name: "Add task" }).click();
    await expect(page.getByText("Signal four", { exact: true })).toBeVisible();
  });

  test("supports task edit, complete, reopen, recategorize, and delete flows", async ({ page }) => {
    await createTask(page, "Keyboard task", "signal");
    await page.getByRole("button", { name: "Edit" }).first().click();
    await page.getByRole("listitem").filter({ hasText: "Keyboard task" }).getByLabel("Task title").fill("Edited keyboard task");
    await page.getByRole("button", { name: "Save task" }).click();
    await expect(page.getByText("Edited keyboard task")).toBeVisible();

    await page.getByRole("button", { name: "Complete" }).first().click();
    await expect(section(page, "Completed review")).toContainText("Edited keyboard task");
    await page.getByRole("button", { name: "Reopen" }).first().click();
    await page.getByRole("button", { name: "Change to noise" }).first().click();
    await expect(section(page, "Active noise")).toContainText("Edited keyboard task");
    await page.getByRole("button", { name: "Delete" }).first().click();
    await expect(page.getByText("Edited keyboard task")).toHaveCount(0);
  });

  test("creates noise by default and manages it without altering signals", async ({ page }) => {
    await createTask(page, "Primary signal", "signal");
    await createTask(page, "Default noise");
    await expect(section(page, "Active noise")).toContainText("Default noise");
    await section(page, "Active noise").getByRole("button", { name: "Complete" }).click();
    await expect(section(page, "Active signals")).toContainText("Primary signal");
    await section(page, "Completed review").getByRole("button", { name: "Reopen" }).click();
    await section(page, "Active noise").getByRole("button", { name: "Delete" }).click();
    await expect(section(page, "Active signals")).toContainText("Primary signal");
  });

  test("keeps signal, noise, and completed regions usable without horizontal overflow", async ({ page }) => {
    await createTask(page, "Signal with a very long title that should wrap inside the available width without pushing controls off screen", "signal");
    await createTask(page, "Noise with a very long title that should wrap inside the available width without pushing controls off screen");
    await section(page, "Active noise").getByRole("button", { name: "Complete" }).click();

    await expect(page.getByRole("heading", { name: "Active signals" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Active noise" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Completed review" })).toBeVisible();
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(hasOverflow).toBe(false);
  });

  test("manages goals and shows active goals on Today", async ({ page }) => {
    await page.getByRole("link", { name: "Goals" }).click();
    await page.getByLabel("Goal title").fill("Ship focused work");
    await page.getByLabel("Description").fill("Make signals visible.");
    await page.getByRole("button", { name: "Add goal" }).click();
    await page.getByRole("link", { name: "Today" }).click();
    await expect(section(page, "Active goals")).toContainText("Ship focused work");

    await page.getByRole("link", { name: "Goals" }).click();
    await page.getByRole("button", { name: "Edit" }).click();
    await section(page, "Active goals").getByRole("listitem").first().getByLabel("Goal title").fill("Ship focused work daily");
    await page.getByRole("button", { name: "Save goal" }).click();
    await page.getByRole("button", { name: "Complete" }).click();
    await expect(section(page, "Completed goals")).toContainText("Ship focused work daily");
    await page.getByRole("button", { name: "Reopen" }).click();
    await page.getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("Ship focused work daily")).toHaveCount(0);
  });

  test("manages impediments and shows active impediments on Today", async ({ page }) => {
    await page.getByRole("link", { name: "Impediments" }).click();
    await page.getByLabel("Impediment title").fill("Waiting on review");
    await page.getByLabel("Description").fill("Needs a decision.");
    await page.getByRole("button", { name: "Add impediment" }).click();
    await page.getByRole("link", { name: "Today" }).click();
    await expect(section(page, "Active impediments")).toContainText("Waiting on review");

    await page.getByRole("link", { name: "Impediments" }).click();
    await page.getByRole("button", { name: "Edit" }).click();
    await section(page, "Active impediments").getByRole("listitem").first().getByLabel("Impediment title").fill("Waiting on design review");
    await page.getByRole("button", { name: "Save impediment" }).click();
    await page.getByRole("button", { name: "Resolve" }).click();
    await expect(section(page, "Resolved impediments")).toContainText("Waiting on design review");
    await page.getByRole("button", { name: "Reopen" }).click();
    await page.getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("Waiting on design review")).toHaveCount(0);
  });
});

export { createTask, resetPlanner };