const { esc, btn, waLink } = require('../lib');
const nav = require('./nav');

function head(ctx, meta) {
  const s = ctx.site;
  const canonical = s.site.url.replace(/\/$/, '') + '/' + (meta.file === '404.html' ? '' : meta.path);
  const og = s.site.url.replace(/\/$/, '') + '/' + s.site.ogImage;
  const title = meta.path === '' ? meta.title : `${meta.title} | ${s.brand.shortName}`;
  const ld = (meta.jsonld || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n');
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(meta.description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="${s.site.themeColor}">
<meta name="color-scheme" content="light">
${meta.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">'}
${meta.noindex ? '' : `<link rel="alternate" hreflang="en-IN" href="${esc(canonical)}">
<link rel="alternate" hreflang="x-default" href="${esc(canonical)}">
<meta name="author" content="${esc(s.brand.shortName)}">
<meta name="geo.region" content="${esc(s.location.regionCode)}">
<meta name="geo.placename" content="${esc(s.location.city)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(s.brand.name)}">
<meta property="og:locale" content="${s.site.locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(s.brand.name)} — AI video marketing agency in ${esc(s.location.city)}, ${esc(s.location.region)}"><meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(meta.description)}">
<meta name="twitter:image" content="${esc(og)}">
<meta name="twitter:image:alt" content="${esc(s.brand.name)} — AI video marketing agency in ${esc(s.location.city)}, ${esc(s.location.region)}">
<link rel="icon" href="${ctx.asset('img/favicon.ico')}" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="${ctx.asset('img/favicon-32.png')}">
<link rel="apple-touch-icon" href="${ctx.asset('img/apple-touch-icon.png')}">
<link rel="manifest" href="${ctx.url('site.webmanifest')}">
<link rel="preload" href="${ctx.asset('fonts/Anton-400.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${ctx.asset('fonts/Inter-400-800.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${ctx.asset('css/fonts.css')}">
<link rel="stylesheet" href="${ctx.asset('css/main.css')}">
<style>:root{--blue:${s.design.accent};--pop:${s.design.pop}}</style>
${ld}
</head>`;
}

function header(ctx, meta) {
  const cur = (p) => (meta.path === p ? ' aria-current="page"' : '');
  const inSol = meta.path.startsWith('solutions/');
  const sol = nav.solutions.map((n, i) => `<li class="${n.flagship ? 'flag' : ''}"><a href="${ctx.url(n.path)}"${cur(n.path)}><span class="mono dd-n">0${i + 1}</span><span class="dd-t">${esc(n.short || n.name)}</span><span class="dd-b">${esc(n.blurb)}</span></a></li>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<div class="utility" role="navigation" aria-label="Secondary">
  <div class="wrap utility-in"><span class="mono ut-tc"><span class="rec"></span> ${esc(ctx.site.brand.core)}</span>
  <ul>${nav.secondary.map((n) => `<li><a href="${ctx.url(n.path)}"${cur(n.path)}>${esc(n.name)}</a></li>`).join('')}</ul></div>
</div>
<header class="site-header" data-header>
  <div class="wrap hdr">
    <a class="brand" href="${ctx.url('')}" aria-label="${esc(ctx.site.brand.shortName)} — home"><img src="${ctx.asset('img/logo-color.png')}" alt="${esc(ctx.site.brand.name)}" width="404" height="118"></a>
    <nav class="main-nav" aria-label="Primary">
      <ul>
        <li class="has-dd" data-dd><button class="dd-btn${inSol ? ' is-cur' : ''}" type="button" aria-expanded="false" aria-controls="dd-sol">Solutions<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>
          <div class="dd" id="dd-sol"><ul>${sol}</ul><a class="dd-all mono" href="${ctx.url('solutions/')}">All solutions →</a></div></li>
        ${nav.primary.map((n) => `<li><a href="${ctx.url(n.path)}"${cur(n.path)}>${esc(n.name)}</a></li>`).join('')}
      </ul>
    </nav>
    ${btn(ctx.url('enquire/'), 'Get a Free Sample', 'primary', ' data-hdr-cta')}
    <button class="burger" type="button" aria-expanded="false" aria-controls="mmenu" data-burger><span class="sr">Menu</span><span class="bars" aria-hidden="true"></span></button>
  </div>
</header>
<div class="mmenu" id="mmenu" role="dialog" aria-modal="true" aria-label="Menu" hidden>
  <div class="mmenu-in">
    <div class="mm-dd">
      <button class="mm-dd-btn" type="button" aria-expanded="false" aria-controls="mm-sol">Solutions<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>
      <ul class="mm-sol" id="mm-sol" hidden>${nav.solutions.map((n, i) => `<li><a href="${ctx.url(n.path)}"${cur(n.path)}><span class="mono">0${i + 1}</span>${esc(n.short || n.name)}</a></li>`).join('')}</ul>
    </div>
    <ul class="mm-main">${[...nav.primary, ...nav.secondary].map((n) => `<li><a href="${ctx.url(n.path)}"${cur(n.path)}>${esc(n.name)}</a></li>`).join('')}</ul>
    ${btn(ctx.url('enquire/'), 'Get a Free Sample')}
  </div>
</div>`;
}

function footnotes() {
  return '';
}

function footer(ctx) {
  const s = ctx.site;
  const socials = s.social.filter((x) => x.url);
  const wa = waLink(ctx);
  const contactRows = [
    s.contact.email && `<dt class="mono">Email</dt><dd><a href="mailto:${esc(s.contact.email)}">${esc(s.contact.email)}</a></dd>`,
    s.contact.phone && `<dt class="mono">Phone</dt><dd><a href="tel:${esc(s.contact.phone)}">${esc(s.contact.phone)}</a></dd>`,
    wa && `<dt class="mono">WhatsApp</dt><dd><a href="${wa}" target="_blank" rel="noopener">Message us</a></dd>`
  ].filter(Boolean).join('');
  return `<footer class="site-footer">
  <div class="wrap">
    <p class="foot-mega" aria-hidden="true">EXECUTION IS <span class="word-pop">EVERYTHING</span>.</p>
    <div class="foot-cols">
      <div class="foot-brand">
        <img src="${ctx.asset('img/logo-color.png')}" alt="${esc(s.brand.name)}" width="202" height="59" loading="lazy">
        ${contactRows ? `<dl class="foot-contact">${contactRows}</dl>` : ''}
        ${socials.length ? `<ul class="socials">${socials.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a></li>`).join('')}</ul>` : ''}
      </div>
      <nav aria-label="Solutions"><h2 class="foot-h mono">Solutions</h2><ul>${nav.solutions.map((n) => `<li><a href="${ctx.url(n.path)}">${esc(n.short || n.name)}</a></li>`).join('')}</ul></nav>
      <nav aria-label="Company"><h2 class="foot-h mono">Company</h2><ul>${nav.company.map((n) => `<li><a href="${ctx.url(n.path)}">${esc(n.name)}</a></li>`).join('')}</ul></nav>
    </div>
    <div class="foot-base mono"><span>© 2024 ${esc(s.brand.legalName || s.brand.name)}. All rights reserved.</span>
      <span><a href="${ctx.url('privacy-policy/')}">Privacy</a> · <a href="${ctx.url('terms-and-conditions/')}">Terms</a></span></div>
  </div>
</footer>
<div class="sticky-cta" data-sticky-cta>${btn(ctx.url('enquire/'), 'Get a Free Sample')}</div>
<div class="vmodal" id="vmodal" role="dialog" aria-modal="true" aria-label="Video player" hidden>
  <div class="vmodal-bar"><span class="mono" data-vtitle></span><span><button type="button" class="vm-btn" data-vfs>Full screen</button><button type="button" class="vm-btn" data-vclose>Close ✕</button></span></div>
  <div class="vmodal-stage" data-vstage></div>
</div>`;
}

function render(ctx, meta, body) {
  return `${head(ctx, meta)}
<body class="${meta.bodyClass || ''}">
${header(ctx, meta)}
<main id="main" tabindex="-1">
${body}
${footnotes(ctx)}
</main>
${footer(ctx)}
<script>window.BM=${JSON.stringify({ forms: ctx.site.forms, root: ctx.root })};</script>
<script src="${ctx.asset('js/main.js')}" defer></script>
</body>
</html>
`;
}

module.exports = { render };
