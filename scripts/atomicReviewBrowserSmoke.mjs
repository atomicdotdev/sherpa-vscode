// Browser-level sandbox/interactivity check, not a VS Code/Electron host test.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { mock } from 'bun:test';
import puppeteer from 'puppeteer-core';
import { findPdfBrowserExecutablePath } from '../src/export/browserDiscovery.ts';

mock.module('vscode', () => ({}));
const { reviewPanelHtml } = await import('../src/atomic/reviewPanel.ts');
const review = { intent: 'TEST::review::1', path: 'intents/fixture/intent.md', subject: 'urn:atomic:review-subject:test', reportHash: 'retained-hash' };
const fixture = `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-test'; style-src 'nonce-test'"></head>
<body><button id="test">Inspect evidence</button><script nonce="test">
document.body.dataset.api = typeof acquireVsCodeApi;
try { parent.document.body.dataset.escaped = 'yes'; } catch { document.body.dataset.isolated = 'yes'; }
document.querySelector('#test').onclick = () => { document.body.dataset.clicked = 'yes'; };
</script></body></html>`;
const browser = await puppeteer.launch({ executablePath: await findPdfBrowserExecutablePath(), headless: true });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.evaluate(() => { window.acquireVsCodeApi = () => { throw new Error('Host API must not be reachable'); }; });
  await page.setContent(reviewPanelHtml(fixture, review));
  const frame = await (await page.$('iframe')).contentFrame();
  await frame.waitForSelector('#test');
  assert.equal(await frame.$eval('body', (body) => body.dataset.api), 'undefined');
  assert.equal(await frame.$eval('body', (body) => body.dataset.isolated), 'yes');
  await frame.click('#test');
  assert.equal(await frame.$eval('body', (body) => body.dataset.clicked), 'yes');
  assert.equal(await page.$eval('body', (body) => body.dataset.escaped), undefined);
  assert.deepEqual(errors, []);
  if (process.env.ATOMIC_REVIEW_HTML) {
    await page.setContent(reviewPanelHtml(await readFile(process.env.ATOMIC_REVIEW_HTML, 'utf8'), review));
    const real = await (await page.$('iframe')).contentFrame();
    await real.waitForSelector('.pass-tabs button');
    const tabs = await real.$$('.pass-tabs button');
    assert.ok(tabs.length > 1);
    await tabs[1].click();
    assert.equal(await tabs[1].evaluate((button) => button.getAttribute('aria-selected')), 'true');
    assert.deepEqual(errors, []);
  }
  console.log('Review browser smoke passed: nonce scripts and navigation work inside an opaque sandbox; no parent/host API access.');
} finally { await browser.close(); }
