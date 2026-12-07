/* Blue Minch — site behaviour (vanilla, no dependencies). */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  html.classList.add('js');
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };

  /* ---------- Solutions dropdown ---------- */
  $$('[data-dd]').forEach(function (li) {
    var b = $('.dd-btn', li);
    var set = function (o) { li.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); };
    b.addEventListener('click', function (e) { e.stopPropagation(); set(!li.classList.contains('open')); });
    li.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) set(true); });
    li.addEventListener('mouseleave', function () { set(false); });
    d.addEventListener('click', function (e) { if (!li.contains(e.target)) set(false); });
    li.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); b.focus(); } });
  });

  /* ---------- Full-screen mobile menu ---------- */
  var burger = $('[data-burger]'), menu = $('#mmenu');
  if (burger && menu) {
    var mmBtn = $('.mm-dd-btn', menu), mmSol = $('#mm-sol', menu);
    var setSol = function (o) { if (!mmBtn || !mmSol) return; mmBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); mmSol.hidden = !o; };
    var toggle = function (o) {
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      menu.hidden = !o; d.body.classList.toggle('menu-open', o);
      if (!o) setSol(false);
      if (o) { var f = $('a,button', menu); f && f.focus(); }
    };
    if (mmBtn) mmBtn.addEventListener('click', function (e) { e.stopPropagation(); setSol(mmBtn.getAttribute('aria-expanded') !== 'true'); });
    burger.addEventListener('click', function () { toggle(menu.hidden); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { toggle(false); burger.focus(); } });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { toggle(false); }); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 960 && !menu.hidden) toggle(false); });
  }

  /* ---------- Sticky mobile CTA ---------- */
  var sticky = $('[data-sticky-cta]');
  if (sticky) {
    if (location.pathname.indexOf('/enquire/') > -1) sticky.remove();
    else {
      var onS = function () { sticky.classList.toggle('show', window.scrollY > window.innerHeight * 0.7); };
      window.addEventListener('scroll', onS, { passive: true }); onS();
    }
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = $$('.reveal, .split');
  if (reduce || !('IntersectionObserver' in window)) revealEls.forEach(function (el) { el.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
    // Safety net: anything already above the fold / skipped by fast scrolling still reveals.
    var sweep = function () { var vh = window.innerHeight; revealEls.forEach(function (el) { if (!el.classList.contains('in') && el.getBoundingClientRect().top < vh) el.classList.add('in'); }); };
    window.addEventListener('scroll', sweep, { passive: true }); window.addEventListener('load', sweep); sweep();
  }

  /* ---------- Count-up figures ---------- */
  var counters = $$('[data-count]');
  if (!reduce && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; cio.unobserve(e.target);
        var el = e.target, raw = el.getAttribute('data-count'), m = raw.match(/^([\d,]+)(.*)$/);
        if (!m) return;
        var target = parseInt(m[1].replace(/,/g, ''), 10), suffix = m[2], t0 = null, dur = 1100;
        var fmt = function (n) { return (m[1].indexOf(',') > -1 ? n.toLocaleString('en-US') : String(n)) + suffix; };
        var step = function (t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur); el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------- Optional running timecode ---------- */
  $$('[data-timecode]').forEach(function (el) {
    if (reduce) return; var f = 0;
    setInterval(function () { f++; var fr = f % 25, s = Math.floor(f / 25), p = function (n) { return (n < 10 ? '0' : '') + n; };
      el.textContent = p(Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60) + ':' + p(fr); }, 40);
  });

  /* ---------- Filters (work grids) ---------- */
  $$('[data-filters]').forEach(function (group) {
    var grid = $(group.getAttribute('data-filters')); if (!grid) return;
    var key = group.getAttribute('data-key') || 'cat';
    var btns = $$('button', group);
    var sub = group.hasAttribute('data-url') ? $('.filters-sub[data-filters="' + group.getAttribute('data-filters') + '"]') : null;
    var apply = function (val, push) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-filter') === val ? 'true' : 'false'); });
      var shown = 0;
      $$('.vt', grid).forEach(function (t) {
        var ok = val === 'all' || t.getAttribute('data-' + key) === val;
        if (key === 'cat') t.removeAttribute('data-subhide');
        t.hidden = !ok || t.hasAttribute('data-subhide'); if (!t.hidden) shown++;
      });
      var empty = $('.empty', grid); if (empty) empty.hidden = shown > 0;
      if (typeof relayoutHscroll === 'function') requestAnimationFrame(relayoutHscroll);
      if (sub) { sub.hidden = val !== 'AI Ads'; if (val !== 'AI Ads') $$('button', sub).forEach(function (b, i) { b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false'); }); }
      if (push && group.hasAttribute('data-url') && history.replaceState) {
        var u = new URL(location.href); if (val === 'all') u.searchParams.delete('cat'); else u.searchParams.set('cat', val); history.replaceState(null, '', u);
      }
    };
    btns.forEach(function (b) { b.addEventListener('click', function () {
      if (key === 'sub' && group.hasAttribute('data-parent')) { // sub-filter inside AI Ads on Work page
        var v = b.getAttribute('data-filter');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var shown = 0;
        $$('.vt', grid).forEach(function (t) { var inParent = t.getAttribute('data-cat') === group.getAttribute('data-parent');
          var ok = inParent && (v === 'all' || t.getAttribute('data-sub') === v); t.hidden = !ok; if (ok) shown++; });
        var empty = $('.empty', grid); if (empty) empty.hidden = shown > 0;
        if (typeof relayoutHscroll === 'function') requestAnimationFrame(relayoutHscroll);
        return;
      }
      apply(b.getAttribute('data-filter'), true); }); });
    if (group.hasAttribute('data-url')) {
      var q = new URLSearchParams(location.search).get('cat');
      if (q && btns.some(function (b) { return b.getAttribute('data-filter') === q; })) apply(q, false);
    }
  });

  /* ---------- Lazy video previews + full-screen modal ---------- */
  // Start muted previews as they enter view. Keep posters for reduced motion.
  var lazy = $$('video[data-lazy]');
  var small = window.matchMedia('(max-width: 719px)');
  var play = function (v) {
    v.muted = true;
    if (!v.hasAttribute('src')) {
      v.src = (small.matches && v.getAttribute('data-lazy-sm')) || v.getAttribute('data-lazy');
    }
    var pending = v.play();
    if (pending) pending.catch(function () {});
  };
  lazy.forEach(function (v) {
    v.addEventListener('playing', function () { v.classList.add('is-on'); });
  });
  if (!reduce && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) play(e.target);
        else e.target.pause();
      });
    });
    lazy.forEach(function (v) { vio.observe(v); });
  } else if (!reduce) {
    lazy.forEach(play);
  }
  // Video pop-up. Opens in-page (never navigates to the file). A history entry is pushed on open so the browser or
  // Android Back button closes the pop-up and stays on the page; closing with X/Esc/backdrop pops that entry again.
  var modal = $('#vmodal'), stage = modal && $('[data-vstage]', modal), lastFocus = null, pushed = false;
  var teardown = function () {
    if (!modal || modal.hidden) return;
    var v = $('video', stage); if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
    stage.innerHTML = ''; modal.hidden = true; d.body.classList.remove('menu-open');
    if (d.fullscreenElement && d.exitFullscreen) d.exitFullscreen();
    if (lastFocus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  };
  var requestClose = function () {
    if (!modal || modal.hidden) return;
    if (pushed && history.state && history.state.bmVideo) { pushed = false; history.back(); } // popstate does the teardown
    else teardown();
  };
  window.addEventListener('popstate', function () { pushed = false; teardown(); });
  $$('[data-video]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (!modal) return; e.preventDefault(); lastFocus = b;
      var src = b.getAttribute('data-video'), type = b.getAttribute('data-type');
      $('[data-vtitle]', modal).textContent = b.getAttribute('data-title') || '';
      stage.innerHTML = type === 'embed'
        ? '<iframe src="' + src + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="' + (b.getAttribute('data-title') || 'Video') + '"></iframe>'
        : '<video src="' + src + '" controls autoplay playsinline' + (b.getAttribute('data-poster') ? ' poster="' + b.getAttribute('data-poster') + '"' : '') + '></video>';
      stage.className = 'vmodal-stage' + (b.getAttribute('data-orient') === 'portrait' ? ' is-portrait' : '');
      modal.hidden = false; d.body.classList.add('menu-open'); $('[data-vclose]', modal).focus({ preventScroll: true });
      if (!pushed) { try { history.pushState({ bmVideo: 1 }, '', location.href); pushed = true; } catch (err) { pushed = false; } }
      var v = $('video', stage); if (v) { var p = v.play(); p && p.catch(function () {}); }
    });
  });
  if (modal) {
    $('[data-vclose]', modal).addEventListener('click', requestClose);
    $('[data-vfs]', modal).addEventListener('click', function () { var el = $('video,iframe', stage) || stage; (el.requestFullscreen || el.webkitRequestFullscreen || function () {}).call(el); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') requestClose(); });
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target === stage) requestClose(); });
  }

  /* ---------- Forms: validation, then the contact page (and a JSON POST when an endpoint is set) ---------- */
  var msgs = {
    valueMissing: 'This field is required.', typeMismatchEmail: 'Enter a valid email address, e.g. name@company.com.',
    typeMismatchUrl: 'Enter a full link starting with https://', patternMismatch: 'Enter a valid phone number.',
    tooShort: function (n) { return 'Please write at least ' + n + ' characters.'; }
  };
  $$('form[data-form]').forEach(function (form) {
    var id = form.getAttribute('data-form');
    var cfg = (window.BM && window.BM.forms && window.BM.forms[id]) || {};
    var status = $('.form-status', form), sum = $('.form-errsum', form);

    // Enquiry form: sample vs brief toggle + ?type=brief prefill
    var radios = $$('input[name="type"]', form);
    var syncType = function () { var v = (radios.filter(function (r) { return r.checked; })[0] || {}).value;
      $$('[data-only]', form).forEach(function (el) { el.hidden = el.getAttribute('data-only') !== v; }); };
    if (radios.length) {
      var t = new URLSearchParams(location.search).get('type');
      radios.forEach(function (r) { if (t && r.value === t) r.checked = true; r.addEventListener('change', syncType); }); syncType();
    }

    var fieldErr = function (el) {
      var v = el.validity; if (v.valid) return '';
      if (v.valueMissing) return el.type === 'checkbox' && el.name === 'consent' ? 'Please confirm to continue.' : msgs.valueMissing;
      if (v.typeMismatch) return el.type === 'email' ? msgs.typeMismatchEmail : msgs.typeMismatchUrl;
      if (v.patternMismatch) return msgs.patternMismatch;
      if (v.tooShort) return msgs.tooShort(el.getAttribute('minlength'));
      return el.validationMessage;
    };
    var show = function (el, m) {
      var box = d.getElementById(el.getAttribute('aria-describedby')); if (box) box.textContent = m;
      if (m) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    };
    var validate = function () {
      var bad = [];
      $$('input, select, textarea', form).forEach(function (el) {
        if (el.name === '_gotcha' || el.type === 'radio' || (el.type === 'checkbox' && el.name !== 'consent')) return;
        if (el.closest('[data-only][hidden]')) { show(el, ''); return; }
        var m = fieldErr(el); show(el, m); if (m) bad.push({ el: el, m: m });
      });
      $$('[data-req-group]', form).forEach(function (fs) {
        var ok = $$('input:checked', fs).length > 0, box = d.getElementById(fs.getAttribute('aria-describedby'));
        box.textContent = ok ? '' : 'Pick at least one option.';
        if (ok) fs.removeAttribute('aria-invalid'); else { fs.setAttribute('aria-invalid', 'true'); bad.push({ el: $('input', fs), m: $('legend', fs).textContent.replace('*', '').trim() + ': pick at least one option.' }); }
      });
      return bad;
    };
    $$('input, select, textarea', form).forEach(function (el) {
      el.addEventListener('blur', function () { if (el.type !== 'checkbox' && el.type !== 'radio' && el.name !== '_gotcha' && (el.value || el.hasAttribute('aria-invalid'))) show(el, fieldErr(el)); });
      el.addEventListener('input', function () { if (el.hasAttribute('aria-invalid')) show(el, fieldErr(el)); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form-status mono'; status.textContent = '';
      var bad = validate();
      if (bad.length) {
        sum.hidden = false;
        sum.innerHTML = '<strong>Please fix ' + bad.length + (bad.length > 1 ? ' fields' : ' field') + ':</strong><ul>' + bad.map(function (b) {
          var lab = b.el.id ? form.querySelector('label[for="' + b.el.id + '"]') : null;
          return '<li>' + (lab ? lab.textContent.replace(/\*|\(optional\)/g, '').trim() + ' — ' : '') + b.m + '</li>'; }).join('') + '</ul>';
        sum.focus(); return;
      }
      sum.hidden = true;
      if ($('[name="_gotcha"]', form).value) return; // bot
      var data = {}; new FormData(form).forEach(function (v, k) { if (k === '_gotcha') return; data[k] = data[k] ? [].concat(data[k], v) : v; });
      data._form = id; data._page = location.href;
      if (!cfg.endpoint) {
        var root = (window.BM && window.BM.root) || '/';
        location.href = root + 'contact/';
        return;
      }
      var btnEl = $('button[type="submit"]', form); btnEl.disabled = true; status.textContent = 'Sending…';
      fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); syncType && radios.length && syncType();
          status.className = 'form-status mono ok'; status.textContent = 'Received. We’ll be in touch shortly.'; })
        .catch(function () { status.className = 'form-status mono bad'; status.textContent = 'Something went wrong — please try again.'; })
        .then(function () { btnEl.disabled = false; });
    });
  });

  // Photo slideshows: cross-fade (default 3.2s; override with data-interval ms); pauses on hover/focus and off-screen.
  $$('[data-slides]').forEach(function (box) {
    var slides = $$('.slide', box), dots = $$('.slides-dot', box), cur = 0, timer = null, inView = false, held = false;
    if (slides.length < 2) return;
    var show = function (n) {
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('is-on', i === cur); if (i === cur) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); });
      dots.forEach(function (d, i) { d.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
    };
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    var interval = parseInt(box.getAttribute('data-interval'), 10) || 3200;
    var go = function () { stop(); if (!reduce && inView && !held && !document.hidden) timer = setInterval(function () { show(cur + 1); }, interval); };
    dots.forEach(function (d, i) { d.addEventListener('click', function () { show(i); go(); }); });
    var prev = $('.slides-prev', box), next = $('.slides-next', box);
    if (prev) prev.addEventListener('click', function () { show(cur - 1); go(); });
    if (next) next.addEventListener('click', function () { show(cur + 1); go(); });
    box.addEventListener('mouseenter', function () { held = true; go(); });
    box.addEventListener('mouseleave', function () { held = false; go(); });
    box.addEventListener('focusin', function () { held = true; go(); });
    box.addEventListener('focusout', function () { held = false; go(); });
    document.addEventListener('visibilitychange', go);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; go(); }, { threshold: 0.25 }).observe(box);
    } else { inView = true; go(); }
  });

  // Subtle parallax on full-bleed bands (off under reduced motion)
  var px = $$('.parallax');
  if (!reduce && px.length) {
    var ticking = false;
    var movePx = function () {
      px.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect(), vh = window.innerHeight;
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / (vh + r.height);
        el.style.transform = 'translate3d(0,' + (p * -8).toFixed(2) + '%,0)';
      });
      ticking = false;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(movePx); } }, { passive: true });
    movePx();
  }

  /* ---------- Horizontal scroll strips: wheel, fit-center, gentle autoscroll ---------- */
  // Portfolio .hstrip grids are manual-only (autoscroll fought scroll-snap and felt glitchy).
  var hscrollSel = '.phones, .hstrip, .bts, .army-strip';
  var hscrollAutoSel = '.phones, .bts, .army-strip';
  var hscrollEls = $$(hscrollSel);
  var hscrollAutoEls = $$(hscrollAutoSel);
  var syncHscrollLayout = function (el) {
    if (!el.classList.contains('phones')) return;
    el.classList.toggle('phones--scroll', el.scrollWidth > el.clientWidth + 2);
  };
  hscrollEls.forEach(function (el) {
    syncHscrollLayout(el);
    el.addEventListener('wheel', function (e) {
      if (el.scrollWidth <= el.clientWidth + 2) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
      el._hscrollPause = true;
      clearTimeout(el._hscrollPauseT);
      el._hscrollPauseT = setTimeout(function () { el._hscrollPause = false; }, 2800);
    }, { passive: false });
    var pause = function () { el._hscrollPause = true; };
    var resume = function () { el._hscrollPause = false; };
    el.addEventListener('pointerdown', pause);
    el.addEventListener('touchstart', pause, { passive: true });
    el.addEventListener('pointerup', function () { clearTimeout(el._hscrollPauseT); el._hscrollPauseT = setTimeout(resume, 1200); });
    el.addEventListener('touchend', function () { clearTimeout(el._hscrollPauseT); el._hscrollPauseT = setTimeout(resume, 1200); });
    el.addEventListener('mouseenter', pause);
    el.addEventListener('mouseleave', resume);
    el.addEventListener('focusin', pause);
    el.addEventListener('focusout', function (e) { if (!el.contains(e.relatedTarget)) resume(); });
  });
  var relayoutHscroll = function () { hscrollEls.forEach(syncHscrollLayout); };
  window.addEventListener('load', relayoutHscroll);
  window.addEventListener('resize', relayoutHscroll);
  if (!reduce && hscrollAutoEls.length) {
    var dir = {}, lastT = 0, pxPerMs = 0.028;
    hscrollAutoEls.forEach(function (el, i) { el._hscrollId = 'hs' + i; dir[el._hscrollId] = 1; });
    var stepHscroll = function (t) {
      if (!lastT) lastT = t;
      var dt = Math.min(48, t - lastT);
      lastT = t;
      hscrollAutoEls.forEach(function (el) {
        if (el._hscrollPause || el.scrollWidth <= el.clientWidth + 2 || document.hidden) return;
        var r = el.getBoundingClientRect();
        if (r.bottom < 40 || r.top > window.innerHeight - 40) return;
        var max = el.scrollWidth - el.clientWidth, d = dir[el._hscrollId];
        el.scrollLeft += d * pxPerMs * dt;
        if (el.scrollLeft <= 0) { el.scrollLeft = 0; dir[el._hscrollId] = 1; }
        else if (el.scrollLeft >= max - 1) { el.scrollLeft = max; dir[el._hscrollId] = -1; }
      });
      requestAnimationFrame(stepHscroll);
    };
    requestAnimationFrame(stepHscroll);
  }

  // Homepage: once the solutions block has scrolled above the viewport, open a short enquiry dialog.
  var qe = d.getElementById('qe'), gate = d.querySelector('.s-firepower');
  if (qe && gate && typeof qe.showModal === 'function') {
    var qeShown = false;
    var openQe = function () {
      if (qeShown || qe.open) return;
      qeShown = true;
      qe.showModal();
      d.body.classList.add('qe-open');
      var first = qe.querySelector('input:not([type="hidden"])');
      if (first) first.focus();
    };
    var closeQe = function () { if (qe.open) qe.close(); };
    qe.addEventListener('close', function () { d.body.classList.remove('qe-open'); });
    qe.querySelector('[data-qe-close]').addEventListener('click', closeQe);
    qe.addEventListener('click', function (e) { if (e.target === qe) closeQe(); });
    var pastGate = function () { if (gate.getBoundingClientRect().bottom < 72) openQe(); };
    window.addEventListener('scroll', pastGate, { passive: true });
    pastGate();
  }
})();
