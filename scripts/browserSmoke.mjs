import assert from 'node:assert/strict';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { findPdfBrowserExecutablePath } from '../src/export/browserDiscovery.ts';
import { parseAtomicIntent } from '../webview/src/helpers/atomicIntentDocument.ts';
import { criterionAnchor, criterionHref } from '../src/shared/criterionReference.ts';

// Start `npm run preview` separately. Uses an installed Chrome/Edge in a
// temporary headless profile; it never opens the user's browser profile.
const fixture = await Bun.file(path.resolve(import.meta.dir, '../examples/sherpa.intent.md')).text();
const edited = fixture.replace('status=done criteria=', 'status=open criteria=');
const criterion = parseAtomicIntent(fixture).directives.find(d => d.name === 'acceptance-criterion').attributes.id;
const criterionRef = `urn:atomic:ac:${criterion}`;
const browser = await puppeteer.launch({
  executablePath: await findPdfBrowserExecutablePath(),
  headless: true
});
try {
  const page = await browser.newPage();
  let stage = 'mount';
  const modifier = process.platform === 'darwin' ? 'Meta' : 'Control';
  page.setDefaultTimeout(10000);
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.setViewport({ width: 1400, height: 1000 });
  try {
    await page.goto(process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173', { waitUntil: 'networkidle0' });
    await page.waitForSelector('[data-directive="task"] select');
    assert.equal(await page.evaluate(() => window.__atomicPreviewSource), fixture);

    stage = 'title editing';
    await page.click('.atomic-ticket-title-row button');
    const titleInput = await page.$('input[aria-label="Intent title"]');
    // Headless macOS Chrome does not consistently emulate OS text-selection
    // commands/triple-click selection. Set this input's selection explicitly.
    await titleInput.evaluate(input => { input.focus(); input.select(); });
    await titleInput.type('Ticket title edited');
    await page.evaluate(() => [...document.querySelectorAll('.atomic-ticket-edit-form button')].find((button) => button.textContent === 'Save').click());
    const retitled = fixture.replace('title: Rename the desktop application to Sherpa', 'title: Ticket title edited');
    await page.waitForFunction((expected) => window.__atomicPreviewSource === expected, {}, retitled);
    stage = 'title undo';
    await page.focus('.atomic-ticket-title-row button');
    await page.keyboard.down(modifier);
    await page.keyboard.press('z');
    await page.keyboard.up(modifier);
    await page.waitForFunction((expected) => window.__atomicPreviewSource === expected, {}, fixture);
    assert.equal(await page.$$eval('.atomic-ticket-card', (items) => items.length), 2);
    assert.equal(await page.$$eval('.atomic-ticket-file', (items) => items.length), 4);
    assert.equal(await page.$eval('.atomic-ticket', (ticket) => /:::|entry_type:|content_hash:/.test(ticket.innerText)), false);
    assert.equal(await page.$eval('.atomic-ticket-active > .cm-scroller', (scroller) => getComputedStyle(scroller).display), 'none');

    stage = 'status edit';
    await page.select('[data-directive="task"] select', 'open');
    await page.waitForFunction((expected) => window.__atomicPreviewSource === expected, {}, edited);
    assert.equal(await page.evaluate(() => window.__atomicPreviewSource), edited);

    stage = 'undo';
    await page.focus('.atomic-ticket-title-row button');
    await page.keyboard.down(modifier);
    await page.keyboard.press('z');
    await page.keyboard.up(modifier);
    await page.waitForFunction((expected) => window.__atomicPreviewSource === expected, {}, fixture);

    stage = 'source switch';
    await page.click('[data-mode="source"]');
    await page.waitForFunction(() => !document.querySelector('.atomic-ticket'));
    assert.equal(await page.evaluate(() => window.__atomicPreviewSource), fixture);
    stage = 'live switch';
    await page.click('[data-mode="live"]');
    await page.waitForSelector('[data-directive="task"] select');
    assert.equal(await page.evaluate(() => window.__atomicPreviewSource), fixture);

    stage = 'read-only';
    await page.evaluate(() => window.postMessage({ type: 'readOnlyChanged', enabled: true }, '*'));
    await page.waitForFunction(() => document.querySelector('[data-directive="task"] select')?.disabled);
    await page.evaluate(() => {
      const select = document.querySelector('[data-directive="task"] select');
      select.value = 'open';
      select.dispatchEvent(new Event('change'));
    });
    assert.equal(await page.evaluate(() => window.__atomicPreviewSource), fixture);
    await page.evaluate(() => window.postMessage({ type: 'readOnlyChanged', enabled: false }, '*'));
    await page.waitForFunction(() => document.querySelector('[data-directive="task"] select')?.disabled === false);

    stage = 'file reference';
    await page.evaluate(() => document.querySelector('[data-directive="file-ref"]').click());
    assert.ok(await page.evaluate(() => window.__atomicPreviewMessages.some((message) =>
      message.type === 'openLink' && message.href === 'atomic-file-ref:prepare_vscode.sh')));

    stage = 'criterion link highlight';
    assert.equal(await page.$eval('.atomic-ticket-link', link => link.tagName), 'A');
    assert.equal(await page.$eval('.atomic-ticket-acceptance-criterion', card => card.id), criterionAnchor(criterion));
    await page.click('.atomic-ticket-link');
    await page.waitForSelector('.atomic-ticket-acceptance-criterion.atomic-ticket-card-highlighted');
    assert.equal(await page.$eval('.atomic-ticket-card-highlighted', (card) => document.activeElement === card), true);
    assert.equal(await page.evaluate(() => window.__atomicPreviewSource), fixture);

    stage = 'prose keyboard shortcuts';
    // Isolate body editing from the preceding mode changes/smooth-scroll focus.
    await page.reload(); await page.waitForSelector('[data-directive="task"] select');
    const openTaskEditor = async () => {
      await page.evaluate(() => [...document.querySelectorAll('[data-directive="task"] button')].find((button) => button.textContent === 'Edit').click());
      await page.waitForFunction(() => Boolean(document.activeElement?.closest('.atomic-ticket-prose-editor')));
    };
    const chord = async (key) => { await page.keyboard.down(modifier); await page.keyboard.press(key); await page.keyboard.up(modifier); };
    await openTaskEditor();
    await chord('Enter');
    await page.waitForFunction(() => !document.querySelector('.atomic-ticket-edit-form'));
    assert.equal(await page.evaluate(() => window.__atomicPreviewSource), fixture, 'Mod+Enter on an unchanged body must close the editor without inserting a blank line');
    await openTaskEditor();
    await chord('End');
    await page.keyboard.type(' Saved by keyboard.');
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await chord('Enter');
    await page.waitForFunction(() => !document.querySelector('.atomic-ticket-edit-form'));
    await page.waitForFunction(() => window.__atomicPreviewSource.includes('Saved by keyboard.'));
    await page.focus('.atomic-ticket-title-row button');
    await chord('z');
    await page.waitForFunction((expected) => window.__atomicPreviewSource === expected, {}, fixture);
    await page.waitForFunction(() => !document.querySelector('.atomic-ticket-task')?.textContent.includes('Saved by keyboard.'));
    await openTaskEditor();
    await page.keyboard.type('discarded');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.atomic-ticket-edit-form'));
    assert.equal(await page.evaluate(() => window.__atomicPreviewSource), fixture);

    stage = 'cross-document canonical criterion link';
    console.log('Checking cross-document criterion link and exact-ID target reveal.');
    const reviewPage = await browser.newPage(); reviewPage.on('pageerror', error => pageErrors.push(error.message));
    const reviewUrl = new URL(process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173'); reviewUrl.searchParams.set('fixture', 'criterion-review');
    await reviewPage.goto(reviewUrl.href); await reviewPage.waitForSelector('a.atomic-ticket-link');
    const reviewSource = await reviewPage.evaluate(() => window.__atomicPreviewSource);
    assert.equal(await reviewPage.$eval('.atomic-ticket-link', link => link.getAttribute('href')), criterionHref(criterionRef));
    await reviewPage.focus('.atomic-ticket-link'); await reviewPage.keyboard.press('Enter');
    await reviewPage.waitForFunction(() => window.__atomicPreviewMessages.some(m => m.type === 'openLink'));
    const requests = await reviewPage.evaluate(() => window.__atomicPreviewMessages.filter(m => m.type === 'openLink'));
    assert.deepEqual(requests, [{ type: 'openLink', href: criterionHref(criterionRef) }]);
    assert.equal(reviewPage.url(), reviewUrl.href); assert.equal(await reviewPage.evaluate(() => window.__atomicPreviewSource), reviewSource);

    stage = 'existing dirty target ticket is preserved';
    console.log('Checking dirty target preservation.');
    await page.bringToFront();
    await openTaskEditor(); await page.keyboard.type('Unsaved criterion-navigation draft.');
    await page.evaluate(reference => window.postMessage({ type: 'revealCriterion', criterion: reference }, '*'), criterionRef);
    await page.waitForSelector('.atomic-ticket-acceptance-criterion.atomic-ticket-card-highlighted');
    assert.equal(await page.$eval('.atomic-ticket-card-highlighted', card => document.activeElement === card), true);
    assert.match(await page.$eval('.atomic-ticket-prose-editor .cm-content', el => el.textContent), /Unsaved criterion-navigation draft/);
    assert.equal(await page.evaluate(() => window.__atomicPreviewSource), fixture);
    await page.evaluate(() => [...document.querySelectorAll('.atomic-ticket-edit-form button')].find(button => button.textContent === 'Cancel').click());

    stage = 'source-mode semantic criterion reveal';
    console.log('Checking source-mode criterion selection.');
    await page.click('[data-mode="source"]'); await page.waitForFunction(() => !document.querySelector('.atomic-ticket'));
    await page.evaluate(reference => window.postMessage({ type: 'revealCriterion', criterion: reference }, '*'), criterionRef);
    await page.waitForFunction(id => window.getSelection()?.toString().startsWith(`:::acceptance-criterion{#${id}`), {}, criterion);
    assert.equal(await page.$eval('#app', el => el.dataset.mode), 'source');
    assert.equal(await page.evaluate(() => window.__atomicPreviewSource), fixture);
    const missing = `${criterion}-missing`;
    await page.evaluate(criterion => window.postMessage({ type: 'revealCriterion', criterion }, '*'), missing);
    await page.waitForFunction(id => window.__atomicPreviewMessages.some(m => m.type === 'criterionNavigationResult' && m.criterion === id && m.found === false), {}, missing);
    assert.equal(await page.evaluate(() => window.__atomicPreviewSource), fixture);

    stage = 'new target receives reveal before asynchronous editor initialization';
    console.log('Checking early queued criterion reveal.');
    const fresh = await browser.newPage(); fresh.on('pageerror', error => pageErrors.push(error.message));
    const targetUrl = new URL(process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173'); targetUrl.searchParams.set('revealCriterion', '1');
    await fresh.goto(targetUrl.href); await fresh.waitForSelector('.atomic-ticket-acceptance-criterion.atomic-ticket-card-highlighted');
    assert.equal(await fresh.$eval('.atomic-ticket-card-highlighted', card => document.activeElement === card), true);
    assert.equal(await fresh.evaluate(() => window.__atomicPreviewSource), fixture);
    assert.ok(await fresh.evaluate(id => window.__atomicPreviewMessages.some(m => m.type === 'criterionNavigationResult' && m.criterion === id && m.found === true), criterion));
    await reviewPage.close(); await fresh.close();

    assert.deepEqual(pageErrors, []);
    if (process.env.SCREENSHOT_PATH) {
      await page.screenshot({ path: process.env.SCREENSHOT_PATH });
    }
    console.log('Intent browser passed: exact source/undo/editing, real stable criterion anchors, keyboard cross-review link, dirty target preservation, source-mode exact-ID selection, early queued reveal, read-only protection and no page errors.');
  } catch (error) {
    console.error(`Browser smoke failed during ${stage}`, error);
    if (!page.isClosed()) console.error(await page.evaluate(() => ({
      mode: document.querySelector('#app')?.dataset.mode,
      taskStatus: document.querySelector('[data-directive="task"] select')?.value,
      sourceTitle: window.__atomicPreviewSource?.match(/^title:.*$/m)?.[0],
      messages: window.__atomicPreviewMessages?.slice(-5).map((message) => message.type)
    })).catch(() => ({ diagnostic: 'Page/frame is no longer available.' })));
    throw error;
  }
} finally {
  await browser.close();
}
