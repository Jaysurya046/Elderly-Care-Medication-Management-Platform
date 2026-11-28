import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Sign in as primary elder (Kamala Devi) using real authentication credentials against /login and /api/auth/signin.
 */
async function signInAsKamala(page: Page) {
  await page.goto('/login');
  await page.fill('#email', 'kamala@eldercare.demo');
  await page.fill('#password', 'Password123!');
  await page.click('button[type="submit"]');
  // Wait until redirect completes to dashboard or senior mode after /api/auth/signin response
  await page.waitForURL(/\/(dashboard|senior)/, { timeout: 15000, waitUntil: 'domcontentloaded' });
}

test.describe('WCAG 2.2 AA Accessibility Audits', () => {
  test('Senior Mode has zero critical or serious accessibility violations', async ({ page }) => {
    // Authenticate first so middleware allows access to Senior Mode
    await signInAsKamala(page);
    await page.goto('/senior');
    await page.waitForSelector('header h1', { state: 'visible', timeout: 10000 });
    await expect(page.getByText(/Loading your medication schedule/i)).toBeHidden({ timeout: 10000 });

    // Check initial Senior Mode accessibility with axe
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    const criticalOrSerious = accessibilityScanResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );

    expect(criticalOrSerious).toEqual([]);
  });

  test('Senior Mode with high-contrast mode passes contrast requirements', async ({ page }) => {
    // Authenticate first
    await signInAsKamala(page);
    await page.goto('/senior');
    await page.waitForSelector('header h1', { state: 'visible', timeout: 10000 });
    await expect(page.getByText(/Loading your medication schedule/i)).toBeHidden({ timeout: 10000 });

    const highContrastToggle = page.getByRole('button', { name: /high contrast|black & white/i });
    if (await highContrastToggle.isVisible()) {
      await highContrastToggle.click();
    }

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2aa'])
      .analyze();

    const criticalViolations = accessibilityScanResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );

    expect(criticalViolations).toEqual([]);
  });

  test('Emergency Card page has zero critical or serious violations', async ({ page }) => {
    // Demo profile emergency card with valid emergency code (exempted from middleware)
    await page.goto('/profiles/00000000-0000-0000-0000-000000000001/emergency?code=EMRG8821');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const criticalOrSerious = accessibilityScanResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );

    expect(criticalOrSerious).toEqual([]);
  });

  test('Care Circle Dashboard has zero critical or serious violations', async ({ page }) => {
    // Authenticate first so middleware allows access to Dashboard
    await signInAsKamala(page);
    await page.goto('/dashboard');
    await page.waitForSelector('h1', { state: 'visible', timeout: 10000 });

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const criticalOrSerious = accessibilityScanResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );

    expect(criticalOrSerious).toEqual([]);
  });

  test('Login page has zero critical or serious accessibility violations', async ({ page }) => {
    await page.goto('/login');
    await page.waitForSelector('h1', { state: 'visible', timeout: 10000 });

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    const criticalOrSerious = accessibilityScanResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );

    expect(criticalOrSerious).toEqual([]);
  });
});
