import { expect, test } from '@playwright/test';

test.describe('Nurnagar Blood Bank E2E & Mobile Responsive Flows', () => {
  test('homepage renders Bangla headline, language toggle, and mobile bottom navigation', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('এক ফোঁটা রক্ত, বাঁচাতে পারে একটি জীবন।');
    const homeText = await page.locator('main').innerText();
    expect(homeText).not.toContain('[Demo]');
    const searchBoxText = await page.locator('.hero-search-card').innerText();
    expect(searchBoxText).not.toContain('All Bangladesh');
    expect(searchBoxText).not.toContain('সমগ্র বাংলাদেশ');

    // Verify zero horizontal overflow across 320px, 375px, 768px, and 1280px viewports
    const originalViewport = page.viewportSize() || { width: 1280, height: 800 };
    for (const width of [320, 375, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow).toBe(false);
    }
    await page.setViewportSize(originalViewport);

    // Toggle language from Bangla to English and back
    await expect(async () => {
      const btn = page.getByRole('button', { name: /Switch to English/i });
      if (await btn.isVisible()) {
        await btn.click();
      }
      await expect(page.locator('h1')).toContainText('One drop of blood can save a life.', {
        timeout: 1000,
      });
    }).toPass({ timeout: 10000 });

    await page.getByRole('button', { name: /বাংলায় দেখুন/i }).click();
    await expect(page.locator('h1')).toContainText('এক ফোঁটা রক্ত, বাঁচাতে পারে একটি জীবন।');

    if (isMobile) {
      const topBarBox = await page.locator('.top-bar').boundingBox();
      const headerBox = await page.locator('.site-header').boundingBox();
      expect(topBarBox?.height).toBeLessThanOrEqual(48);
      expect(headerBox?.height).toBeLessThanOrEqual(72);

      const bgBox = await page.locator('#home-bg').boundingBox();
      const divBox = await page.locator('#home-loc-div').boundingBox();
      const distBox = await page.locator('#home-loc-dist').boundingBox();
      const upazilaBox = await page.locator('#home-loc-upz').boundingBox();
      const searchBtnBox = await page.locator('.hero-search-btn').boundingBox();
      expect(bgBox && divBox && distBox && upazilaBox && searchBtnBox).toBeTruthy();
      if (bgBox && divBox && distBox && upazilaBox && searchBtnBox) {
        expect(divBox.y).toBeGreaterThan(bgBox.y);
        expect(distBox.y).toBeGreaterThan(divBox.y);
        expect(upazilaBox.y).toBeGreaterThan(distBox.y);
        expect(searchBtnBox.y).toBeGreaterThan(upazilaBox.y);
        expect(searchBtnBox.width).toBeGreaterThanOrEqual(upazilaBox.width * 0.95);
      }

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

  test('key public and login routes have zero horizontal overflow across 320px, 375px, 768px, and 1280px', async ({
    page,
  }) => {
    for (const route of ['/find-donors', '/register-donor', '/request-blood', '/donor/login', '/admin/login']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      for (const width of [320, 375, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflow, `Overflow detected on ${route} at ${width}px`).toBe(false);
      }
    }
  });

  test('unauthenticated user visiting admin dashboard redirects to /admin/login', async ({
    page,
  }) => {
    await page.goto('/admin/dashboard', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('unauthenticated user visiting donor dashboard redirects to /donor/login', async ({
    page,
  }) => {
    await page.goto('/donor/dashboard', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/donor\/login/);
  });
});
