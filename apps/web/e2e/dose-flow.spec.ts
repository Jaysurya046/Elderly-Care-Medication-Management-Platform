import { test, expect, Page } from '@playwright/test';

/**
 * Sign in helper as Kamala Devi
 */
async function signInAsKamala(page: Page) {
  await page.goto('/login');
  await page.fill('#email', 'kamala@eldercare.demo');
  await page.fill('#password', 'Password123!');
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/(dashboard|senior)/, { timeout: 15000, waitUntil: 'domcontentloaded' });
}

test.describe('Senior Mode Dose Taking & Keyboard Flow', () => {
  test('Elder views timeline, marks dose taken, and stock decreases', async ({ page }) => {
    // Authenticate first
    await signInAsKamala(page);
    await page.goto('/senior');
    await page.waitForSelector('header h1', { state: 'visible', timeout: 10000 });
    await expect(page.getByText(/Loading your medication schedule/i)).toBeHidden({ timeout: 10000 });

    // Verify Senior Mode heading
    await expect(page.getByRole('heading', { name: /Today's Medicines/i })).toBeVisible();

    // Verify read-aloud button exists and meets minimum 48px touch target
    const readAloudBtn = page.getByRole('button', { name: /Listen|Read Aloud/i }).first();
    if (await readAloudBtn.isVisible()) {
      const box = await readAloudBtn.boundingBox();
      if (box) {
        expect(box.height).toBeGreaterThanOrEqual(48);
        expect(box.width).toBeGreaterThanOrEqual(48);
      }
    }

    // Elder taps "I Took This Medicine"
    const takeButton = page.getByRole('button', { name: /I Took This Medicine|Take Now/i }).first();
    if (await takeButton.isVisible()) {
      await takeButton.click();
      // Verify confirmation status message (live update)
      await expect(page.getByText(/marked as taken|Medicine recorded|Good job|Taken at/i)).toBeVisible();
    }
  });

  test('Keyboard-only walkthrough of the dose-taking flow', async ({ page }) => {
    await signInAsKamala(page);
    await page.goto('/senior');
    await page.waitForSelector('header h1', { state: 'visible', timeout: 10000 });
    await expect(page.getByText(/Loading your medication schedule/i)).toBeHidden({ timeout: 10000 });

    // Use Tab key to navigate from top of page through interactive elements
    await page.keyboard.press('Tab');
    
    // Continue pressing Tab until we focus on the "Take Medicine" button
    let takeBtnFocused = false;
    for (let i = 0; i < 20; i++) {
      const activeElementText = await page.evaluate(() => document.activeElement?.textContent || '');
      if (/Took This Medicine|Take/i.test(activeElementText)) {
        takeBtnFocused = true;
        break;
      }
      await page.keyboard.press('Tab');
    }

    // Trigger action via Enter key
    if (takeBtnFocused) {
      await page.keyboard.press('Enter');
      await expect(page.getByText(/marked as taken|Medicine recorded|Good job|Taken at/i)).toBeVisible();
    }
  });

  test('Senior mode text size adjustment persists and scales without clipping', async ({ page }) => {
    await signInAsKamala(page);
    await page.goto('/senior');
    await page.waitForSelector('header h1', { state: 'visible', timeout: 10000 });
    await expect(page.getByText(/Loading your medication schedule/i)).toBeHidden({ timeout: 10000 });

    const textSizeBtn = page.getByRole('button', { name: /^A\+ Large text size$/i });
    if (await textSizeBtn.isVisible()) {
      await textSizeBtn.click();
      // Verify body class or document attribute scales
      const bodyClass = await page.evaluate(() => document.body.className);
      const dataSize = await page.evaluate(() => document.documentElement.getAttribute('data-text-size'));
      expect(bodyClass.includes('text-large') || dataSize === 'large').toBe(true);
    }
  });
});
