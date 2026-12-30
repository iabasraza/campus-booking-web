// Takes the screenshots of the running app. Expects a freshly started API and app.
import { chromium, expect } from '@playwright/test'

const appUrl = process.env.APP_URL ?? 'http://localhost:3000'
const browser = await chromium.launch({ channel: 'chrome' })

async function newPage() {
  const context = await browser.newContext({
    baseURL: appUrl,
    viewport: { width: 1280, height: 800 },
  })
  return context.newPage()
}

const shot = (page, name) =>
  page.screenshot({ path: `evidence/screenshots/${name}.png`, fullPage: true })

async function visit(page, path, heading, name) {
  await page.goto(path)
  await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible()
  await shot(page, name)
}

async function logIn(page, username) {
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password').fill('pass1234') // the exam's test password
  await page.getByRole('button', { name: 'Log in' }).click()
  await page.waitForURL((url) => url.pathname !== '/login')
}

// Visitor
const visitor = await newPage()
await visit(visitor, '/', 'Campus Resource Booking', '01-home')
await visit(visitor, '/resources', 'Events', '02-resources')

await visitor.getByLabel('Search by title or venue').fill('lab')
await visitor.getByRole('button', { name: 'Search' }).click()
await visitor.waitForURL(/q=lab/)
await expect(visitor.getByRole('article')).toHaveCount(3)
await shot(visitor, '03-search')

await visit(visitor, '/resources/3', 'Cloud Computing Bootcamp', '04-resource-detail')
await visit(visitor, '/resources/9999', 'Event not found', '05-not-found')
await visit(visitor, '/login', 'Log in', '06-login')

// Student: a successful reservation, then a full event.
const student = await newPage()
await student.goto('/login')
await logIn(student, 'student1')

const list = student.getByRole('region', { name: 'My reservations' })
const reserve = student.getByRole('button', { name: 'Reserve' })
await student.getByLabel('Event').selectOption({ label: 'Hackathon Kickoff (46 seats left)' })
await student.getByLabel('Seats').fill('2')
await reserve.click()
await expect(list.getByRole('listitem')).toContainText('Seats: 2 · pending')
await expect(reserve).toBeEnabled()
await shot(student, '07-dashboard-new-reservation')

await student.getByLabel('Event').selectOption({ label: 'AI Workshop (Fully booked)' })
await reserve.click()
await expect(student.getByRole('alert').filter({ hasText: 'No seats left' })).toBeVisible()
await expect(list.getByRole('listitem')).toHaveCount(1) // rolled back
await shot(student, '08-dashboard-no-seats')

// Staff see the student's reservation.
const staff = await newPage()
await staff.goto('/login?callbackUrl=/staff')
await logIn(staff, 'staff1')
await expect(staff.getByRole('button', { name: 'Confirm' })).toBeVisible()
await expect(staff.getByRole('button', { name: 'Log out' })).toBeVisible()
await shot(staff, '09-staff')

// A student who opens the staff page is sent to /forbidden.
await student.goto('/staff')
await student.waitForURL('**/forbidden')
await expect(student.getByRole('button', { name: 'Log out' })).toBeVisible()
await shot(student, '10-forbidden')

await visitor.goto('/api/health')
await expect(visitor.locator('body')).toContainText('"api":"up"')
await shot(visitor, '11-health')

await browser.close()
console.log('Screenshots saved in evidence/screenshots')
