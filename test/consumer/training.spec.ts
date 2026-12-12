import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context, baseURL }) => {
  await context.route(url => url.origin !== baseURL, route => route.abort());
});

test("serves host-owned training routes and no sample catalog", async ({ request }) => {
  const lesson = await request.get("/training/prepare");
  expect(lesson.status()).toBe(200);
  expect(await lesson.text()).toMatch(/<h1[^>]*>.*Create the page.*<\/h1>/);
  expect((await request.get("/training/missing")).status()).toBe(404);
  expect((await request.get("/courses")).status()).toBe(404);
});

test("keeps the last code step reachable when jumping to the end of a short lesson", async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 1920, height: 1200 });
  await page.goto("/training/prepare");
  const saved = page.locator("#course-checkpoint-file-saved");
  await page.getByRole("button", { name: /^Course parameters/ }).click();
  await expect(page.getByRole("textbox", { name: "Team name" })).toBeVisible();
  await page.getByRole("button", { name: /^Course parameters/ }).click();
  await expect(page.getByRole("textbox", { name: "Team name" })).toBeHidden();
  await saved.evaluate(element => element.focus({ preventScroll: true }));
  await page.keyboard.press("Space");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("training-progress:welcome-lab"))).toContain("file-saved");

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const panel = page.getByRole(isMobile ? "dialog" : "navigation", { name: "Project files", exact: true });
  if (isMobile) {
    await panel.getByRole("button", { name: "Project files", exact: true }).click();
    await panel.getByText("index.html", { exact: true }).click();
  }
  await expect(panel.locator("pre")).toContainText("<h1>Welcome Blue</h1>");
  if (!isMobile) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(panel.getByText("Scroll to a code step to inspect the project.")).toBeVisible();
  }
});

test("reads the packed course, personalizes code and resumes after reload", { tag: "@dev" }, async ({ page, baseURL }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error" || /hydration|failed to load icon/i.test(message.text())) {
      errors.push(message.text());
    }
  });
  page.on("request", request => {
    const { origin } = new URL(request.url());
    if (origin !== baseURL) errors.push(`Unexpected external request to ${origin}`);
  });

  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "Open training" }).click();
  await expect(page.locator("h1")).toHaveText("Build a welcome page");
  await page.getByRole("link", { name: "Start course", exact: true }).click();
  await expect(page).toHaveURL(/\/training\/prepare$/);
  await expect(page.locator("h1")).toHaveText("Create the page");
  // The overview exposes the same controls. Wait for the lesson to be interactive.
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /^Course parameters/ }).click();
  await page.getByRole("textbox", { name: "Team name" }).fill("Indigo");
  await expect(page.getByText("Welcome Indigo to the workshop.")).toBeVisible();
  await expect(page.locator("[data-course-code-step] pre")).toContainText("<h1>Welcome Indigo</h1>");
  const saved = page.locator("#course-checkpoint-file-saved");
  await saved.check();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("training-progress:welcome-lab"))).toContain("file-saved");
  await page.reload();
  await expect(saved).toBeChecked();
  await expect(page.getByText("Welcome Indigo to the workshop.")).toBeVisible();

  await page.getByRole("link", { name: "Build a welcome page", exact: true }).click();
  await page.getByRole("link", { name: "Continue course" }).click();
  await expect(page).toHaveURL(/\/training\/verify$/);
  await expect(page.getByText(/Look for the heading “Welcome Indigo”/)).toBeVisible();
  await page.locator("#course-checkpoint-heading-checked").check();
  await page.goto("/training");
  await expect(page.getByRole("link", { name: "Review course" })).toBeVisible();
  expect(errors).toEqual([]);
});
