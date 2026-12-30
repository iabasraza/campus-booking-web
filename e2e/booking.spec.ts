import { expect, test } from '@playwright/test'

test('a student logs in, reserves seats and sees the reservation in the list', async ({ page }) => {
  // The dashboard is protected, so this goes through the login page.
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fdashboard/)
  await page.getByLabel('Username').fill('student1')
  await page.getByLabel('Password').fill('pass1234')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page).toHaveURL('/dashboard')

  const list = page.getByRole('region', { name: 'My reservations' })
  await expect(list.getByText('You have no reservations yet.')).toBeVisible()

  await page.getByLabel('Event').selectOption({ label: 'Cloud Computing Bootcamp (25 seats left)' })
  await page.getByLabel('Seats').fill('2')
  await page.getByRole('button', { name: 'Reserve' }).click()

  // "pending" is the saved status; the temporary row says "Saving…" instead.
  const row = list.getByRole('listitem').filter({ hasText: 'Cloud Computing Bootcamp' })
  await expect(row).toContainText('Seats: 2 · pending')

  // Still there after a reload, so the server really has it.
  await page.reload()
  await expect(row).toContainText('Seats: 2 · pending')
})
