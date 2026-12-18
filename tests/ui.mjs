import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
mkdirSync('reports', { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4181, strictPort: true } })
const base = 'http://127.0.0.1:4181/'
let browser
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'msedge',
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  })
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  const errors = [],
    out = []
  page.on('pageerror', (err) => errors.push(err.message))
  context.on('request', (request) => {
    if (
      request.url().startsWith('http') &&
      (!request.url().startsWith(base) || request.method() !== 'GET')
    )
      out.push(request.url())
  })
  const click = (text) => page.getByText(text, { exact: true }).first().click()
  const seen = (text) => page.getByText(text, { exact: false }).first().waitFor()
  const cont = () => click('Continue')
  const state = () => page.evaluate(() => JSON.stringify(localStorage))
  await page.goto(base)
  await seen('Understand posture')
  await page.getByRole('link', { name: 'Mesa home' }).waitFor()
  assert.match(await page.title(), /Mesa$/)
  const manifest = await page.evaluate(async () => (await fetch('/manifest.webmanifest')).json())
  assert.equal(manifest.name, 'Mesa')
  assert.equal(manifest.short_name, 'Mesa')
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 360, 375, 390, 430, 530, 600, 740, 768, 820, 1024, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'Overflow at ' + width,
    )
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await page.reload()
  await click('Guided questions')
  await click('Sudden weakness, facial drooping or trouble speaking')
  await seen('Seek emergency help now')
  assert.equal(await page.getByText('Continue').isDisabled(), true)
  await click('Loss of a skill the person used to have')
  await seen('Seek prompt medical advice')
  await cont()
  await click('1–4 years')
  await cont()
  await click('Left arm or hand')
  await click('Unsure')
  assert.equal(
    await page.getByRole('button', { name: 'Left arm or hand' }).getAttribute('aria-pressed'),
    'false',
  )
  await click('Left leg or foot')
  await click('Right leg or foot')
  await cont()
  await click('Legs often cross or pull together')
  await cont()
  assert.equal(await page.getByText('In adulthood').count(), 0)
  await click('Later in the first year')
  await cont()
  await click('Most days')
  await cont()
  await page.getByRole('textbox').fill('Review next visit')
  await click('View observations')
  await seen('Both legs')
  await seen('Losing a skill is a reason')
  assert.equal(await state(), '{}')
  await click('Save check-in')
  await seen('Saved to history')
  await page.reload()
  await click('History')
  await click('Both legs')
  await seen('Review next visit')
  await click('Delete check-in')
  await click('Cancel')
  await seen('Review next visit')
  await click('Delete check-in')
  await click('Delete')
  await seen('No saved check-ins yet')
  assert.equal(await state(), '{}')
  console.log(
    'PASS: responsive, offline reload, emergency, questions, consent to save, persistence, deletion',
  )
  await click('Home')
  await click('Photo analysis')
  await click('Try an example photo')
  await click('Analyse photo')
  await seen('One elbow looks more bent')
  assert.equal(await page.locator('.photo-preview svg circle').count(), 12)
  assert.equal(await page.getByText('Save check-in').count(), 0)
  await click('New photo')
  const upload = page.getByLabel('Photo library')
  await upload.setInputFiles('public/icon-192.png')
  assert.equal(await page.getByText('Analyse photo').isDisabled(), true)
  await page.getByRole('checkbox').check()
  await click('Analyse photo')
  await seen('No clear pose')
  await click('Discard photo')
  await upload.setInputFiles('public/example.webp')
  await page.getByRole('checkbox').check()
  await click('Analyse photo')
  await seen('One elbow looks more bent')
  await click('Save check-in')
  const data = await state()
  assert.doesNotMatch(data, /image\/jpeg|base64|landmarks|segments|visibility/)
  assert.ok(data.length < 1800 && data.includes('Elbows'))
  await click('History')
  await click('Clear history')
  await click('Clear all')
  await seen('No saved check-ins yet')
  console.log(
    'PASS: offline model, demo, photo consent, empty image, file upload, text-only storage',
  )
  await click('Home')
  await click('Photo analysis')
  await click('Take a photo')
  await click('Capture')
  await seen('Check your photo')
  await click('Discard photo')
  await click('Learn')
  await click('When can CP occur?')
  await seen('Before or around birth')
  await click('Devices')
  await seen('Future work')
  await page.getByLabel('Help and privacy').click()
  await seen('Photos and privacy')
  assert.deepEqual(errors, [])
  assert.deepEqual(out, [])
  console.log('PASS: simulated camera, resources, devices, help, no outbound data')
} finally {
  await browser?.close()
  await server.close()
}
