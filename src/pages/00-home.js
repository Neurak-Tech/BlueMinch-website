// Homepage — PRD §9, sections S01–S14 with the PRD's exact headlines and copy.
const { esc, label, btn, photo, clientWall, timeline, ctaBand, chip, fp, vById, answerBlock, slideshow, ACADEMY_SLIDES, SILIGURI_PATH, processH2 } = require('../lib');
const nav = require('../partials/nav');

module.exports = {
  path: '',
  title: 'Blue Minch® — AI Video Marketing Agency in Siliguri',
  navTitle: 'Home',
  description: 'Siliguri-based AI video marketing agency. AI video ads, UGC, influencer marketing, MicroDrama, podcast editing and white-label production at unbelievable turnaround.',
  bodyClass: 'home',
  body(ctx) {
    const s = ctx.site;
    const clients = clientWall(ctx);
    const svcDesc = {
      'AI Video Ads': 'High-volume AI ad production for brands that never stop testing. Send the script. Start the clock.',
      'AI MicroDrama': 'Episodic AI fiction with consistent characters and worlds — entire series, not single scenes.',
      'White-Label Video Production': 'The invisible production force behind your agency. You win the client. We handle the rest.',
      'UGC Content': 'Real humans and virtual humans. Content made for the feed, not the billboard.',
      'Podcast Editing': 'From raw conversations to polished episodes and short-form cuts.',
      'Influencer Marketing': 'Smaller followings. Meaningful connections.'
    };
    
    const advRows = [
      ['astrotalk-ai-ad', 'dashverse-ai-ad', 'speakx-news', 'kuku-commando'],
      ['frnd-ai-ugc', 'learnup-ugc', 'ugc-buddy-1', 'inf-reel-1'],
      ['superup', 'voxy-avatar-ad', 'beast-tamer', 'bullet-talking-head']
    ];
    const advCell = (id, live) => {
      const v = vById(ctx, id);
      const vid = live ? `<video style="${fp(v)}" muted loop playsinline preload="none" data-lazy="${ctx.url(v.loop)}" poster="${ctx.url(v.poster)}" aria-hidden="true"></video>` : '';
      return `<div class="adv-cell"><img style="${fp(v)}" src="${ctx.url(v.poster)}" alt="" width="360" height="640" decoding="async">${vid}</div>`;
    };
    const advGallery = `<div class="adv-reels" aria-hidden="true">${advRows.map((row) => `<div class="adv-row"><div class="adv-track">${[...row, ...row].map((id) => advCell(id, true)).join('')}</div></div>`).join('')}</div><div class="adv-veil" aria-hidden="true"></div>`;

    return `
<!-- S01 Hero — L-hero / paper -->
<section class="s-hero L-hero tone-paper" aria-labelledby="h1">
  <div class="wrap">
    <div class="hero-top mono reveal"><span>Blue Minch® / Video marketing agency</span><span>Est. ${esc(s.brand.founded)}</span><span class="hide-sm">${esc(s.brand.origin)}</span></div>
    <h1 id="h1" class="display split">We make ${chip('speakx-news', { eager: true })} <span class="word-blue">videos</span>.<br>A lot ${chip('buddy-1', { eager: true })} of them.</h1>
    <div class="hero-foot">
      <p class="lead reveal">“We’re a high-volume, AI-enabled video production company built for brands that need ridiculous production bandwidth, fast turnaround and precise execution.”</p>
      <div class="btns reveal">${btn(ctx.url('enquire/'), 'Get a Free Sample')}${btn(ctx.url('work/'), 'Watch Our Work', 'ghost')}</div>
    </div>
  </div>
</section>

<!-- Showreel band — L-bleed / image (client footage, muted loop; tap for full screen) -->
<section class="s-band s-band-reel L-bleed tone-image" aria-label="Showreel">
  <div class="band-media"><video class="band-video" muted loop playsinline preload="none" data-lazy="${ctx.url(s.showreel.src)}" data-lazy-sm="${ctx.url(s.showreel.srcSm)}" poster="${ctx.url(s.showreel.poster)}" aria-hidden="true"></video></div>
  <div class="wrap band-cap"><p class="band-kicker mono">Ads · AI · UGC · MicroDrama · Podcasts · Influencers</p><p class="band-line">Ridiculous bandwidth.<br><span class="word-blue">Unbelievable TAT</span>.</p>
    <button class="btn btn-ghost band-play" type="button" data-video="${ctx.url(s.showreel.src)}" data-poster="${ctx.url(s.showreel.poster)}" data-orient="landscape" data-type="file" data-title="${esc(s.showreel.title)}"><span>Play the reel</span><svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg></button></div>
</section>

<!-- Answer-first entity block (AEO / local SEO) — L-answer / paper -->
${answerBlock(ctx, { tone: 'paper', kicker: 'The short answer', h: 'What is Blue Minch?', lead: 'Blue Minch is an AI-enabled video marketing and production agency. It makes AI video ads, AI MicroDrama, UGC, influencer campaigns, podcast edits and white-label video for brands across India, with an in-house team of 150+ professionals.' })}

<!-- S02 Client logos — L-marquee / white -->
<section class="s-clients L-marquee tone-white" aria-labelledby="clients-h">
  <div class="wrap center-head">
    ${label('01 — Clients')}<h2 id="clients-h" class="h3 reveal">Good company to be in.</h2>
    <p class="reveal small muted">“We work with ambitious brands that don’t have the luxury of waiting. Brands that need content at scale, fast execution and production partners who can keep up.”</p>
  </div>
  <div class="logo-band" aria-label="Clients: ${esc(clients.list.map((c) => c.name).join(', '))}">${clients.html}</div>
</section>

<!-- S03 Production numbers — L-statsimg / black + image -->
<section class="s-numbers L-statsimg tone-ink" aria-labelledby="num-h">
  <div class="wrap">
    ${label('02 — Capacity')}
    <h2 id="num-h" class="h2 reveal">The numbers go hard.</h2>
    <div class="numbers numbers-huge">
      ${['professionals', 'workstations', 'space', 'aiMinutes', 'dramaHours', 'aiScale'].map((id) => ctx.stat(id, 'num-row reveal')).join('')}
    </div>
  </div>
</section>

<!-- S04 Product overview — L-bento / paper -->
<section class="s-firepower L-bento tone-paper" aria-labelledby="fp-h">
  <div class="wrap">
    <div class="split-head">${label('03 — Solutions')}<h2 id="fp-h" class="h2 reveal">Pick your ${chip('kuku-commando')} firepower.</h2></div>
    <ol class="bento">
      ${nav.solutions.map((n, i) => `<li class="bt bt-${i + 1} reveal">
        <a href="${ctx.url(n.path)}">
          ${btArt(ctx, i)}
          <span class="bt-n mono">0${i + 1}</span>
          <span class="bt-name">${esc(n.name)}</span>
          <span class="bt-d">${esc(svcDesc[n.name])}</span>
          <span class="bt-go mono">View service →</span>
        </a></li>`).join('')}
      </ol>
    <p class="more">${btn(ctx.url('work/'), 'See the full portfolio', 'ghost')}</p>
  </div>
</section>

<!-- S05 Production advantage — L-sticky / blue -->
<section class="s-adv L-sticky tone-blue" aria-labelledby="adv-h">
  ${advGallery}
  <div class="wrap sticky-grid">
    <div class="sticky-col">${label('04 — Why us')}<h2 id="adv-h" class="h2 reveal">Your deadline is our <span class="nw">warm-up.</span></h2>
      <p class="reveal">Speed isn’t a slogan here. It comes from how we’re built: ${ctx.fig('professionals')} full-time professionals on ${ctx.fig('workstations')} in-house workstations, a residential editor ecosystem, our own academy feeding new talent, and AI-enabled workflows checked by people.</p></div>
    <ul class="sticky-list">
      ${[['Ridiculous bandwidth', `With a team of ${ctx.figText('professionals')} on ${ctx.figText('workstations')} workstations, we decide our own capacity.`], ['Unbelievable TAT', `Standard AI ads are built for ${ctx.figText('adTat')}, because the editors are already on the floor when the brief arrives.`], ['Surgical precision', 'The same in-house team that makes the file checks it against the brief before it ships.'], ['In-house production control', `The job stays on our ${ctx.figText('space')} floor. We don’t pass it to a vendor halfway through.`], ['Scale without growing pains', `The academy feeds the floor, so the team can grow in ${ctx.figText('expansion')} instead of a hiring scramble.`], ['AI-powered, human-perfected', 'AI shortens the make. A person still signs off every file against the brief.']]
        .map(([t, d], i) => `<li class="reveal"><span class="mono">0${i + 1}</span><h3>${esc(t)}</h3><p>${d}</p></li>`).join('')}
    </ul>
  </div>
</section>

<!-- S07 Meet the Army — L-collage / paper -->
<section class="s-army L-collage tone-paper" aria-labelledby="army-h">
  <div class="wrap collage-grid">
    <div class="collage-text">${label('05 — The team')}<h2 id="army-h" class="h2 reveal">Meet the army.</h2>
      <p class="quote-serif reveal">“150+ creative minds. One mission. Relentless execution.”</p></div>
    <div class="collage wide">
      ${photo(ctx, 'army-1', 'cl cl-a')}${photo(ctx, 'army-2', 'cl cl-b')}${photo(ctx, 'army-3', 'cl cl-c')}
    </div>
  </div>
</section>

<!-- S08 Academy — L-split / orange -->
<section class="s-academy L-split tone-pop" aria-labelledby="ac-h">
  <div class="wrap split-5050">
    <div class="split-media split-photo">${slideshow(ctx, ACADEMY_SLIDES, { aria: 'Photos from Blue Minch Academy' })}</div>
    <div class="ac-body">
      ${label('06 — Academy')}<h2 id="ac-h" class="h2 reveal">While others hire, we build.</h2>
      <p class="lead">“Blue Minch Academy trains aspiring video editors through free practical training, creating a continuous talent pipeline for the production industry.”</p>
      <div class="facts">
        <div class="stat"><span class="fig"><span class="fig-v">Free</span></span><span class="stat-l">practical education</span></div>
        ${ctx.stat('studentsTrained')}${ctx.stat('batchSize')}
      </div>
      <ul class="ticks"><li>Hands-on, practical video editing</li><li>Production-oriented training</li><li>A continuous talent pipeline for the industry</li></ul>
      ${btn(ctx.url('academy/'), 'Explore the Academy', 'dark')}
    </div>
  </div>
</section>

<!-- S09 Residential ecosystem — L-asym / white -->
<section class="s-resi L-asym tone-white" aria-labelledby="resi-h">
  <div class="wrap asym-grid">
    <div class="asym-big">${ctx.shown('residential') ? `<span class="asym-num">${ctx.fig('residential', { unit: false })}</span><span class="mono asym-cap">${ctx.label('residential')}</span>` : ''}</div>
    <div>
      ${label('07 — Residential ecosystem')}
      <h2 id="resi-h" class="h2 reveal">Talent lives here. Literally.</h2>
      <p class="lead reveal">“Our residential editor ecosystem helps us build, onboard and coordinate production talent at scale.”</p>
      <ul class="icons">
        ${[['home', 'Accommodation for our editing workforce'], ['build', 'Build talent'], ['onboard', 'Onboard faster'], ['coord', 'Coordinate at scale']].map(([k, t]) => `<li class="reveal">${ICONS[k]}<span>${t}</span></li>`).join('')}
      </ul>
    </div>
  </div>
</section>

<!-- S10 Production workflow — L-timeline / paper -->
<section class="s-flow L-timeline tone-paper" aria-labelledby="flow-h">
  <div class="wrap">
    <div class="split-head">${label('08 — Workflow')}<h2 id="flow-h" class="h2 reveal">${processH2('Brief. Build. Ship. Repeat.')}</h2></div>
    ${timeline([{ t: 'Drop the brief', d: 'Scripts, storyboards, references, requirements.' }, { t: 'Test the waters', d: 'Start with a free sample.' }, { t: 'Unleash the army', d: 'We put the right team on your volume.' }, { t: 'Ship, scale, repeat', d: 'Deliver, test, go again.', cta: { href: ctx.url('enquire/'), label: 'Try now' } }])}
  </div>
</section>

<!-- S11 Languages — L-statement / black -->
<section class="s-lang L-statement tone-ink" aria-labelledby="lang-h">
  <div class="wrap">
    ${label('09 — Languages')}
    <h2 id="lang-h" class="statement reveal">We speak content. <em class="serif">In <span class="word-pop">ten languages</span>.</em></h2>
    <ul class="langs">${s.languages.map((l, i) => `<li class="reveal${l.name === 'Hindi' || l.name === 'English' ? ' hot' : i % 3 === 1 ? ' alt' : ''}"><span class="ln">${esc(l.name)}</span>${l.native !== l.name ? `<span class="lnat" lang="${LANGCODE[l.name]}">${esc(l.native)}</span>` : ''}</li>`).join('')}</ul>
    <p class="note mono">Content is produced in the language selected by the client, subject to the specific production requirements and availability of appropriate talent.</p>
  </div>
</section>

<!-- S12 Company origin — photo background, text over the bridge -->
<section class="s-origin origin-photo L-quote tone-image" aria-labelledby="or-h">
  <div class="origin-media" aria-hidden="true"><img src="${ctx.url('assets/media/p/origin-bridge.jpg')}" alt="" width="1024" height="682"></div>
  <div class="wrap quote-wrap origin-copy">
    ${label('10 — Origin')}
    <h2 id="or-h" class="h2 reveal">From the Chicken’s Neck of India.</h2>
    <blockquote class="manifesto reveal"><p><span class="origin-founded">Founded in ${esc(s.brand.founded)}.</span> <em class="serif">“Geography should never define ambition.”</em></p></blockquote>
    <p class="reveal">Not Mumbai. Not Bangalore. Not Delhi. We built a high-volume video production company in Siliguri, West Bengal — one of India’s most unconventional addresses — and we’re proud of it.</p>
    <div class="btns">${btn(ctx.url('about/'), 'Our story', 'ghost')}</div>
  </div>
</section>

<!-- S13 FAQs -->
${ctx.faq([
  { q: 'Is Blue Minch a video marketing agency in Siliguri?', a: `Yes. Blue Minch is based in ${esc(s.location.city)}, ${esc(s.location.region)}, and was founded in ${esc(s.brand.founded)}. We are an AI-enabled video marketing and production agency, making AI video ads, UGC, influencer campaigns, MicroDrama and podcast edits for brands in Siliguri, North Bengal and across India. <a href="${ctx.url(SILIGURI_PATH)}">More about our Siliguri agency</a>.` },
  { q: 'Can businesses work with you?', a: `Yes. Share your brief through the <a href="${ctx.url('enquire/')}">enquiry form</a> and we’ll agree a free sample first. We produce in Tamil, Telugu, Kannada and Malayalam as well as English, so local campaigns don’t need a translation step.` },
  { q: 'What can Blue Minch produce?', a: 'AI video ads, AI MicroDrama, white-label video production, UGC content, podcast editing and influencer marketing — executed in-house by a team of ' + ctx.figText('professionals') + ' full-time professionals.' },
  { q: 'How fast is your turnaround?', a: `Standard AI ads are built for ${ctx.fig('adTat')} delivery, UGC typically takes ${ctx.fig('ugcTat')}, and a standard MicroDrama turnaround is ${ctx.fig('dramaTat')}. Complex briefs, client approvals and creator availability affect timelines, so every schedule is agreed before production starts.` },
  { q: 'Can I get a free sample?', a: `Yes. <a href="${ctx.url('enquire/')}">Request a free sample</a> with your brief and we’ll agree what the sample covers.` },
  { q: 'How do you use AI in production?', a: 'Our workflows are AI-powered and human-perfected: AI reduces production time, and our team checks every deliverable against the agreed requirements.' },
  { q: 'Do you offer white-label production for agencies?', a: `Yes. We work as the production team behind agencies — you keep the client and the spotlight. <a href="${ctx.url('solutions/white-label-video-production/')}">See white-label production</a>.` },
  { q: 'How much volume can you handle?', a: `High volume is what we’re built for: ${ctx.figText('professionals')} professionals, ${ctx.figText('workstations')} workstations, and the ability to expand the workforce in ${ctx.figText('expansion')}.` },
  { q: 'Which languages do you produce in?', a: s.languages.map((l) => l.name).join(', ') + ' — subject to the specific production requirements and availability of appropriate talent.' },
  { q: 'How does pricing work?', a: 'Pricing depends on formats, volume and timelines, so we quote per brief. Share your requirements and we’ll come back with a proposal.' }
])}

<!-- S14 Final CTA -->
${ctaBand(ctx, s.closingLine.text, { tone: 'blue', kicker: 'Your move', sub: 'Give us a brief. Experience our execution.' })}
`;
  }
};

const ICONS = {
  home: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 22 24 8l18 14v18H30V28H18v12H6z" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  build: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40h32M14 40V24h20v16M18 24V14h12v10" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  onboard: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="20" cy="16" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 40c0-8 6-13 14-13s14 5 14 13M34 18h10M39 13v10" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  coord: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="36" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="24" cy="36" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 15l6 16M32 15l-6 16M17 12h14" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
};
const LANGCODE = { Tamil: 'ta', Telugu: 'te', Kannada: 'kn', Malayalam: 'ml', Hindi: 'hi', Bengali: 'bn', Punjabi: 'pa', Marwari: 'mwr', Nepali: 'ne', English: 'en' };
module.exports.ICONS = ICONS;
// Bento tile media: a real clip per service, framed on the face (object-position from the clip's focal point).
// Tiles 2 (White-Label, Instagram) and 4 (Podcast, YouTube) use clips listed under `bento` in content/site.json.
// Every tile is a muted loop that starts when scrolled into view and keeps running until it leaves the screen.
const BT_VIDEO = { 0: 'astrotalk-ai-ad', 1: 'mystical-boy', 3: 'ugc-buddy-1', 5: 'inf-reel-3' };
function btArt(ctx, i) {
  const v = (ctx.site.bento && ctx.site.bento[i]) || vById(ctx, BT_VIDEO[i]);
  return `<span class="bt-art bt-vid"><img style="${fp(v)}" src="${ctx.url(v.posterLg)}" alt="" loading="lazy" decoding="async" width="720" height="1280"><video style="${fp(v)}" muted loop playsinline preload="none" data-lazy="${ctx.url(v.loop)}" aria-hidden="true"></video></span>`;
}
module.exports.btArt = btArt;
