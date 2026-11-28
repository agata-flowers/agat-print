import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";

const tinyPng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAD0lEQVR4nGP4z8DAwMAAAAYAAf9Wl2QAAAAASUVORK5CYII=",
  "base64",
);
const validPortrait = resolve(
  process.cwd(),
  "public/stage17-5/main-service-0.png",
);

async function chooseAndUpload(page: Page, profile = "3x4") {
  await page.goto("/marketplace/service/id-photo?lang=ru");
  await page.locator(`[data-photo-profile="${profile}"]`).click();
  if (profile === "visa") {
    await page.getByLabel("Поиск страны").fill("США");
    await page.getByRole("button", { name: /США/ }).click();
  }
  await page
    .locator('.photo-upload-grid input[type="file"]')
    .first()
    .setInputFiles(validPortrait);
  await expect(page.getByText("Локальный предпросмотр готов")).toBeVisible();
}

async function approvePhoto(page: Page) {
  await page
    .getByRole("button", { name: "Начать демонстрационную обработку" })
    .click();
  await expect(page).toHaveURL(/photo-services\/processing/);
  await expect(page).toHaveURL(/photo-services\/review/, { timeout: 5_000 });
  await page.getByRole("button", { name: "Утвердить фотографию" }).click();
  await expect(page).toHaveURL(/photo-services\/package/);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/marketplace/?lang=ru");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
});

test("all seven photo formats use dedicated routes and browser navigation", async ({
  page,
}) => {
  await page.goto("/marketplace/service/id-photo?lang=ru");
  await expect(page.locator("[data-photo-profile]")).toHaveCount(7);
  const routes: Record<string, RegExp> = {
    "3x4": /photo-services\/upload/,
    visa: /photo-services\/visa/,
    "green-card": /photo-services\/upload/,
    "9x12": /photo-services\/upload/,
    "10x15": /photo-services\/upload/,
    "full-length": /photo-services\/custom/,
    custom: /photo-services\/custom/,
  };
  for (const [id, route] of Object.entries(routes)) {
    await page.locator(`[data-photo-profile="${id}"]`).click();
    await expect(page).toHaveURL(route);
    await page.goBack();
    await expect(page.locator("[data-photo-profile]")).toHaveCount(7);
  }
});

test("visa search, custom dimensions and profile restrictions are validated", async ({
  page,
}) => {
  await page.goto("/marketplace/photo-services?lang=ru");
  await page.locator('[data-photo-profile="visa"]').click();
  await page.getByLabel("Поиск страны").fill("Канада");
  await expect(page.locator(".photo-country-grid button")).toHaveCount(1);
  await page.getByRole("button", { name: /Канада/ }).click();
  await expect(
    page.getByText(/Недоступно для этого документного профиля/),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Мужской костюм с галстуком" }),
  ).toBeDisabled();

  await page.goto("/marketplace/photo-services?lang=ru");
  await page.locator('[data-photo-profile="custom"]').click();
  await page.getByLabel("Ширина, мм").fill("10");
  await page.getByLabel("Высота, мм").fill("50");
  await page.getByRole("button", { name: "Перейти к загрузке" }).click();
  await expect(page).toHaveURL(/photo-services\/custom/);
  await page.getByLabel("Ширина, мм").fill("40");
  await page.getByRole("button", { name: "Перейти к загрузке" }).click();
  await expect(page).toHaveURL(/photo-services\/upload/);
});

test("upload validation, attire, processing and approval create a configured service cart line", async ({
  page,
}) => {
  await page.goto("/marketplace/service/id-photo?lang=ru");
  await page.locator('[data-photo-profile="3x4"]').click();
  const input = page.locator('.photo-upload-grid input[type="file"]').first();
  await input.setInputFiles({
    name: "not-an-image.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("synthetic invalid file"),
  });
  await expect(page.getByRole("alert")).toContainText("JPEG, PNG и WebP");
  await input.setInputFiles({
    name: "portrait.png",
    mimeType: "image/png",
    buffer: tinyPng,
  });
  await expect(page.getByRole("alert")).toContainText("не менее 200×200 px");
  await input.setInputFiles(validPortrait);
  await page.getByRole("button", { name: "Женский деловой костюм" }).click();
  await expect(
    page.getByRole("button", { name: "Женский деловой костюм" }),
  ).toHaveAttribute("aria-pressed", "true");
  await approvePhoto(page);
  await page.getByRole("button", { name: /12 шт/ }).click();
  await page.getByText("Электронная версия").click();
  await page.getByRole("button", { name: "Положить в корзину" }).click();
  await expect(page).toHaveURL(/marketplace\/cart/);
  await expect(page.locator(".market-service-cart article")).toHaveCount(1);
  await expect(page.locator(".market-service-cart")).toContainText("Фото 3×4");
});

test("one-click checkout reaches deterministic studio assignment", async ({
  page,
}) => {
  await chooseAndUpload(page);
  await approvePhoto(page);
  await page.getByRole("button", { name: "Купить в один клик" }).click();
  await expect(page).toHaveURL(/marketplace\/checkout/);
  await page.getByRole("button", { name: "Подтвердить демо-заказ" }).click();
  await expect(page).toHaveURL(/photo-services\/assignment/);
  await expect(page.locator("[data-assignment-state=offered]")).toBeVisible();
  await page.getByRole("button", { name: "Симулировать отказ" }).click();
  await page.getByRole("button", { name: "Принять исполнителем" }).click();
  await expect(page.locator("[data-assignment-state=accepted]")).toBeVisible();
  await page.getByRole("button", { name: "Повторить" }).click();
  await page.getByRole("button", { name: "Симулировать тайм-аут" }).click();
  await page.getByRole("button", { name: "Принять исполнителем" }).click();
  await expect(page.locator("[data-assignment-state=accepted]")).toBeVisible();
});

test("camera denial, language switching and missing-photo recovery are explicit", async ({
  page,
  context,
}) => {
  await context.clearPermissions();
  await page.goto("/marketplace/service/id-photo?lang=ru");
  await page.locator('[data-photo-profile="3x4"]').click();
  await page.getByRole("button", { name: "Сделать фотографию" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Доступ к камере отклонён",
  );
  await page.getByRole("button", { name: "UZ", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Asl fotosuratni qo‘shing" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Add your original photo" }),
  ).toBeVisible();
  await page.goto("/marketplace/photo-services/review?lang=en");
  await expect(page).toHaveURL(
    /photo-services\/upload\?recovery=missing-photo/,
  );
  await expect(page.getByRole("status")).toContainText("After reload");
});

test("approved home composition and responsive widths remain unchanged", async ({
  page,
}) => {
  for (const width of [1280, 1366, 1440, 1920, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 950 });
    await page.goto("/marketplace/?lang=ru");
    await expect(page.locator(".market-hero")).toBeVisible();
    await expect(page.locator(".market-main-service-card")).toHaveCount(7);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("capture Stage 17.7 photo journey screenshots", async ({
  page,
}, testInfo) => {
  test.skip(process.env.CAPTURE_STAGE177_SCREENSHOTS !== "1");
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/marketplace/service/id-photo?lang=ru");
  await page.screenshot({
    path: testInfo.outputPath("stage17-7-formats-1440.png"),
    fullPage: false,
  });
  await page.locator('[data-photo-profile="visa"]').click();
  await page.screenshot({
    path: testInfo.outputPath("stage17-7-visa-1440.png"),
    fullPage: false,
  });
  await page.goBack();
  await page.locator('[data-photo-profile="3x4"]').click();
  await page
    .locator('.photo-upload-grid input[type="file"]')
    .first()
    .setInputFiles(validPortrait);
  await page.screenshot({
    path: testInfo.outputPath("stage17-7-upload-1440.png"),
    fullPage: false,
  });
  await approvePhoto(page);
  await page.screenshot({
    path: testInfo.outputPath("stage17-7-package-1440.png"),
    fullPage: false,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/marketplace/service/id-photo?lang=uz");
  await page.screenshot({
    path: testInfo.outputPath("stage17-7-formats-mobile.png"),
    fullPage: false,
  });
});
