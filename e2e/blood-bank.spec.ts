import { expect, test } from '@playwright/test';

test.describe('Nurnagar Blood Bank E2E & Mobile Responsive Flows', () => {
  test('homepage renders Bangla headline, language toggle, and mobile bottom navigation', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('এক ফোঁটা রক্ত, বাঁচাতে পারে একটি জীবন।');

    // Toggle language from Bangla to English and back
    const langBtn = page.getByRole('button', { name: /Switch to English/i });
    await langBtn.click();
    await expect(page.locator('h1')).toContainText('One drop of blood can save a life.');

    await page.getByRole('button', { name: /বাংলায় দেখুন/i }).click();
    await expect(page.locator('h1')).toContainText('এক ফোঁটা রক্ত, বাঁচাতে পারে একটি জীবন।');

    if (isMobile) {
      const topBarBox = await page.locator('.top-bar').boundingBox();
      const headerBox = await page.locator('.site-header').boundingBox();
      expect(topBarBox?.height).toBeLessThanOrEqual(48);
      expect(headerBox?.height).toBeLessThanOrEqual(72);

      const bottomNav = page.locator('.mobile-bottom-nav');
      await expect(bottomNav).toBeVisible();
      const box = await bottomNav.locator('a').first().boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(48);
    }
  });

  test('public donor search page shows no raw phone numbers in search list', async ({
    page,
  }) => {
    await page.goto('/find-donors');
    await expect(page.locator('h1')).toContainText(/রক্তদাতা খুঁজুন|Find Donor/);
    const bodyText = await page.locator('main').innerText();
    expect(bodyText).not.toMatch(/\+8801[3-9]\d{8}/);
  });

  test('donor registration form validates Bangladesh mobile format and consent', async ({
    page,
  }) => {
    await page.goto('/register-donor');
    await page.fill('#reg-fullname', 'Test Donor');
    await page.fill('#reg-phone', '12345');
    await page.locator('#reg-phone').blur();
    await expect(page.locator('.form-error').first()).toBeVisible();
  });

  test('blood request page renders all required inputs', async ({ page }) => {
    await page.goto('/request-blood');
    await expect(page.locator('#rb-patient')).toBeVisible();
    await expect(page.locator('#rb-hospital')).toBeVisible();
    await expect(page.locator('#rb-urgency')).toBeVisible();
  });

  test('unauthenticated user visiting admin dashboard redirects to /admin/login', async ({
    page,
  }) => {
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('unauthenticated user visiting donor dashboard redirects to /donor/login', async ({
    page,
  }) => {
    await page.goto('/donor/dashboard');
    await expect(page).toHaveURL(/\/donor\/login/);
  });
});
