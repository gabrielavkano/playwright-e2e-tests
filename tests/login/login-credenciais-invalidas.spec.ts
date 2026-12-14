import { test, expect } from '@playwright/test';

test.use({
  viewport: { width: 1600, height: 1200 },
});

test('test', async ({ page }) => {
  await page.goto('https://automationexercise.com/');
  await expect('Automation Exercise').toBeVisible();
});