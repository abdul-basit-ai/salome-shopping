/* Run against a local HTTP server. Uses an installed Playwright and Chromium.
   Optional flags: --url, --playwright (module path), --browser (executable path). */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const flag = (name) => { const i = process.argv.indexOf(name); return i < 0 ? undefined : process.argv[i + 1]; };
const { chromium } = require(flag('--playwright') || 'playwright');
const baseURL = flag('--url') || 'http://127.0.0.1:8000';
const output = path.resolve('.qa');
fs.mkdirSync(output, { recursive: true });
const results = [];
const errors = [];
const record = (name) => { results.push(name); console.log(`PASS ${name}`); };
const overflow = (page) => page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth, offenders: [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; }).slice(0, 8).map(e => e.className?.baseVal ?? e.className) }));
const check = async (condition, message) => assert.ok(await condition, message);
const closeDialog = async (page, selector) => { await page.locator(`${selector} [data-close-dialog]`).click(); await check(page.locator(selector).evaluate(e => !e.open), `${selector} should close`); };

(async () => {
  const browser = await chromium.launch({ headless: true, ...(flag('--browser') ? { executablePath: flag('--browser') } : {}) });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    const response = await page.goto(baseURL, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    await page.evaluate(async () => { await document.fonts.ready; for (const image of document.images) image.loading = 'eager'; await Promise.all([...document.images].map(image => image.decode().catch(() => {}))); });
    await check(page.evaluate(() => document.fonts.check('100px Salome')), 'Original display font must load');
    const brokenImages = await page.evaluate(() => [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.src));
    assert.deepEqual(brokenImages, []);
    const brokenAnchors = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].filter(a => !document.getElementById(a.hash.slice(1))).map(a => a.hash));
    assert.deepEqual(brokenAnchors, []);
    record('HTTP, original font, all image assets, and internal navigation');

    for (const width of [320, 375, 390, 430, 700, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      for (const lang of ['en', 'fr']) {
        if (await page.locator('html').getAttribute('lang') !== lang) await page.locator('#language-toggle').click();
        const bounds = await overflow(page);
        assert.ok(bounds.scroll <= bounds.width + 1, `${lang} at ${width}px overflows: ${JSON.stringify(bounds)}`);
        assert.equal(await page.locator('.product-card:visible').count(), 2);
        if (width <= 700) await check(page.locator('#menu-toggle').isVisible(), 'Mobile menu should be visible');
      }
    }
    record('No horizontal scrolling at 10 widths, 320–1920px, in English and French');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.locator('#language-toggle').click();
    await page.screenshot({ path: path.join(output, 'desktop-final.png'), fullPage: true });
    await page.locator('[data-filter="tote"]').click();
    assert.equal(await page.locator('.product-card:visible').count(), 1);
    await check(page.locator('[data-product="tote"]').isVisible(), 'Tote filter must show tote');
    await page.locator('[data-filter="shirt"]').click();
    await check(page.locator('[data-product="shirt"]').isVisible(), 'T-shirt filter must show shirt');
    await page.locator('[data-filter="all"]').click();
    record('Collection filters');

    await page.locator('[data-open-cart]').click();
    await check(page.locator('.cart-empty').isVisible(), 'Bag starts empty');
    await page.locator('#continue-shopping').click();
    await page.locator('[data-card-colors="shirt"] [data-color="blue"]').click();
    await page.locator('[data-product="shirt"] .add-link').click();
    assert.equal(await page.locator('#selected-color').innerText(), 'Light blue');
    await page.locator('#add-to-bag').click();
    await check(page.locator('#product-dialog').evaluate(e => e.open), 'Missing size must prevent add');
    assert.equal(await page.locator('#bag-count').innerText(), '0');
    await page.locator('#size-help').click();
    await check(page.locator('#size-guide').isVisible(), 'Fit notes open');
    await page.locator('[data-size="M"]').click();
    await page.locator('[data-gallery-index="1"]').click();
    await check(page.locator('.detail-main-image img').getAttribute('src').then(src => src.includes('shirt-front-worn')), 'Gallery changes image');
    await page.locator('#zoom-product').click();
    await check(page.locator('#zoom-dialog').evaluate(e => e.open), 'Image zoom opens');
    await page.keyboard.press('Escape');
    await check(page.locator('#zoom-dialog').evaluate(e => !e.open), 'Escape closes zoom');
    await check(page.locator('#product-dialog').evaluate(e => e.open), 'Product remains open behind zoom');
    await page.locator('[data-detail-quantity="1"]').click();
    assert.equal(await page.locator('#detail-quantity').innerText(), '2');
    await page.screenshot({ path: path.join(output, 'product-final.png') });
    await page.locator('#add-to-bag').click();
    await check(page.locator('#cart-dialog').evaluate(e => e.open), 'Add opens shopping bag');
    assert.equal(await page.locator('#bag-count').innerText(), '2');
    assert.equal(await page.locator('.summary-row.total span').last().innerText(), '€45.00');
    await closeDialog(page, '#cart-dialog');
    record('Empty bag, color selection, size validation, fit notes, gallery, zoom, quantity, add, and delivery total');

    await page.locator('[data-product="tote"] .add-link').click();
    await page.locator('[data-detail-color][data-color="green"]').click();
    await page.locator('#add-to-bag').click();
    assert.equal(await page.locator('.cart-item').count(), 2);
    assert.equal(await page.locator('.summary-row.total span').last().innerText(), '€60.00');
    await page.locator('[data-cart-action="increase"][data-key="shirt-blue-M"]').click();
    assert.equal(await page.locator('.summary-row.total span').last().innerText(), '€80.00');
    await page.locator('[data-cart-action="decrease"][data-key="shirt-blue-M"]').click();
    assert.equal(await page.locator('.summary-row.total span').last().innerText(), '€60.00');
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('#bag-count').innerText(), '3');
    await page.locator('[data-open-cart]').click();
    assert.equal(await page.locator('.cart-item').count(), 2);
    await page.screenshot({ path: path.join(output, 'bag-final.png') });
    record('Multiple variants, quantity changes, totals, and persistence after reload');

    await page.locator('#begin-checkout').click();
    await page.locator('#checkout-form button[type="submit"]').click();
    await check(page.locator('#checkout-form').isVisible(), 'Empty form must prevent order request');
    await page.locator('[name="name"]').fill('Browser Test');
    await page.locator('[name="email"]').fill('buyer@example.com');
    await page.locator('[name="address"]').fill('10 Rue du Test');
    await page.locator('[name="city"]').fill('Paris');
    await page.locator('[name="postcode"]').fill('75001');
    await page.locator('[name="country"]').selectOption('FR');
    await page.locator('[name="notes"]').fill('<img src=x onerror=alert(1)> A little note & question.');
    await page.locator('#checkout-form button[type="submit"]').click();
    await check(page.locator('#request-title').isVisible(), 'Valid form prepares request');
    const mailto = await page.locator('#email-order').getAttribute('href');
    const url = new URL(mailto);
    assert.equal(url.protocol, 'mailto:');
    assert.equal(url.pathname, 'salome.saez.P@gmail.com');
    const body = url.searchParams.get('body');
    for (const value of ['Browser Test', 'buyer@example.com', '10 Rue du Test', 'Paris', '75001', 'France', 'Light blue', 'Light green', '€60.00', '<img src=x onerror=alert(1)>']) assert.ok(body.includes(value), `Request missing ${value}`);
    assert.equal(await page.locator('#order-preview img').count(), 0);
    await page.locator('#copy-order').click();
    const privacy = await page.evaluate(() => Object.keys(localStorage).map(k => localStorage.getItem(k)).join(' '));
    assert.ok(!privacy.includes('buyer@example.com'), 'Delivery/contact information must not persist');
    await page.screenshot({ path: path.join(output, 'request-final.png') });
    record('Required fields, European delivery selection, complete email payload, safe text rendering, copy option, and no persisted personal data');
    await closeDialog(page, '#cart-dialog');

    await page.locator('#language-toggle').click();
    assert.equal(await page.locator('html').getAttribute('lang'), 'fr');
    await page.locator('[data-open-cart]').click();
    assert.equal(await page.locator('#request-title').innerText(), 'Votre demande est prête.');
    await check(page.locator('#email-order').getAttribute('href').then(href => decodeURIComponent(href).includes('Bleu clair')), 'Order request translates');
    await page.locator('#back-to-bag').click();
    await page.locator('[data-cart-action="remove"][data-key="tote-green-oneSize"]').click();
    assert.equal(await page.locator('.cart-item').count(), 1);
    await closeDialog(page, '#cart-dialog');
    await page.locator('#theme-toggle').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    assert.equal(await page.locator('html').getAttribute('lang'), 'fr');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(async () => { for (const image of document.images) image.loading = 'eager'; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
    await page.screenshot({ path: path.join(output, 'mobile-dark-fr.png'), fullPage: true });
    await page.locator('#theme-toggle').click();
    await page.locator('#language-toggle').click();
    record('French page and order translations, item removal, saved language, and saved dark theme');

    await page.locator('#menu-toggle').click();
    await check(page.locator('#mobile-nav').isVisible(), 'Mobile navigation opens');
    await page.locator('#mobile-nav a[href="#story"]').click();
    await check(page.locator('#mobile-nav').isHidden(), 'Following a mobile link closes menu');
    await page.locator('#menu-toggle').click();
    await page.keyboard.press('Escape');
    await check(page.locator('#mobile-nav').isHidden(), 'Escape closes mobile menu');
    await page.locator('[data-open-cart]').click();
    for (let index = 0; index < 12; index++) {
      await page.keyboard.press('Tab');
      await check(page.evaluate(() => document.activeElement.closest('#cart-dialog') !== null), 'Keyboard focus must stay in modal');
    }
    const bounds = await overflow(page);
    assert.ok(bounds.scroll <= bounds.width + 1, 'Mobile bag must not overflow');
    await page.screenshot({ path: path.join(output, 'mobile-bag.png') });
    await closeDialog(page, '#cart-dialog');
    await page.locator('[data-product="tote"] .add-link').click();
    const detailBounds = await page.locator('#product-dialog').evaluate(e => ({ scroll:e.scrollWidth, width:e.clientWidth }));
    assert.ok(detailBounds.scroll <= detailBounds.width + 1, 'Mobile product modal must not overflow');
    await page.screenshot({ path: path.join(output, 'mobile-product.png') });
    await page.keyboard.press('Escape');
    await page.locator('#home').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(output, 'mobile-final.png'), fullPage: true });
    record('Mobile menu links and Escape, modal focus trapping, mobile bag, mobile product details, and reduced motion');

    const faq = page.locator('.faq-list details').nth(1);
    await faq.locator('summary').click();
    await check(faq.evaluate(e => e.open), 'FAQ expands');
    await faq.locator('summary').click();
    await check(faq.evaluate(e => !e.open), 'FAQ collapses');
    await page.locator('#play-film').scrollIntoViewIfNeeded();
    await page.locator('#play-film').click();
    await page.waitForFunction(() => !document.querySelector('#collection-video').paused);
    await page.waitForFunction(() => document.querySelector('#collection-video').currentTime > 0);
    await page.locator('#play-film').click();
    await check(page.locator('#collection-video').evaluate(e => e.paused), 'Video pauses');
    record('FAQ accordions and actual video playback/pause');

    await page.evaluate(() => localStorage.setItem('salome-bag-v1', '{broken json'));
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('#bag-count').innerText(), '0');
    await page.evaluate(() => localStorage.setItem('salome-bag-v1', JSON.stringify([{id:'shirt',color:'cream',size:'S',quantity:999},{id:'shirt',color:'made-up',size:'S',quantity:1}])));
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('#bag-count').innerText(), '20');
    await page.locator('[data-open-cart]').click();
    await check(page.locator('[data-cart-action="increase"]').isDisabled(), 'Quantity limit is enforced');
    await page.locator('[data-cart-action="remove"]').click();
    await check(page.locator('.cart-empty').isVisible(), 'Removing final item restores empty state');
    record('Malformed saved carts, invalid variants, quantity cap, and removal of final item');

    const blocked = await browser.newContext({ viewport: { width:390, height:844 } });
    await blocked.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } }); });
    const blockedPage = await blocked.newPage();
    blockedPage.on('pageerror', e => errors.push(e.message));
    await blockedPage.goto(baseURL, { waitUntil: 'networkidle' });
    await blockedPage.locator('[data-product="tote"] .add-link').click();
    await blockedPage.locator('#add-to-bag').click();
    assert.equal(await blockedPage.locator('#bag-count').innerText(), '1');
    await blocked.close();
    record('Shopping still works when browser storage is unavailable');
    assert.deepEqual(errors, [], `Browser errors: ${errors.join('; ')}`);
    record('No JavaScript console errors, uncaught exceptions, or HTTP asset failures');
    fs.writeFileSync(path.join(output, 'browser-report.json'), JSON.stringify({ browser: await browser.version(), baseURL, passed: results, errors }, null, 2));
    console.log(`\n${results.length} browser checks passed. Evidence saved to .qa/.`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
