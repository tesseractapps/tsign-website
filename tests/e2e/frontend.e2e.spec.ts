import { test, expect } from '@playwright/test'

test.describe('Frontend', () => {
  test('home page renders the hero', async ({ page }) => {
    await page.goto('http://localhost:3000')
    await expect(page).toHaveTitle(/T sign/)
    await expect(page.locator('h1').first()).toBeVisible()
  })

  test('pricing page shows trial and buy buttons', async ({ page }) => {
    await page.goto('http://localhost:3000/pricing')
    await expect(page.getByRole('button', { name: /free trial/i }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: /buy now/i }).first()).toBeVisible()
  })
})
