#!/usr/bin/env node
/* Playwright QA for the built site (_site) served under /BlueMinch-website/.
   Checks: console/page errors, failed requests, broken internal links, horizontal overflow at 360/390/1440,
   one <h1>, unique titles + descriptions, alt text, mobile menu, filters, form validation + mocked submit,
   reduced motion. `--screenshots` also writes docs/screenshots/after/*.png.  Writes docs/TEST-REPORT.md. */
process.env.PORT = process.env.PORT || '8090';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const server = require('../scripts/serve.js');
const BASE = `http://localhost:${process.env.PORT}/BlueMinch-website/`;
const SHOTS = process.argv.includes('--screenshots');
const OUTDIR = 'docs/screenshots/after';

const sitemap = fs.readFileSync('_site/sitemap.xml', 'utf8');
const site = JSON.parse(fs.readFileSync('content/site.json', 'utf8'));
const origin = new URL(site.site.url).origin + new URL(site.site.url).pathname.replace(/\/?$/, '/');
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(origin.replace(/\/$/, ''), '').replace(/^\//, ''));
paths.push('404.html');
const slug = (p) => (p === '' ? 'home' : p.replace(/\.html$/, '').replace(/\/$/, '').replace(/\//g, '-'));

const results = { pages: [], links: { checked: 0, broken: [] }, forms: [], interactions: [], failures: [] };
const fail = (m) => { results.failures.push(m); console.log('  ✗ ' + m); };
const pass = (m) => console.log('  ✓ ' + m);

// Public HTML must not carry internal notes. Match case-insensitively where the token is a word.
const BANNED = [
  [/prd/i, 'PRD'],
  [/§/, '§'],
  [/pending/i, 'pending'],
  [/placeholder/i, 'placeholder'],
  [/†/, '†'],
  [/tbd/i, 'TBD']
];
function scanPublicHtml(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) scanPublicHtml(p);
    else if (ent.name.endsWith('.html')) {
      const html = fs.readFileSync(p, 'utf8');
      for (const [re, name] of BANNED) {
        const m = html.match(re);
        if (m) {
          const i = m.index;
          const snip = html.slice(Math.max(0, i - 48), i + m[0].length + 48).replace(/\s+/g, ' ');
          fail(`${p} contains “${name}”: …${snip}…`);
        }
      }
    }
  }
}
scanPublicHtml('_site');
if (!results.failures.length) pass('public HTML has no internal notes');

async function settle(page) {
  await page.evaluate(() => document.querySelectorAll('.reveal,.split').forEach((e) => e.classList.add('in')));
  await page.evaluate(() => document.fonts.ready);
  // walk the page so lazy illustrations load, then wait for every image
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += Math.round(innerHeight * 0.8)) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); }
    // images in sideways strips never enter the viewport, so load them eagerly; cap the wait so a stalled request can't hang QA
    document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
    await Promise.race([Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))), new Promise((r) => setTimeout(r, 8000))]);
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1300); // let any running count-up finish, then pin final values for stable screenshots
  await page.evaluate(() => document.querySelectorAll('[data-count]').forEach((e) => { e.textContent = e.dataset.count; e.removeAttribute('data-count'); }));
}

(async () => {
  const browser = await chromium.launch();
  if (SHOTS) fs.mkdirSync(OUTDIR, { recursive: true });
  const titles = new Map(), descs = new Map(), links = new Set();

  for (const p of paths) {
    const row = { path: '/' + p, errors: [], overflow: {} };
    for (const [vp, w, h] of [['desktop', 1440, 900], ['mobile', 390, 844], ['small', 360, 740]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: vp === 'desktop' ? 1 : 2 });
      const page = await ctx.newPage();
      const embedHost = (url) => /instagram\.com|cdninstagram\.com|fbcdn\.net|youtube\.com|youtube-nocookie\.com|youtu\.be|ytimg\.com|googlevideo\.com/.test(url || '');
      page.on('console', (m) => { if (m.type() !== 'error') return; const where = (m.location() && m.location().url) || ''; const text = m.text(); if (embedHost(where) || embedHost(text) || /Permissions policy violation/.test(text)) return; row.errors.push(`[${vp}] console: ${text}`); });
      page.on('pageerror', (e) => row.errors.push(`[${vp}] pageerror: ${e.message}`));
      page.on('response', (r) => { if (r.status() >= 400 && !embedHost(r.url()) && !(p === '404.html' && r.url().endsWith('404.html'))) row.errors.push(`[${vp}] ${r.status()} ${r.url()}`); });
      // Embedded YouTube and Instagram players keep connections open, so networkidle never arrives.
      const resp = await page.goto(BASE + p, { waitUntil: 'load' });
      row.status = resp.status();
      await settle(page);
      const ov = await page.evaluate(() => {
        const sw = document.documentElement.scrollWidth, iw = window.innerWidth;
        const offenders = sw > iw ? [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > iw + 1 && !e.closest('.marquee,.army-strip,.hstrip,.phones,.bts,.mmenu,.vmodal,.sticky-cta,.skip'); }).slice(0, 3).map((e) => e.tagName + '.' + e.className) : [];
        return { sw, iw, offenders };
      });
      row.overflow[vp] = ov.sw > ov.iw ? ov : 'ok';
      if (vp === 'desktop') {
        const info = await page.evaluate(() => ({
          title: document.title, desc: (document.querySelector('meta[name=description]') || {}).content,
          h1: document.querySelectorAll('h1').length, lang: document.documentElement.lang,
          canonical: !!document.querySelector('link[rel=canonical]'), og: !!document.querySelector('meta[property="og:image"]'),
          ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { return JSON.parse(s.textContent)['@type']; } catch (e) { return 'INVALID'; } }),
          noAlt: [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).length,
          brokenImg: [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
          sameAdj: (() => { const secs = [...document.querySelectorAll('main > section')]; const sig = (el) => ({ L: [...el.classList].find((c) => c.startsWith('L-')) || 'none', T: [...el.classList].find((c) => c.startsWith('tone-')) || 'none' });
            const bad = []; secs.forEach((el, i) => { const a = sig(el); if (a.L === 'none' || a.T === 'none') bad.push('untagged:' + el.className); if (i) { const b = sig(secs[i - 1]); if (a.L === b.L || a.T === b.T) bad.push(b.L + '/' + b.T + ' → ' + a.L + '/' + a.T); } }); return bad; })(),
          landmarks: ['header', 'main', 'footer', 'nav'].every((t) => document.querySelector(t)),
          links: [...document.querySelectorAll('a[href]')].map((a) => a.href)
        }));
        Object.assign(row, { title: info.title, h1: info.h1, ld: info.ld, noAlt: info.noAlt });
        if (p !== '404.html') { titles.set(info.title, (titles.get(info.title) || 0) + 1); descs.set(info.desc, (descs.get(info.desc) || 0) + 1); }
        if (info.h1 !== 1) row.errors.push(`h1 count ${info.h1}`);
        if (info.noAlt) row.errors.push(`${info.noAlt} img without alt`);
        if (info.brokenImg.length) row.errors.push("broken images: " + info.brokenImg.join(", "));
        if (info.sameAdj.length) row.errors.push("adjacent sections share layout/tone: " + info.sameAdj.join("; "));
        if (!info.landmarks) row.errors.push('missing landmark');
        if (info.ld.includes('INVALID')) row.errors.push('invalid JSON-LD');
        if (!info.canonical || !info.og || !info.desc) row.errors.push('missing canonical/og/description');
        info.links.filter((u) => u.startsWith(BASE)).forEach((u) => links.add(u.split('#')[0]));
      }
      if (SHOTS && (vp === 'desktop' || vp === 'mobile')) {
        await page.screenshot({ path: `${OUTDIR}/${slug(p)}-${vp}.png`, fullPage: true });
        if (p === '' || p === 'work/' || p === 'solutions/ai-video-ads/') await page.screenshot({ path: `${OUTDIR}/${slug(p)}-${vp}-hero.png` });
      }
      await ctx.close();
    }
    if (row.status !== (p === '404.html' ? 404 : 200) && !(p === '404.html' && row.status === 200)) row.errors.push('HTTP ' + row.status);
    Object.entries(row.overflow).forEach(([vp, o]) => { if (o !== 'ok') row.errors.push(`overflow at ${vp}: ${o.sw}px > ${o.iw}px ${o.offenders.join(', ')}`); });
    console.log(`${row.errors.length ? '✗' : '✓'} /${p}  ${row.title || ''}`);
    row.errors.forEach((e) => fail(`/${p}: ${e}`));
    results.pages.push(row);
  }

  // Unique titles/descriptions
  [...titles].filter(([, n]) => n > 1).forEach(([t]) => fail('duplicate title: ' + t));
  [...descs].filter(([, n]) => n > 1).forEach(([t]) => fail('duplicate description: ' + t));

  // Internal links
  for (const u of links) {
    const r = await fetch(u, { redirect: 'follow' });
    results.links.checked++;
    if (r.status !== 200) { results.links.broken.push(`${r.status} ${u}`); fail('broken link ' + r.status + ' ' + u); }
  }
  pass(`${results.links.checked} unique internal links checked, ${results.links.broken.length} broken`);

  // Interactions
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const it = async (name, fn) => { try { await fn(); results.interactions.push([name, 'pass']); pass(name); } catch (e) { results.interactions.push([name, 'FAIL: ' + e.message]); fail(name + ': ' + e.message); } };
  const assert = (c, m) => { if (!c) throw new Error(m); };

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await it('Mobile menu opens full-screen and closes with Escape', async () => {
    await page.click('[data-burger]'); assert(await page.isVisible('#mmenu'), 'menu not visible');
    const box = await page.locator('#mmenu').boundingBox(); assert(box.width >= 389, 'menu not full width');
    await page.keyboard.press('Escape'); assert(!(await page.isVisible('#mmenu')), 'menu did not close');
  });
  await it('Sticky mobile CTA appears after scrolling', async () => {
    await page.evaluate(() => scrollTo(0, 1600)); await page.waitForTimeout(400);
    assert(await page.evaluate(() => document.querySelector('[data-sticky-cta]').classList.contains('show')), 'not shown');
  });
  await page.goto(BASE + 'work/', { waitUntil: 'networkidle' });
  await it('Work filter shows only the chosen category', async () => {
    await page.click('[data-filters="#work-grid"]:not([data-key]) button[data-filter="UGC"]');
    const cats = await page.$$eval('#work-grid .vt:not([hidden])', (els) => els.map((e) => e.dataset.cat));
    assert(cats.length > 0 && cats.every((c) => c === 'UGC'), 'got ' + cats.join(','));
    assert(page.url().includes('cat=UGC'), 'URL not updated');
  });
  await it('Work AI-ads sub-filter narrows to one type', async () => {
    await page.click('[data-filters="#work-grid"]:not([data-key]) button[data-filter="AI Ads"]');
    assert(await page.isVisible('.filters-sub'), 'sub filters hidden');
    await page.click('.filters-sub button[data-filter="Avatar Ads"]');
    const subs = await page.$$eval('#work-grid .vt:not([hidden])', (els) => els.map((e) => e.dataset.sub));
    assert(subs.length > 0 && subs.every((x) => x === 'Avatar Ads'), 'got ' + subs.join(','));
  });
  await page.goto(BASE + 'work/?cat=MicroDrama', { waitUntil: 'networkidle' });
  await it('Work ?cat= deep link preselects filter', async () => {
    const cats = await page.$$eval('#work-grid .vt:not([hidden])', (els) => els.map((e) => e.dataset.cat));
    assert(cats.length && cats.every((c) => c === 'MicroDrama'), 'got ' + cats.join(','));
  });
  await page.goto(BASE + 'solutions/ai-video-ads/', { waitUntil: 'networkidle' });
  await it('AI Video Ads page has a filter for every AI ad type that has work (plus All)', async () => {
    const f = await page.$$eval('#svc-grid', () => [...document.querySelectorAll('[data-filters="#svc-grid"] button')].map((b) => b.textContent.trim()));
    const expected = ['All', ...site.aiAdFilters];
    assert(f.join('|') === expected.join('|'), 'got ' + f.join('|'));
    const subs = new Set(site.videos.filter((v) => v.category === 'AI Ads' && v.src).map((v) => v.sub));
    assert(site.aiAdFilters.every((x) => subs.has(x)), 'a filter has no work behind it');
  });
  await it('Client media: every referenced video, poster and photo file exists and stays under 50 MB', async () => {
    const files = [site.showreel.src, site.showreel.srcSm, site.showreel.poster, ...site.videos.flatMap((v) => [v.src, v.loop, v.poster, v.posterLg]),
      ...Object.entries(site.photos).filter(([k]) => !k.startsWith('_')).flatMap(([, p]) => [480, 960, 1600].flatMap((w) => [`${p.src}-${w}.avif`, `${p.src}-${w}.webp`]).concat(`${p.src}-960.jpg`)),
      ...site.clients.filter((c) => c.logo).map((c) => c.logo)];
    const missing = files.filter((f) => !fs.existsSync(f)); assert(!missing.length, 'missing ' + missing.join(', '));
    const big = files.filter((f) => fs.statSync(f).size > 50 * 1024 * 1024); assert(!big.length, 'too big ' + big.join(', '));
  });
  await it('Video tile opens the modal player (lazy src), full-screen control, Escape closes', async () => {
    // No real videos are supplied yet, so inject a playable tile into the served HTML before main.js binds.
    const vp = await ctx.newPage();
    await vp.route(BASE + 'work/', async (r) => { const res = await r.fetch(); let b = await res.text();
      b = b.replace('<div class="vgrid vgrid-work" id="work-grid">', '<div class="vgrid vgrid-work" id="work-grid"><figure class="vt" data-cat="UGC"><button class="vt-frame" id="qa-vid" type="button" data-video="about:blank" data-type="embed" data-title="QA video">play</button></figure>');
      r.fulfill({ response: res, body: b }); });
    await vp.goto(BASE + 'work/', { waitUntil: 'networkidle' });
    await vp.click('#qa-vid');
    assert(await vp.isVisible('#vmodal'), 'modal not open');
    assert(await vp.$('#vmodal iframe'), 'player not injected');
    assert(await vp.isVisible('#vmodal [data-vfs]'), 'no fullscreen button');
    await vp.keyboard.press('Escape'); assert(!(await vp.isVisible('#vmodal')), 'did not close');
    assert(!(await vp.$('#vmodal iframe')), 'player not torn down');
    await vp.close();
  });

  // Forms
  const formPages = [['enquiry', 'enquire/'], ['contact', 'contact/'], ['academy', 'academy/'], ['careers', 'careers/']];
  for (const [id, p] of formPages) {
    await page.goto(BASE + p, { waitUntil: 'networkidle' });
    const f = `form[data-form="${id}"]`;
    const rec = { form: id, page: '/' + p };
    await it(`[${id}] empty submit is blocked with inline errors`, async () => {
      await page.click(`${f} button[type=submit]`);
      rec.emptyErrors = await page.$$eval(`${f} [aria-invalid=true]`, (e) => e.length);
      assert(rec.emptyErrors > 0, 'no errors'); assert(await page.isVisible(`${f} .form-errsum`), 'no summary');
    });
    await it(`[${id}] invalid email is rejected`, async () => {
      await page.fill(`${f} input[type=email]`, 'not-an-email'); await page.click(`${f} button[type=submit]`);
      assert(await page.getAttribute(`${f} input[type=email]`, 'aria-invalid') === 'true', 'email accepted');
    });
    // fill valid
    await page.evaluate((sel) => {
      const form = document.querySelector(sel);
      form.querySelectorAll('input,select,textarea').forEach((el) => {
        if (el.name === '_gotcha' || el.closest('[data-only][hidden]')) return;
        if (el.type === 'checkbox') { if (el.required || el.closest('[data-req-group]')) { const g = el.closest('[data-req-group]'); if (!g || !g.querySelector('input:checked')) el.checked = true; } return; }
        if (el.type === 'radio') return;
        if (el.tagName === 'SELECT') { if (el.required) el.selectedIndex = 1; return; }
        if (!el.required) return;
        el.value = el.type === 'email' ? 'qa@example.com' : el.type === 'url' ? 'https://example.com/brief' : el.type === 'tel' ? '+00 0000 000000' : el.tagName === 'TEXTAREA' ? 'Automated QA test message — please ignore this submission.' : 'QA Tester';
      });
    }, f);
    await it(`[${id}] valid submit posts JSON to a configured endpoint`, async () => {
      let body = null;
      await page.route('https://formspree.test/**', (r) => { body = r.request().postDataJSON(); r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
      await page.evaluate((fid) => { window.BM.forms[fid].endpoint = 'https://formspree.test/f/qa'; }, id);
      await page.click(`${f} button[type=submit]`);
      await page.waitForFunction((sel) => /Received/.test(document.querySelector(sel + ' .form-status').textContent), f);
      assert(body && body._form === id && body.email === 'qa@example.com', 'bad payload');
      rec.payloadKeys = Object.keys(body).length;
    });
    await it(`[${id}] valid submit goes to the contact page and sends no POST`, async () => {
      let sent = false; page.on('request', (r) => { if (r.method() === 'POST') sent = true; });
      await page.evaluate((sel) => {
        const form = document.querySelector(sel);
        form.querySelectorAll('input,select,textarea').forEach((el) => {
          if (el.name === '_gotcha' || el.closest('[data-only][hidden]')) return;
          if (el.type === 'checkbox') { if (el.required || el.closest('[data-req-group]')) { const g = el.closest('[data-req-group]'); if (!g || !g.querySelector('input:checked')) el.checked = true; } return; }
          if (el.type === 'radio') return;
          if (el.tagName === 'SELECT') { if (el.required) el.selectedIndex = 1; return; }
          if (!el.required) return;
          el.value = el.type === 'email' ? 'qa@example.com' : el.type === 'url' ? 'https://example.com/brief' : el.type === 'tel' ? '+00 0000 000000' : el.tagName === 'TEXTAREA' ? 'Automated QA test message — please ignore this submission.' : 'QA Tester';
        });
      }, f);
      await page.evaluate((fid) => { if (window.BM.forms[fid]) window.BM.forms[fid].endpoint = ''; }, id);
      await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.click(`${f} button[type=submit]`)]);
      assert(/\/contact\/?$/.test(new URL(page.url()).pathname), page.url());
      assert(!sent, 'a POST was sent');
    });
    results.forms.push(rec);
  }
  await page.goto(BASE + 'enquire/?type=brief', { waitUntil: 'networkidle' });
  await it('Enquiry ?type=brief preselects brief and reveals the assets field', async () => {
    assert(await page.isChecked('input[name=type][value=brief]'), 'not checked'); assert(await page.isVisible('#assets'), 'assets hidden');
  });
  await ctx.close();

  // Video pop-up and the Back button: opening a video must never take Back out of the page or the site.
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mp = await mctx.newPage();
  const openFirst = async () => { await mp.evaluate(() => document.querySelector('.vt-frame, .phone, .hv, .reel-frame').scrollIntoView({ block: 'center' })); await mp.click('[data-video]:visible'); await mp.waitForSelector('#vmodal:not([hidden])'); };
  const hidden = () => mp.$eval('#vmodal', (m) => m.hidden);
  await mp.goto(BASE + 'about/', { waitUntil: 'domcontentloaded' });
  await mp.goto(BASE + 'work/', { waitUntil: 'domcontentloaded' });
  await it('video pop-up: opens in page with controls and sound path, no link to the mp4', async () => {
    assert((await mp.$$('a[href$=".mp4"]')).length === 0, 'anchor links to an mp4');
    await openFirst();
    const info = await mp.$eval('#vmodal video', (v) => ({ controls: v.controls, muted: v.muted, src: v.currentSrc || v.src }));
    assert(info.controls && !info.muted && /\.mp4/.test(info.src), JSON.stringify(info));
    assert(/\/work\/$/.test(mp.url()), mp.url());
  });
  await it('video pop-up: browser Back closes it and stays on the page', async () => {
    await mp.goBack(); await mp.waitForTimeout(300);
    assert(await hidden(), 'modal still open'); assert(/\/work\/$/.test(mp.url()), 'left the page: ' + mp.url());
    assert(await mp.$eval('#vmodal [data-vstage]', (e) => e.children.length === 0), 'video not torn down');
  });
  await it('video pop-up: X closes it, and the next Back goes to the previous page (not the video, not out of the site)', async () => {
    await openFirst(); await mp.click('[data-vclose]'); await mp.waitForTimeout(300);
    assert(await hidden(), 'modal still open after X'); assert(/\/work\/$/.test(mp.url()), mp.url());
    await mp.goBack(); await mp.waitForTimeout(500);
    assert(/\/about\/$/.test(mp.url()), 'Back after X went to ' + mp.url()); assert(await hidden(), 'modal re-opened');
    await mp.goForward(); await mp.waitForTimeout(300);
  });
  await it('video pop-up: Escape and backdrop close it without leaving the page', async () => {
    await openFirst(); await mp.keyboard.press('Escape'); await mp.waitForTimeout(300);
    assert(await hidden(), 'Escape did not close'); assert(/\/work\/$/.test(mp.url()), mp.url());
    await openFirst(); await mp.evaluate(() => document.querySelector('#vmodal').click()); await mp.waitForTimeout(300);
    assert(await hidden(), 'backdrop did not close');
  });
  await it('video pop-up: opening twice then Back twice never leaves the site', async () => {
    await openFirst(); await mp.goBack(); await mp.waitForTimeout(200); await openFirst(); await mp.goBack(); await mp.waitForTimeout(300);
    assert(await hidden() && /\/work\/$/.test(mp.url()), mp.url());
  });
  await it('video pop-up: first page in a fresh tab, Back does not exit', async () => {
    const fp = await mctx.newPage(); await fp.goto(BASE, { waitUntil: 'domcontentloaded' });
    await fp.evaluate(() => document.querySelector('.reel-frame, .band-play, [data-video]').scrollIntoView({ block: 'center' }));
    await fp.click('[data-video]:visible'); await fp.waitForSelector('#vmodal:not([hidden])');
    await fp.goBack().catch(() => {}); await fp.waitForTimeout(400);
    assert(/BlueMinch-website\/$/.test(fp.url()), fp.url()); assert(await fp.$eval('#vmodal', (m) => m.hidden), 'still open'); await fp.close();
  });
  await mctx.close();

  const rctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const rp = await rctx.newPage(); await rp.goto(BASE, { waitUntil: 'networkidle' });
  await it('prefers-reduced-motion: content visible without animation', async () => {
    const op = await rp.$eval('.s-numbers .reveal', (e) => getComputedStyle(e).opacity);
    const anim = await rp.$eval('.marquee-track', (e) => getComputedStyle(e).animationName);
    assert(op === '1' && anim === 'none', `opacity ${op}, animation ${anim}`);
  });
  await it('prefers-reduced-motion: no video autoplays (posters only)', async () => {
    await rp.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
    await rp.waitForTimeout(500);
    const loaded = await rp.$$eval('video[data-lazy]', (vs) => vs.filter((v) => v.getAttribute('src') || !v.paused).length);
    const total = await rp.$$eval('video[data-lazy]', (vs) => vs.length);
    assert(total > 0 && loaded === 0, `${loaded} of ${total} loops loaded`);
  });
  await rctx.close();
  await browser.close(); server.close();

  // Report
  const ok = results.failures.length === 0;
  const md = `# QA report\n\nGenerated ${new Date().toISOString()} by \`npm test\` (Playwright ${require('playwright/package.json').version}).\n\n**Result: ${ok ? 'PASS' : 'FAIL'}** — ${results.pages.length} pages × 3 viewports (1440 / 390 / 360), ${results.links.checked} internal links, ${results.interactions.length} interaction checks.\n\n| Page | HTTP | h1 | JSON-LD | Overflow 1440 / 390 / 360 | Errors |\n|---|---|---|---|---|---|\n${results.pages.map((r) => `| \`${r.path}\` | ${r.status} | ${r.h1} | ${(r.ld || []).join(', ')} | ${['desktop', 'mobile', 'small'].map((v) => (r.overflow[v] === 'ok' ? 'ok' : 'OVERFLOW')).join(' / ')} | ${r.errors.length ? r.errors.join('<br>') : 'none'} |`).join('\n')}\n\n## Interactions & forms\n\n| Check | Result |\n|---|---|\n${results.interactions.map(([n, r]) => `| ${n} | ${r} |`).join('\n')}\n\n## Broken links\n\n${results.links.broken.length ? results.links.broken.map((b) => '- ' + b).join('\n') : 'None.'}\n`;
  fs.writeFileSync('docs/TEST-REPORT.md', md);
  console.log(`\n${ok ? 'PASS' : 'FAIL'}: ${results.failures.length} failure(s). Report → docs/TEST-REPORT.md`);
  process.exit(ok ? 0 : 1);
})().catch((e) => { console.error(e); server.close(); process.exit(1); });
