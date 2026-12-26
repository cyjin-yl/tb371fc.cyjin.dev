import { strict as assert } from 'node:assert'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'

const root = resolve('dist')
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain' }
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname
  const file = resolve(root, '.' + path + (path.endsWith('/') ? 'index.html' : ''))
  if (!file.startsWith(root + sep) || !(extname(file) in mime)) return res.writeHead(404).end()
  try {
    const body = await readFile(file)
    res.writeHead(200, { 'Content-Type': mime[extname(file)] + '; charset=utf-8' }).end(body)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((done) => server.listen(0, '127.0.0.1', done))
const origin = 'http://127.0.0.1:' + server.address().port
const errors = []
const links = new Set()
let browser
try {
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
  const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'] })
  page.on('pageerror', (e) => errors.push(e.stack))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('response', (r) => {
    if (!r.ok()) errors.push(r.status() + ' ' + r.url())
  })
  for (const width of [1360, 390]) {
    await page.setViewportSize({ width, height: 900 })
    for (const lang of ['/', '/en/'])
      for (const path of ['', 'hardware/', 'install/', 'linux/', 'macos/']) {
        const route = lang + path
        await page.goto(origin + route)
        const result = await page.evaluate(() => ({
          title: document.querySelector('h1')?.innerText,
          active: document.querySelector('nav [aria-current]')?.pathname,
          language: document.documentElement.lang,
          links: [...document.links].map((a) => a.href),
          broken: [...document.querySelectorAll('aside a')]
            .filter((a) => !document.querySelector(a.hash))
            .map((a) => a.hash),
          overflow: document.documentElement.scrollWidth - innerWidth,
          panels: [...document.querySelectorAll('tb-panel')].every(
            (el) => el.matches(':defined') && el.classList.contains('bg-background'),
          ),
        }))
        console.log(width, route, result.title)
        assert.deepEqual(errors, [])
        assert.ok(result.title && result.panels, JSON.stringify(result))
        assert.equal(result.active, route)
        assert.equal(result.language, lang === '/' ? 'zh-CN' : 'en')
        assert.deepEqual(result.broken, [])
        assert.equal(result.overflow, 0)
        for (const url of result.links) if (new URL(url).origin === origin) links.add(url.split('#')[0])
        if (!path) {
          const lens = page.locator('tb-lens')
          await lens.waitFor({ state: 'visible' })
          await page
            .waitForFunction(
              () => document.querySelector('tb-lens')?.dataset.materialQuality === 'self-optical',
              null,
              { timeout: 6000 },
            )
            .catch(async (e) => {
              console.error(
                await lens.evaluate((el) => ({
                  data: { ...el.dataset },
                  style: getComputedStyle(el).color,
                })),
              )
              throw e
            })
          assert.match(await lens.evaluate((el) => getComputedStyle(el).backgroundImage), /url\(/)
          if (process.env.SHOTS)
            await page.screenshot({
              path: process.env.SHOTS + '/' + width + '-' + result.language + '.png',
            })
          await page.locator('.language').click()
          assert.equal(new URL(page.url()).pathname, lang === '/' ? '/en/' : '/')
        }
        if (path === 'install/') {
          for (const block of await page.locator('pre code.language-sh').allTextContents()) {
            execFileSync('bash', ['-n'], { input: block })
          }
          const copy = page.locator('tb-action').first()
          await copy.click()
          await page.waitForFunction(() =>
            /Copied|已复制/.test(document.querySelector('tb-action')?.textContent),
          )
          assert.equal(
            await page.evaluate(() => navigator.clipboard.readText()),
            await page.locator('pre code').first().textContent(),
          )
        }
      }
  }
  await page.goto(origin + '/404.html')
  for (const [language, path] of [['zh-CN', '/'], ['en', '/en/']]) {
    const home = page.locator('a[hreflang="' + language + '"]')
    assert.equal(await home.getAttribute('href'), path)
    await home.click()
    assert.equal(new URL(page.url()).pathname, path)
    assert.equal(await page.locator('html').getAttribute('lang'), language)
    await page.goBack()
  }
  for (const url of links) assert.equal((await fetch(url)).status, 200, url)
  assert.deepEqual(errors, [])
  console.log(links.size, 'local targets, 20 page checks, self-optical glass, language and clipboard OK')
} finally {
  await browser?.close()
  server.close()
}
