import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const qa = createRequire(resolve(process.env.QA_ROOT || '.', 'package.json'));
const { chromium, firefox, webkit } = qa('playwright');
const engine = process.env.BROWSER || 'chromium';
const browser = await { chromium, firefox, webkit }[engine].launch({
  executablePath: process.env.BROWSER_BINARY || undefined,
  args: engine === 'chromium' ? ['--no-sandbox'] : []
});
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:8000/';
const output = process.env.OUTPUT_DIR || 'dist';
const paths = JSON.parse(await readFile(resolve(output, '.generated-pages.json'), 'utf8'));
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});
page.on('response', (response) => {
  if (response.status() >= 400 && response.url().startsWith(base)) errors.push(response.status() + ' ' + response.url());
});
const visible = (locator) => locator.waitFor({ state: 'visible' });
const contains = async (locator, text) => assert.match(await locator.innerText(), text);
const open = async (route = '') => {
  const status = (await page.goto(new URL(route, base).href)).status();
  assert.ok(status === 200 || status === 304, route + ' returned ' + status);
};

try {
  const a11y = [];
  for (const path of paths) {
    await open(path);
    assert.equal(await page.locator('h1').count(), 1, path);
    if (process.env.AXE === '1') {
      await page.addScriptTag({ path: qa.resolve('axe-core/axe.min.js') });
      const findings = await page.evaluate(() => window.axe.run({ runOnly: { type: 'tag',
        values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'] } }));
      a11y.push(...findings.violations.map(({ id, nodes }) => [path, id, nodes.map(({ target }) => target)]));
    }
  }
  assert.deepEqual(a11y, [], JSON.stringify(a11y, null, 2));

  for (const width of [320, 360, 390, 768, 1024, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['','services/mcp-development.html','playground.html','contact.html','insights/n-plus-one-queries.html']) {
      await open(route);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      assert.equal(overflow, false, route + ' overflow at width ' + width);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await open();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  await menu.focus();
  await page.keyboard.press('Enter');
  await visible(page.locator('#primary-nav'));
  const services = page.locator('.mega summary');
  await services.focus();
  await page.keyboard.press('Enter');
  await visible(page.locator('.mega-panel'));
  await page.keyboard.press('Escape');
  assert.equal(await services.evaluate((el) => el === document.activeElement), true);
  await page.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  if (process.env.QA_SCREENSHOTS) await page.screenshot({ path: resolve(process.env.QA_SCREENSHOTS, 'mobile.png') });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await open();
  await page.evaluate(() => document.fonts.ready);
  if (process.env.QA_SCREENSHOTS) await page.screenshot({ path: resolve(process.env.QA_SCREENSHOTS, 'homepage.png'), fullPage: true });
  const diagram = page.locator('.diagram').first();
  await diagram.getByRole('button', { name: 'MCP server' }).click();
  await contains(diagram.locator('[data-stage-detail]:visible'), /checks permissions/);
  assert.equal(await page.locator('.art-signals').evaluate((el) => parseFloat(getComputedStyle(el).animationDuration) <= .00001), true);

  await open('work.html?q=rentola');
  await contains(page.locator('[data-count]'), /1 result/);
  await page.locator('[data-search]').fill('no matching item');
  await visible(page.locator('[data-empty]'));
  await open('insights.html');
  await page.locator('[data-category]').selectOption('MCP');
  await contains(page.locator('[data-count]'), /1 result/);
  assert.match(page.url(), /category=MCP/);

  await open('contact.html?service=mcp-development');
  const form = page.locator('form');
  assert.equal(await form.locator('[name=service]').inputValue(), 'mcp-development');
  await form.getByRole('button', { name: 'Generate Project Brief' }).click();
  assert.equal(await form.locator('[data-summary]').isVisible(), false);
  await form.getByLabel('Full name').fill('Test Visitor');
  await form.getByLabel('Email address').fill('test@example.org');
  await form.getByLabel('Project description').fill('Create a monthly report for our operations team.');
  await form.getByRole('button', { name: 'Generate Project Brief' }).click();
  assert.match(await form.locator('[data-brief]').inputValue(), /Service: MCP Development/);
  await form.getByRole('button', { name: 'Copy Brief' }).click();
  await page.waitForFunction(() => /Copied|Select Copy/.test(document.querySelector('[data-status]').textContent));
  await form.getByRole('button', { name: 'Reset' }).click();
  assert.equal(await form.locator('[data-summary]').isVisible(), false);

  await open('playground.html');
  const lab = (id) => page.locator('#' + id);
  await lab('rag').getByRole('button', { name: 'Retrieve Passages' }).click();
  await contains(lab('rag').locator('[data-result]'), /24 days/);
  await lab('rag').getByLabel('Question').fill('Martian gardening');
  await lab('rag').getByRole('button', { name: 'Retrieve Passages' }).click();
  await contains(lab('rag').locator('[data-result]'), /No sample passage/);
  await lab('mcp').getByRole('button', { name: 'Run Simulated Tool' }).click();
  await contains(lab('mcp').locator('[data-response]'), /Example Studio/);
  await lab('mcp').locator('[name=tool]').selectOption('invoice_list');
  await lab('mcp').getByRole('button', { name: 'Run Simulated Tool' }).click();
  await contains(lab('mcp').locator('[data-result]'), /denied/);
  await lab('mcp').getByLabel('Parameter value').fill('invalid');
  await lab('mcp').getByRole('button', { name: 'Run Simulated Tool' }).click();
  await contains(lab('mcp').locator('[data-result]'), /failed/);
  await lab('workflow').getByLabel('Execution path').selectOption('Needs approval');
  await lab('workflow').getByRole('button', { name: 'Run Workflow' }).click();
  await lab('workflow').getByRole('button', { name: 'Reject' }).click();
  await contains(lab('workflow').locator('[data-result]'), /rejected/);
  await lab('workflow').getByRole('button', { name: 'Run Workflow' }).click();
  await lab('workflow').getByRole('button', { name: 'Approve' }).click();
  await visible(lab('workflow').getByText('Simulation complete.', { exact: true }));
  await lab('workflow').getByLabel('Execution path').selectOption('Retry once');
  await lab('workflow').getByRole('button', { name: 'Run Workflow' }).click();
  await visible(lab('workflow').getByText('Simulation complete.', { exact: true }));
  await contains(lab('workflow').locator('[data-log]'), /Retrying/);
  await lab('workflow').getByLabel('Execution path').selectOption('Validation failure');
  await lab('workflow').getByRole('button', { name: 'Run Workflow' }).click();
  await visible(lab('workflow').getByText('Stopped at validation.', { exact: true }));
  await lab('agents').getByRole('button', { name: 'Run Simulated Agents' }).click();
  await visible(lab('agents').getByText(/All four tasks finished/));
  assert.equal(await lab('agents').locator('[data-log] li').count(), 4);
  await lab('database').getByLabel('Eager loading').check();
  assert.equal(await lab('database').locator('dd').first().innerText(), '2');
  await lab('roi').getByLabel('Currency').selectOption('USD');
  await lab('roi').getByLabel('Implementation cost (optional)').fill('2400');
  await contains(lab('roi').locator('[data-result]'), /\$2,400\.00/);
  await contains(lab('roi').locator('[data-result]'), /1 month/);
  await lab('roi').getByLabel('Estimated automation (%)').fill('0');
  await contains(lab('roi').locator('[data-result]'), /No positive net savings/);
  await lab('architecture').locator('[name=design]').selectOption('Microservices');
  await lab('architecture').getByRole('button', { name: 'Independent services' }).click();
  await contains(lab('architecture').locator('[data-result]'), /Trace requests/);
  if (process.env.QA_SCREENSHOTS) await page.screenshot({ path: resolve(process.env.QA_SCREENSHOTS, 'labs.png'), fullPage: true });

  const noJs = await browser.newPage({ javaScriptEnabled: false });
  await noJs.goto(new URL('playground.html', base).href);
  await visible(noJs.locator('noscript p').first());
  await contains(noJs.locator('noscript p').first(), /Enable JavaScript/);
  await noJs.goto(new URL('services/mcp-development.html', base).href);
  await visible(noJs.getByRole('heading', { name: 'MCP Development', exact: true }));
  await noJs.close();
  assert.deepEqual(errors, []);
  console.log(engine + ': ' + paths.length + ' routes, 8 viewport widths, navigation, filters, inquiry, all seven labs and no-JavaScript checks passed.');
} finally {
  await browser.close();
}
