// Turns evidence/tests.txt into evidence/tests.png: the same text in a plain monospace page.
import { readFileSync } from 'node:fs'
import { stripVTControlCharacters } from 'node:util'
import { chromium } from '@playwright/test'

const output = stripVTControlCharacters(readFileSync('evidence/tests.txt', 'utf8'))

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1000, height: 200 } })
await page.setContent(`
  <body style="margin:24px;background:#fff;color:#000">
    <p style="font:14px sans-serif">Output of npm test (rendered from evidence/tests.txt)</p>
    <pre style="font:13px/1.45 Menlo,monospace;white-space:pre-wrap"></pre>
  </body>`)
// textContent: the output is shown as text, never read as HTML.
await page.locator('pre').evaluate((pre, text) => (pre.textContent = text), output)
await page.screenshot({ path: 'evidence/tests.png', fullPage: true })
await browser.close()
