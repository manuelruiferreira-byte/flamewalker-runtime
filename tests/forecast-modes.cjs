const assert = require('node:assert/strict')
const { chromium } = require('@playwright/test')
const path = require('node:path')

async function test() {
  const browser = await chromium.launch({executablePath:process.env.ACE_CHROMIUM_PATH})
  try {
    for (const width of [390, 1280]) {
      const page = await browser.newPage({viewport:{width,height:844}})
      page.setDefaultTimeout(5000)
      const errors = []
      page.on('pageerror', err => errors.push(err.message))
      await page.route('**/*', route => {
        const name = new URL(route.request().url()).pathname.slice(1)
        if (!['ace-cluster-forecast-signals.html','ace-cluster-forecast-signals-v051.html'].includes(name)) return route.abort()
        return route.fulfill({ path: path.resolve(__dirname, '..', name), contentType: 'text/html; charset=utf-8' })
      })
      await page.goto('http://127.0.0.1/ace-cluster-forecast-signals-v051.html')
      assert.ok(JSON.parse(await page.inputValue('#inputJson')).length)
      await page.click('a[href="ace-cluster-forecast-signals.html"]')
      assert.equal(await page.locator('#resultRows tr').count(), 3)
      await page.click('[onclick="loadTodayCluster()"]')
      assert.ok(await page.locator('#resultRows tr').count() > 3)
      await page.fill('#feedbackSymbol', 'SCRT')
      await page.fill('#feedbackNote', 'replay fixture')
      await page.click('[onclick="addFeedback()"]')
      await page.reload()
      assert.match(await page.locator('body').innerText(), /replay fixture/)
      const download = page.waitForEvent('download')
      await page.click('[onclick="exportValidation()"]')
      const data = JSON.parse(require('node:fs').readFileSync(await (await download).path()))
      assert.equal(data.validationLog.at(-1).note, 'replay fixture')
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
      await page.click('a[href="ace-cluster-forecast-signals-v051.html"]')
      assert.ok(JSON.parse(await page.inputValue('#inputJson')).length)
      assert.deepEqual(errors, [])
      await page.close()
      console.log('PASS',width,'JSON, CSV, feedback persistence, export and navigation')
    }
  } finally { await browser.close() }
}
test().catch(error => { console.error(error); process.exitCode = 1 })
