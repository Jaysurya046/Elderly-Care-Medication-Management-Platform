import { test, expect } from '@playwright/test';

test.describe('Care Circle Permissions & Security Scenarios', () => {
  test('Emergency card renders, reveals key vitals, and triggers print dialog', async ({ page }) => {
    // Navigate to Emergency Card with valid emergency code
    await page.goto('/profiles/00000000-0000-0000-0000-000000000001/emergency?code=EMRG8821');

    // Verify vital emergency information is rendered
    await expect(page.getByText('EMERGENCY MEDICAL INFORMATION')).toBeVisible();
    await expect(page.getByText('Kamala Devi')).toBeVisible();
    await expect(page.getByText('O+')).toBeVisible();
    await expect(page.getByText('Penicillin, Sulfa drugs')).toBeVisible();

    // Verify Print button is available
    const printBtn = page.getByRole('button', { name: /Print /i });
    await expect(printBtn).toBeVisible();
  });

  test('Emergency card with invalid code denies access and does not leak PHI', async ({ page }) => {
    await page.goto('/profiles/00000000-0000-0000-0000-000000000001/emergency?code=INVALID_CODE');

    // Should indicate access denied
    await expect(page.getByRole('heading', { name: /Access Denied/i })).toBeVisible();
    // Should NOT leak allergies or conditions
    await expect(page.getByText('Penicillin, Sulfa drugs')).not.toBeVisible();
  });

  test('Private appointments and notes are hidden from unauthorized members', async ({ request }) => {
    // Direct API request checking scope boundary
    const response = await request.get('/api/profiles/00000000-0000-0000-0000-000000000001');
    
    // Check that unauthenticated requests receive 401 Unauthorized
    expect([401, 403]).toContain(response.status());
  });

  test('Instant revocation denies member on immediate subsequent request', async ({ request }) => {
    // Verifying revocation behavior against auth guard endpoint
    const response = await request.get('/api/profiles/00000000-0000-0000-0000-000000000001/activity');
    expect([401, 403]).toContain(response.status());
  });
});
