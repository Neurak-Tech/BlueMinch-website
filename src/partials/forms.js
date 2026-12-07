// Form partials. A valid submit goes to the contact page for now. An endpoint, when set, also receives a JSON POST.
const { esc, label, pic } = require('../lib');

const f = {
  text: (name, lab, o = {}) => `<div class="field${o.half ? ' half' : ''}"${o.only ? ` data-only="${o.only}"` : ''}>
    <label for="${o.id || name}">${esc(lab)}${o.req ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="opt">(optional)</span>'}</label>
    <input id="${o.id || name}" name="${name}" type="${o.type || 'text'}"${o.req ? ' required' : ''}${o.ac ? ` autocomplete="${o.ac}"` : ''}${o.pattern ? ` pattern="${o.pattern}"` : ''}${o.min ? ` minlength="${o.min}"` : ''} aria-describedby="${o.id || name}-err">
    <p class="err" id="${o.id || name}-err" aria-live="polite"></p></div>`,
  area: (name, lab, o = {}) => `<div class="field full"${o.only ? ` data-only="${o.only}"` : ''}>
    <label for="${name}">${esc(lab)}${o.req ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="opt">(optional)</span>'}</label>
    <textarea id="${name}" name="${name}" rows="${o.rows || 5}"${o.req ? ' required' : ''}${o.min ? ` minlength="${o.min}"` : ''} aria-describedby="${name}-err"></textarea>
    <p class="err" id="${name}-err" aria-live="polite"></p></div>`,
  select: (name, lab, opts, o = {}) => `<div class="field${o.half ? ' half' : ''}">
    <label for="${name}">${esc(lab)}${o.req ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="opt">(optional)</span>'}</label>
    <select id="${name}" name="${name}"${o.req ? ' required' : ''} aria-describedby="${name}-err"><option value="">Select…</option>${opts.map((x) => `<option>${esc(x)}</option>`).join('')}</select>
    <p class="err" id="${name}-err" aria-live="polite"></p></div>`,
  checks: (name, lab, opts, o = {}) => `<fieldset class="field full checks"${o.req ? ' data-req-group' : ''} aria-describedby="${name}-err">
    <legend>${esc(lab)}${o.req ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="opt">(optional)</span>'}</legend>
    <div class="chips">${opts.map((x, i) => `<label class="chip"><input type="checkbox" name="${name}" value="${esc(x)}"><span>${esc(x)}</span></label>`).join('')}</div>
    <p class="err" id="${name}-err" aria-live="polite"></p></fieldset>`,
  consent: () => `<div class="field full consent"><label class="check"><input type="checkbox" name="consent" id="consent" required aria-describedby="consent-err"><span>I agree that Blue Minch may use these details to respond to this request, as described in the <a href="{{root}}privacy-policy/">Privacy Policy</a>. <span class="req" aria-hidden="true">*</span></span></label><p class="err" id="consent-err" aria-live="polite"></p></div>`,
  hp: () => `<div class="hp" aria-hidden="true"><label>Leave this empty<input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label></div>`
};

const shell = (id, title, inner, submit) => `<form class="bm-form" data-form="${id}" novalidate aria-labelledby="${id}-h">
  <h2 id="${id}-h" class="sr">${esc(title)}</h2>
  <div class="form-errsum" role="alert" tabindex="-1" hidden></div>
  <div class="fields">${inner}${f.consent()}${f.hp()}</div>
  <div class="form-foot"><button class="btn btn-primary" type="submit"><span>${esc(submit)}</span><svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button>
  <p class="form-status mono" role="status" aria-live="polite"></p></div>
</form>`;

const services = ['AI Video Ads', 'AI MicroDrama', 'White-Label Video Production', 'UGC Content', 'Podcast Editing', 'Influencer Marketing'];

module.exports = {
  enquiry: (site) => shell('enquiry', 'Free sample or production brief', `
    <fieldset class="field full seg" aria-describedby="type-err"><legend>What do you need? <span class="req" aria-hidden="true">*</span></legend>
      <div class="seg-opts"><label><input type="radio" name="type" value="sample" checked><span>Get a free sample</span></label><label><input type="radio" name="type" value="brief"><span>Submit a production brief</span></label></div></fieldset>
    ${f.text('name', 'Full name', { req: true, ac: 'name', half: true, min: 2 })}
    ${f.text('email', 'Work email', { req: true, type: 'email', ac: 'email', half: true })}
    ${f.text('company', 'Company / agency', { req: true, ac: 'organization', half: true })}
    ${f.text('role', 'Your role', { half: true, ac: 'organization-title' })}
    ${f.text('phone', 'Phone / WhatsApp', { type: 'tel', ac: 'tel', half: true, pattern: '[0-9+()\\-\\s]{7,20}' })}
    ${f.text('website', 'Brand website', { type: 'url', half: true, ph: 'https://' })}
    ${f.checks('services', 'Which solutions?', services, { req: true })}
    ${f.select('volume', 'Expected volume', ['1–10 videos', '10–50 videos', '50–200 videos', '200+ videos', 'Ongoing / monthly retainer', 'Not sure yet'], { half: true })}
    ${f.select('deadline', 'Timeline', ['ASAP', 'Within 1 week', '2–4 weeks', '1–3 months', 'Flexible'], { half: true })}
    ${f.checks('languages', 'Languages needed', site.languages.map((l) => l.name))}
    ${f.text('assets', 'Link to scripts, storyboards or references', { type: 'url', ph: 'https://drive.google.com/…', only: 'brief' })}
    ${f.area('brief', 'Tell us about the brief', { req: true, min: 20, ph: 'Formats, durations, references, what a win looks like…' })}
  `, 'Send request'),
  contact: () => shell('contact', 'Contact Blue Minch', `
    ${f.text('name', 'Full name', { req: true, ac: 'name', half: true, min: 2 })}
    ${f.text('email', 'Email', { req: true, type: 'email', ac: 'email', half: true })}
    ${f.text('company', 'Company', { ac: 'organization', half: true })}
    ${f.text('phone', 'Phone', { type: 'tel', ac: 'tel', half: true, pattern: '[0-9+()\\-\\s]{7,20}' })}
    ${f.select('topic', 'Topic', ['New project', 'White-label partnership', 'Press / media', 'Vendor / partnership', 'Something else'], { req: true })}
    ${f.area('message', 'Message', { req: true, min: 10 })}
  `, 'Send message'),
  academy: () => shell('academy', 'Apply to Blue Minch Academy', `
    ${f.text('name', 'Full name', { req: true, ac: 'name', half: true, min: 2 })}
    ${f.text('email', 'Email', { req: true, type: 'email', ac: 'email', half: true })}
    ${f.text('phone', 'Phone / WhatsApp', { req: true, type: 'tel', ac: 'tel', half: true, pattern: '[0-9+()\\-\\s]{7,20}' })}
    ${f.text('city', 'City / town', { req: true, ac: 'address-level2', half: true })}
    ${f.select('experience', 'Editing experience', ['None — complete beginner', 'Some self-taught editing', 'Freelance / hobby projects', 'Professional experience'], { req: true, half: true })}
    ${f.select('laptop', 'Do you have your own laptop?', ['Yes', 'No'], { half: true })}
    ${f.text('portfolio', 'Link to any work (if you have it)', { type: 'url', ph: 'https://' })}
    ${f.area('why', 'Why do you want to become a video editor?', { req: true, min: 20 })}
  `, 'Apply now'),
  quick: (ctx) => `<dialog class="qe" id="qe" aria-labelledby="qe-h">
  <div class="qe-grid">
    <div class="qe-media" aria-hidden="true">${pic(ctx, 'team-office', { eager: true, sizes: '(min-width:720px) 18rem, 46vw', pcls: 'qe-pin qe-pin-a' })}${pic(ctx, 'army-3', { eager: true, sizes: '(min-width:720px) 18rem, 46vw', pcls: 'qe-pin qe-pin-b' })}</div>
    <form class="bm-form" data-form="quick" novalidate>
      <div class="qe-top">${label('Quick enquiry')}<button class="qe-x" type="button" data-qe-close aria-label="Close">✕</button></div>
      <h2 id="qe-h">Send a quick brief.</h2>
      <p class="qe-lead">Your name and what you need. We’ll take you to the contact page.</p>
      <div class="form-errsum" role="alert" tabindex="-1" hidden></div>
      <div class="fields">
        ${f.text('name', 'Full name', { id: 'qe-name', req: true, ac: 'name', min: 2 })}
        ${f.area('note', 'What should we make?', { req: true, min: 8, rows: 3 })}
        ${f.consent()}${f.hp()}
      </div>
      <div class="form-foot"><button class="btn btn-primary" type="submit"><span>Continue</span><svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button>
      <p class="form-status mono" role="status" aria-live="polite"></p></div>
    </form>
  </div>
</dialog>`,
  careers: () => shell('careers', 'Apply to Blue Minch', `
    ${f.text('name', 'Full name', { req: true, ac: 'name', half: true, min: 2 })}
    ${f.text('email', 'Email', { req: true, type: 'email', ac: 'email', half: true })}
    ${f.text('phone', 'Phone / WhatsApp', { req: true, type: 'tel', ac: 'tel', half: true, pattern: '[0-9+()\\-\\s]{7,20}' })}
    ${f.text('city', 'Current city', { ac: 'address-level2', half: true })}
    ${f.select('area', 'Pick your battlefield', ['Video editing', 'AI video production', 'Motion graphics', 'Creative and scripting', 'Production management', 'Business development', 'Operations', 'Internship'], { req: true, half: true })}
    ${f.select('relocate', 'Open to relocating?', ['Yes', 'No', 'Maybe'], { half: true })}
    ${f.text('portfolio', 'Portfolio / showreel link', { req: true, type: 'url', ph: 'https://' })}
    ${f.text('cv', 'CV link (Drive, Dropbox…)', { type: 'url', ph: 'https://' })}
    ${f.area('about', 'Tell us what you’re great at', { req: true, min: 20 })}
  `, 'Send application')
};
