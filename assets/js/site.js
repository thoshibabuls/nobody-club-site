/* The Nobody Club, site v4: everything that moves or answers. Plain JavaScript, no libraries, loaded with defer.
   Each part looks for its own markup first, so one file serves every page and does nothing where its markup is absent.
   Carried over from v3: toast, dates, calendar, share, WhatsApp, forms with the email fallback, Wear orders, the Story
   card, the Roulette poll, the Directory and Watch data blocks, the scroll-lit words. New in v4: the how-it-works
   steps, the title cards, the Watch screen, the turning print, the listing preview and what happens after Join. */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const $ = (s, r = d) => r.querySelector(s);
  const $$ = (s, r = d) => Array.from(r.querySelectorAll(s));
  const C = Object.assign({ siteUrl: '', email: 'reachthenobodyclub@gmail.com', instagram: 'https://www.instagram.com/thenobodyclubhyd/', whatsapp: '', formEndpoint: '' }, window.NC_CONFIG || {});
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => RM.matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  /* Titles and names in Telugu, Devanagari or Urdu script get the right lang attribute (line height and fonts follow it). */
  const langOf = s => /[ఀ-౿]/.test(s) ? 'te' : /[ऀ-ॿ]/.test(s) ? 'hi' : /[؀-ۿ]/.test(s) ? 'ur' : '';
  const L = s => { const l = langOf(s || ''); return l ? ' lang="' + l + '"' : ''; };
  const json = id => { const el = d.getElementById(id); if (!el) return null; try { return JSON.parse(el.textContent); } catch (e) { console.warn('The Nobody Club: could not read #' + id, e); return null; } };

  root.classList.add('js');
  /* v11.3: things marked [data-tilt] lean towards a mouse pointer, a little, like paper in the hand */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(el => {
      let raf = 0, x = 0, y = 0;
      const paint = () => { raf = 0; el.style.setProperty('--tx', x.toFixed(3)); el.style.setProperty('--ty', y.toFixed(3)); };
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); x = (e.clientX - r.left) / r.width - .5; y = (e.clientY - r.top) / r.height - .5; if (!raf) raf = requestAnimationFrame(paint); });
      el.addEventListener('pointerleave', () => { x = 0; y = 0; if (!raf) raf = requestAnimationFrame(paint); });
    });
  }
  /* v11: a link to #credits opens the folded picture credits on Privacy. */
  if (location.hash === '#credits') { const cd = d.querySelector('#credits details'); if (cd) cd.open = true; }
  d.addEventListener('touchstart', () => {}, { passive: true });

  /* ---------- Toast ---------- */
  const tst = $('#toast'); let tid = 0;
  const toast = msg => { if (!tst) return; tst.textContent = msg; tst.classList.add('on'); clearTimeout(tid); tid = setTimeout(() => tst.classList.remove('on'), 3600); };

  /* ---------- Home: the frames come up once; drop the class afterwards so a later visit in the session stays still ---------- */
  if (root.classList.contains('first-look')) setTimeout(() => root.classList.remove('first-look'), 2000);

  /* ---------- v7: a dated link hides itself once its date has passed (Home's next-up ticket) ---------- */
  $$('[data-until]').forEach(el => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(el.getAttribute('data-until') || ''); if (m && new Date(+m[1], +m[2] - 1, +m[3] + 1) <= new Date()) el.hidden = true; });

  /* ---------- v7: Home's fan follows a mouse in depth ----------
     One pointermove handler on the hero, written once per frame: --mx and --my (-1 to 1) on the fan; each card's --depth scales the move.
     Mouse only, and never with reduced motion; leaving the hero eases the cards home through their own transition. */
  const fanEl = $('.fan'), heroEl = fanEl && fanEl.closest('.hero5');
  if (heroEl && matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced()) {
    let fx = 0, fy = 0, raf = 0;
    const paint = () => { raf = 0; fanEl.style.setProperty('--mx', fx.toFixed(3)); fanEl.style.setProperty('--my', fy.toFixed(3)); };
    heroEl.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = heroEl.getBoundingClientRect();
      fx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); fy = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
      if (!raf) raf = requestAnimationFrame(paint);
    });
    heroEl.addEventListener('pointerleave', () => { fx = 0; fy = 0; if (!raf) raf = requestAnimationFrame(paint); });
  }

  /* ---------- Scroll-lit words (v3's closing lines) ----------
     The whole sentence stays in a visually hidden span for screen readers; an aria-hidden copy is split into words.
     Each word gets its index (--i) and the line its count (--n): the CSS offsets each word's range on one shared
     view timeline, so the words light one after another. Whitespace runs are kept exactly (a no-break space stays one). */
  if (window.CSS && CSS.supports && CSS.supports('animation-timeline', 'view()') && !reduced()) {
    $$('[data-words]').forEach(el => {
      /* Plain text only: an element holding a link or emphasis is left whole, so its markup is never flattened (scroll-scrubbed-word-reveal). */
      if (el.children.length || el.closest('[data-no-split]')) return;
      const text = el.textContent.trim(), parts = text.split(/(\s+)/).filter(Boolean);
      const vis = d.createElement('span'); vis.setAttribute('aria-hidden', 'true');
      let i = 0;
      parts.forEach(p => {
        if (/^\s+$/.test(p)) { vis.append(p); return; }
        const s = d.createElement('span'); s.className = 'w'; s.textContent = p; s.style.setProperty('--i', i++); vis.append(s);
      });
      el.style.setProperty('--n', Math.max(1, i - 1));
      const sr = d.createElement('span'); sr.className = 'vh'; sr.textContent = text;
      el.replaceChildren(sr, vis);
    });
  }

  /* Step sequences are pure CSS: Home's light track, Experience's stubs, Watch's film strip, Wear's tags (v7.css). */

  /* ---------- Moving pictures (v8.3: video you can see) ----------
     Home's centre card and one tile in the photo band each hold a short muted clip, encoded as a seamless loop
     (the microphone pushes in and drifts back; Charminar crossfades into its own start). A clip plays while it is on screen
     and pauses when it leaves, so nothing runs unseen. Each clip has a visible pause and play button:
     - nothing moves for more than five seconds without a way to stop it (WCAG 2.2.2);
     - the clip can still be played where it does not start by itself: reduced motion, Save-Data, or a browser that blocks autoplay.
     A pause by the visitor holds until they press play again. preload="none": nothing downloads before a clip is wanted.
     data-delay lets the hero clip wait for the first deal, and the wait checks the clip is still on screen. */
  const clips = $$('video[data-clip]');
  if (clips.length) {
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    const auto = !reduced() && !saveData;
    const play = v => { v.muted = true; v.playsInline = true; const p = v.play(); if (p && p.catch) p.catch(() => { /* not allowed to start by itself: the button says Play */ }); };
    clips.forEach(v => {
      const host = v.closest('.fan-c, .ph') || v.parentElement;
      const name = v.getAttribute('data-clip');
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'clip-btn';
      const show = on => { btn.dataset.state = on ? 'playing' : 'paused'; btn.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + name); };
      show(false);
      host.classList.add('has-clip'); host.appendChild(btn);
      v.addEventListener('playing', () => show(true));
      v.addEventListener('pause', () => show(false));
      btn.addEventListener('click', () => {
        if (v.paused) { v.dataset.user = 'play'; play(v); } else { v.dataset.user = 'pause'; v.pause(); }
      });
    });
    if ('IntersectionObserver' in window) {
      const vio = new IntersectionObserver(es => es.forEach(e => {
        const v = e.target;
        v.dataset.on = e.isIntersecting ? '1' : '0';
        if (!e.isIntersecting) { if (!v.paused) v.pause(); return; }
        if (v.dataset.user === 'pause' || !(auto || v.dataset.user === 'play')) return;
        const wait = v.dataset.began ? 0 : (+v.getAttribute('data-delay') || 0);
        v.dataset.began = '1';
        if (wait) setTimeout(() => { if (v.dataset.on === '1' && v.dataset.user !== 'pause') play(v); }, wait); else play(v);
      }), { threshold: .5 });
      clips.forEach(v => vio.observe(v));
    }
  }

  /* ---------- The photo band (v9.2): phones show three columns, so the fourth and fifth columns' photographs join them ----------
     Ten photographs to a column on a phone, six on wider screens; moving the same elements keeps the photographs loaded only once. */
  const cols = $$('.cols > .col');
  if (cols.length === 5 && window.matchMedia) {
    const homeTiles = cols.map(c => Array.from(c.children));
    const mq = matchMedia('(max-width:767px)');
    const lay = () => {
      if (mq.matches) { homeTiles[3].forEach((t, k) => cols[k < 4 ? 0 : 2].append(t)); homeTiles[4].forEach((t, k) => cols[k < 4 ? 1 : 2].append(t)); }
      else homeTiles.forEach((ts, k) => ts.forEach(t => cols[k].append(t)));
    };
    lay();
    if (mq.addEventListener) mq.addEventListener('change', lay); else if (mq.addListener) mq.addListener(lay);
  }

  /* ---------- Page headers (v9.3): the photograph opens once it has arrived ----------
     Until then the room stays dark (v7.css, html.js), so the picture never pops in half loaded. One already decoded opens on the next frame;
     a broken or slow one opens anyway at 2.4 s, and CSS opens it at 2.6 s if this script never runs. */
  $$('.room').forEach(room => {
    const img = $('.room-ph img', room); if (!img) return;
    let done = false;
    const open = () => { if (done) return; done = true; requestAnimationFrame(() => room.classList.add('is-open')); };
    if (img.complete && img.naturalWidth) open();
    else {
      img.addEventListener('load', () => { (img.decode ? img.decode() : Promise.resolve()).then(open, open); }, { once: true });
      img.addEventListener('error', open, { once: true });
    }
    setTimeout(open, 2400);
  });

  /* ---------- Merch (v9.4): the tees drop onto the rail once their pictures have arrived ----------
     A tee on the rail is a link to ?tee=…#tees; with the script it picks that tee on the stage below and scrolls there instead. */
  const mh = $('.mhero');
  if (mh) {
    const imgs = $$('.mh-tee img', mh);
    let shown = false;
    const show = () => { if (shown) return; shown = true; requestAnimationFrame(() => mh.classList.add('is-in')); };
    Promise.all(imgs.map(i => (i.complete && i.naturalWidth) ? Promise.resolve() : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); })))
      .then(() => Promise.all(imgs.map(i => i.decode ? i.decode().catch(() => {}) : null))).then(show);
    setTimeout(show, 2400);
    $$('.mh-tee', mh).forEach(a => a.addEventListener('click', e => {
      const pickBtn = $('.tee-pick[data-tee="' + a.getAttribute('data-tee') + '"]'), target = $('#tees');
      if (!pickBtn || !target) return;
      e.preventDefault(); pickBtn.click();
      target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    }));
  }

  /* ---------- Photographs fade in once decoded (v6) ----------
     Only lazy pictures that have not arrived yet. Without this script, or under reduced motion, they simply appear. A broken one is shown as is. */
  if (!reduced()) $$('img[loading="lazy"]').forEach(img => {
    if (img.complete) return;
    img.classList.add('ph-wait');
    img.addEventListener('load', () => { img.classList.remove('ph-wait'); img.classList.add('ph-in'); }, { once: true });
    img.addEventListener('error', () => img.classList.remove('ph-wait'), { once: true });
  });

  /* ---------- Footer: an opened credits list may outgrow the screen, so the footer stops waiting underneath while it is open ---------- */
  $$('.foot-cr').forEach(dt => dt.addEventListener('toggle', () => { const f = dt.closest('.foot'); if (f) f.classList.toggle('open', dt.open); }));

  /* ---------- Photo strips (v6): a mouse can drag them; buttons step them; touch keeps native scrolling ----------
     A drag longer than 6 px swallows the click that ends it, so dragging the Watch frames never also picks one.
     The buttons know the ends from an IntersectionObserver on the first and last picture (no scroll listener, pack §6.6). */
  const ICON = { '-1': '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m15 5-7 7 7 7"/></svg>', '1': '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 5 7 7-7 7"/></svg>' };
  /* v8.2: a row that scrolls sideways (Experience's stubs under 1024 px) is a tab stop only while it overflows */
  const scrollers = $$('[data-scroller]');
  if (scrollers.length) {
    const fit = () => scrollers.forEach(sc => { if (sc.scrollWidth > sc.clientWidth + 1) sc.tabIndex = 0; else sc.removeAttribute('tabindex'); });
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(document.documentElement); else addEventListener('resize', fit);
  }

  $$('.strip').forEach(strip => {
    const items = $$(':scope > li', strip);
    if (items.length < 2) return;
    const sec = strip.closest('section'), h = sec && $('h2', sec), what = h ? h.textContent.trim().toLowerCase() : 'photographs';
    const ctl = d.createElement('div'); ctl.className = 'strip-ctl';
    ctl.innerHTML = ['-1', '1'].map(k => '<button class="sbtn" type="button" data-step-by="' + k + '" aria-label="' + (k === '1' ? 'Next' : 'Previous') + ' photographs: ' + esc(what) + '">' + ICON[k] + '</button>').join('');
    strip.after(ctl);
    const [pb, nb] = $$('button', ctl);
    /* aria-disabled, not disabled: a disabled button drops keyboard focus to the page when the strip reaches its end */
    const off = (b, v) => b.setAttribute('aria-disabled', v ? 'true' : 'false');
    off(pb, true); off(nb, false);
    /* A second press during the glide steps on from where the first was heading, not from the half-way scroll position */
    let aim = null, aimT = 0;
    const go = dir => {
      const max = strip.scrollWidth - strip.clientWidth;
      aim = Math.max(0, Math.min(max, (aim === null ? strip.scrollLeft : aim) + dir * strip.clientWidth * .8));
      strip.scrollTo({ left: aim, behavior: reduced() ? 'auto' : 'smooth' });
      clearTimeout(aimT); aimT = setTimeout(() => { aim = null; }, 900);
    };
    strip.addEventListener('scrollend', () => { aim = null; });
    ctl.addEventListener('click', e => { const b = e.target.closest('[data-step-by]'); if (b && b.getAttribute('aria-disabled') !== 'true') go(+b.getAttribute('data-step-by')); });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { off(e.target === items[0] ? pb : nb, e.intersectionRatio > .95); }), { root: strip, threshold: [0, .5, .96, 1] });
      io.observe(items[0]); io.observe(items[items.length - 1]);
    }
    if ('ResizeObserver' in window) new ResizeObserver(() => { ctl.hidden = strip.scrollWidth <= strip.clientWidth + 4; }).observe(strip);
    /* Mouse drag */
    let id = null, x0 = 0, s0 = 0, moved = false, snapT = 0;
    strip.addEventListener('dragstart', e => e.preventDefault());
    strip.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; id = e.pointerId; x0 = e.clientX; s0 = strip.scrollLeft; moved = false; aim = null; clearTimeout(snapT); });
    strip.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 6) { moved = true; try { strip.setPointerCapture(id); } catch (x) { /* released */ } strip.classList.add('grabbing'); }
      if (moved) strip.scrollLeft = s0 - dx;
    });
    const end = e => {
      if (e.pointerId !== id) return;
      id = null;
      if (!moved) return;
      /* Settle on the nearest picture, then hand snapping back to CSS */
      const pad = parseFloat(getComputedStyle(strip).scrollPaddingLeft) || 0;
      let best = 0, dist = Infinity;
      items.forEach(li => { const t = li.offsetLeft - pad; const dd = Math.abs(t - strip.scrollLeft); if (dd < dist) { dist = dd; best = t; } }); /* .strip is position: relative, so offsetLeft is measured inside it */
      strip.scrollTo({ left: best, behavior: reduced() ? 'auto' : 'smooth' });
      snapT = setTimeout(() => strip.classList.remove('grabbing'), reduced() ? 0 : 420);
    };
    strip.addEventListener('pointerup', end); strip.addEventListener('pointercancel', end);
    strip.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });

  /* ---------- Dates: past things move to Past by themselves (v3) ---------- */
  const day = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const isPast = el => { const t = day(el.getAttribute('data-date')); return !!t && t < today; };
  $$('[data-upcoming]').forEach(list => {
    const sec = list.closest('section') || d.body;
    const pastList = $('[data-past]', sec), pastH = $('[data-past-h]', sec), none = $('[data-none]', sec);
    $$('.tk[data-date]', list).filter(isPast).forEach(ev => {
      $$('[data-upcoming-only]', ev).forEach(x => { x.hidden = true; });
      if (pastList) { pastList.append(ev); pastList.hidden = false; if (pastH) pastH.hidden = false; } else ev.remove();
    });
    if (none && !$('.tk', list)) none.hidden = false;
  });
  $$('[data-board-next]').forEach(el => { const t = d.getElementById(el.getAttribute('data-board-next')); if (t && isPast(t)) el.textContent = 'Nothing else is on right now'; });

  /* ---------- Add to calendar: an all-day .ics file (v3) ---------- */
  const pad = n => String(n).padStart(2, '0');
  const ymd = t => t.getFullYear() + pad(t.getMonth() + 1) + pad(t.getDate());
  const icsText = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const fold = line => { const out = []; let rest = line; while (rest.length > 73) { out.push(rest.slice(0, 73)); rest = rest.slice(73); } out.push(rest); return out.join('\r\n '); };
  $$('[data-ics]').forEach(b => b.addEventListener('click', () => {
    const ev = b.closest('[data-title]'); if (!ev) return;
    const start = day(ev.getAttribute('data-date')); if (!start) return;
    const end = new Date(start); end.setDate(end.getDate() + 1);
    const url = ev.getAttribute('data-url') || '';
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Nobody Club//thenobodyclub.com//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      'UID:' + (ev.id || 'event') + '-' + ymd(start) + '@thenobodyclub.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''),
      'DTSTART;VALUE=DATE:' + ymd(start), 'DTEND;VALUE=DATE:' + ymd(end),
      'SUMMARY:' + icsText(ev.getAttribute('data-title')), 'LOCATION:' + icsText(ev.getAttribute('data-where')), 'DESCRIPTION:' + icsText(ev.getAttribute('data-note'))];
    if (url) lines.push('URL:' + url);
    lines.push('END:VEVENT', 'END:VCALENDAR');
    const a = d.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' }));
    a.download = (ev.getAttribute('data-file') || 'event') + '.ics';
    d.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    toast('Calendar file ready. Open it to add the date.');
  }));

  /* ---------- Share (v3) ---------- */
  $$('[data-share]').forEach(b => b.addEventListener('click', async () => {
    const ev = b.closest('[data-title]');
    const target = b.getAttribute('data-share') || (ev && ev.id ? '#' + ev.id : '');
    const url = new URL(target, location.href).href;
    const title = (ev && ev.getAttribute('data-title')) || d.title;
    if (navigator.share) { try { await navigator.share({ title, url }); } catch (e) { /* closed */ } return; }
    try { await navigator.clipboard.writeText(url); toast('Link copied.'); } catch (e) { toast('Could not copy. The link is in the address bar.'); }
  }));

  /* ---------- WhatsApp appears only once the club sets a number in config.js (v3) ---------- */
  if (/^\d{8,15}$/.test(String(C.whatsapp || ''))) {
    $$('[data-wa]').forEach(el => { el.hidden = false; (el.matches('a') ? [el] : $$('a', el)).forEach(a => { a.href = 'https://wa.me/' + C.whatsapp; }); });
    $$('[data-no-wa]').forEach(el => { el.hidden = true; });
  }

  /* ---------- Forms (v3): errors under the field, the first takes focus; an endpoint, or an email with the answers ---------- */
  const digits = s => String(s || '').replace(/\D/g, '');
  const labelOf = el => {
    const fs = el.closest('fieldset');
    if ((el.type === 'checkbox' || el.type === 'radio') && fs) { const lg = $('legend', fs); if (lg) return lg.textContent.trim(); }
    if (el.labels && el.labels[0]) return el.labels[0].textContent.replace(/\s*\(optional\)\s*/i, '').trim();
    return el.name;
  };
  const fieldMsg = el => {
    const v = (el.value || '').trim();
    if (el.required && !v) return el.getAttribute('data-err') || 'This one is needed.';
    if (v && el.hasAttribute('data-phone')) { const n = digits(v); if (n.length < 10 || n.length > 13) return 'Check the number: 10 digits, or 12 with 91 in front.'; }
    if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Check the email address.';
    if (v && el.type === 'url') { try { const u = new URL(/^https?:\/\//i.test(v) ? v : 'https://' + v); if (!u.hostname.includes('.')) throw new Error('host'); } catch (e) { return 'Check the link. It should look like instagram.com/yourname.'; } }
    return '';
  };
  const groupMsg = fs => { const min = +fs.getAttribute('data-min') || 0; return $$('input:checked', fs).length < min ? (fs.getAttribute('data-err') || 'Pick at least one.') : ''; };
  let uid = 0;
  const showErr = (el, msg) => {
    if (!el.id) el.id = 'f' + (++uid);
    const id = el.id + '-err';
    let m = d.getElementById(id);
    if (!m && !msg) return;
    if (!m) {
      m = d.createElement('p'); m.className = 'err'; m.id = id;
      if (el.matches('fieldset')) el.append(m); else el.after(m);
      const by = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      if (!by.includes(id)) el.setAttribute('aria-describedby', by.concat(id).join(' '));
    }
    m.textContent = msg; m.classList.toggle('on', !!msg);
    if (el.matches('fieldset')) return;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  };
  const check = el => { const msg = el.matches('fieldset') ? groupMsg(el) : fieldMsg(el); showErr(el, msg); return !msg; };
  const collect = form => {
    const rows = [], seen = new Set();
    $$('input,select,textarea', form).forEach(el => {
      if (!el.name || el.disabled || el.type === 'submit' || el.type === 'button') return;
      if (el.type === 'checkbox' || el.type === 'radio') {
        if (seen.has(el.name)) return; seen.add(el.name);
        const on = $$('input[name="' + el.name + '"]:checked', form);
        if (!on.length) return;
        if (!el.closest('fieldset')) { rows.push([labelOf(el), 'Yes']); return; }
        rows.push([labelOf(el), on.map(i => (i.closest('label') ? i.closest('label').textContent.trim() : i.value)).join(', ')]);
        return;
      }
      const v = el.value.trim(); if (v) rows.push([labelOf(el), v]);
    });
    return rows;
  };
  /* Unsent forms: typed answers raise a leave-page warning (web interface guidelines, Forms). The flag clears only once the
     answers pass validation and are about to go, so a failed check keeps the warning and the email app opens without one. */
  let dirty = false;
  const SUBJECT = { join: 'Join', stage: 'Get on stage', listing: 'List me in the Directory', roulette: 'Movie Roulette seat' };
  const nameIn = rows => ((rows.find(r => /name/i.test(r[0])) || [])[1] || '').trim();
  const bodyOf = rows => rows.map(([k, v]) => k + ': ' + v).join('\n');
  const mailto = (kind, rows) => {
    const n = nameIn(rows);
    return 'mailto:' + C.email + '?subject=' + encodeURIComponent((SUBJECT[kind] || 'Hello') + (n ? ': ' + n : '')) + '&body=' + encodeURIComponent(bodyOf(rows) + '\n\nSent from ' + location.href.split('#')[0]);
  };
  /* v11: the club's own API (Cloudflare Worker + D1). It answers /api/config on thenobodyclub.com; anywhere else
     (GitHub Pages, a local file server) the forms keep the email-app route. Turnstile checks for bots, and loads only
     on a page with a form, once someone starts filling it in. */
  let apiCfg = null;
  const api = () => apiCfg || (apiCfg = (location.protocol.startsWith('http') ? fetch('/api/config', { headers: { Accept: 'application/json' } })
    .then(r => r.ok && (r.headers.get('Content-Type') || '').includes('json') ? r.json() : null).catch(() => null) : Promise.resolve(null)));
  let tsLoad = null;
  const turnstile = () => tsLoad || (tsLoad = new Promise((res, rej) => {
    if (window.turnstile) return res(window.turnstile);
    const sc = d.createElement('script');
    sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; sc.async = true;
    sc.onload = () => window.turnstile ? res(window.turnstile) : rej(new Error('turnstile'));
    sc.onerror = () => { tsLoad = null; rej(new Error('turnstile')); };
    d.head.append(sc);
  }));
  const tokens = new WeakMap();
  /* One widget per form. Its callback keeps the latest token; a token is used once, then the widget is reset. */
  const arm = async form => {
    if (tokens.has(form)) return tokens.get(form);
    const st = { token: '', id: null, waiters: [], failed: false };
    st.next = ms => st.token ? Promise.resolve(st.token) : st.failed ? Promise.resolve('') :
      new Promise(res => { st.waiters.push(res); setTimeout(() => res(''), ms); });
    const give = t => { st.token = t; st.waiters.splice(0).forEach(f => f(t)); };
    tokens.set(form, st);
    const cfg = await api(); if (!cfg || !cfg.turnstile) { st.failed = true; return st; }
    try {
      const ts = await turnstile();
      let box = $('.ts', form);
      if (!box) { box = d.createElement('div'); box.className = 'ts'; const foot = $('.form-foot', form); (foot || form).before(box); }
      st.id = ts.render(box, { sitekey: cfg.turnstile, appearance: 'interaction-only', theme: 'dark', size: 'flexible',
        callback: give, 'expired-callback': () => { st.token = ''; }, 'error-callback': () => { st.failed = true; give(''); } });
    } catch (e) { st.failed = true; give(''); }
    return st;
  };
  const spend = st => { st.token = ''; if (st.id != null && window.turnstile) { try { window.turnstile.reset(st.id); } catch (e) {} } };
  const ARR = { want: 'wants', craft: 'crafts', act: 'what' };
  const payload = (kind, form) => {
    const fd = new FormData(form), o = {};
    for (const [k, v] of fd.entries()) { if (ARR[k]) (o[ARR[k]] = o[ARR[k]] || []).push(v); else o[k] = typeof v === 'string' ? v.trim() : v; }
    if (kind === 'join') o.guide = !!$('input[name="guide"]', form)?.checked;
    if (kind === 'stage') o.what = (o.what || []).join(', ');
    return o;
  };
  const MEMBER = 'nc-member';
  const send = async (kind, rows, form) => {
    const cfg = await api();
    if (cfg) {
      const st = await arm(form);
      const token = await st.next(12000);
      const body = Object.assign(payload(kind, form), { token });
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
      let r, j = {};
      try {
        r = await fetch('/api/' + kind, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
        j = await r.json().catch(() => ({}));
      } finally { clearTimeout(t); spend(st); }
      if (r.ok) {
        if (kind === 'join' && j.number) {
          const m = { name: body.name, number: j.number };
          try { localStorage.setItem(MEMBER, JSON.stringify(m)); } catch (e) {}
          d.dispatchEvent(new CustomEvent('nc:member', { detail: m }));
        }
        return 'ok';
      }
      if (r.status === 409) return 'already';
      if (r.status === 400 && j.field) {
        const el = form.querySelector('[name="' + j.field + '"]'), fs = el && el.closest('fieldset');
        const target = (el && (el.type === 'checkbox' || el.type === 'radio') && fs) ? fs : el;
        if (target) { showErr(target, j.error || 'Check this one.'); (target.matches('fieldset') ? $('input', target) : target).focus(); }
        return 'field';
      }
      const e = new Error(j.error === 'bot' ? 'The bot check didn’t pass. Reload the page and try again.' : (j.error || 'HTTP ' + r.status));
      e.show = true; throw e;
    }
    location.href = mailto(kind, rows);
    return 'mail';
  };
  $$('form[data-form]').forEach(form => {
    const kind = form.getAttribute('data-form');
    const notes = () => $$('[data-sent-for="' + kind + '"]');
    let tried = false, last = '';
    form.noValidate = true;
    const checkable = () => $$('[required],[data-phone],input[type=email],input[type=url],fieldset[data-min]', form).filter(el => !el.disabled && !el.closest('[hidden]'));
    form.addEventListener('focusin', () => { api().then(c => { if (c) arm(form); }); }, { once: true });
    form.addEventListener('focusout', e => { if (tried && checkable().includes(e.target)) check(e.target); });
    form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });
    form.addEventListener('change', e => { const fs = e.target.closest('fieldset[data-min]'); if (fs && tried) check(fs); });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      tried = true;
      let first = null;
      checkable().forEach(el => { if (!check(el) && !first) first = el.matches('fieldset') ? $('input', el) : el; });
      if (first) { first.focus(); return; }
      const rows = collect(form);
      last = bodyOf(rows);
      const btn = $('button[type=submit]', form), label = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Sending…'; }
      const wasDirty = dirty; dirty = false;
      let how = 'fail';
      let failMsg = '';
      try { how = await send(kind, rows, form); } catch (err) { how = 'fail'; if (err && err.show) failMsg = err.message; }
      finally { if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); btn.innerHTML = label; } }
      if (how === 'fail' || how === 'field') dirty = wasDirty;
      if (how === 'field') return;
      notes().forEach(n => { n.hidden = n.getAttribute('data-sent') !== how; });
      const note = notes().find(n => !n.hidden);
      if (how === 'fail' && note) { $$('a[data-mail-fallback]', note).forEach(a => { a.href = mailto(kind, rows); }); const fm = $('[data-fail-msg]', note); if (fm) fm.textContent = failMsg; }
      if (how === 'ok' || how === 'mail') {
        /* Join: what happens next lights up, one step after another (once; still under reduced motion). */
        const next = $('[data-next]'); if (next) next.classList.add('lit');
        if (kind === 'roulette') { const pick = $('input[name="film"]:checked', form), t = note && $('[data-film-title]', note); if (pick && t) t.textContent = pick.value; }
      }
      if (note) { note.setAttribute('tabindex', '-1'); note.focus(); }
    });
    notes().forEach(n => $$('[data-copy-answers]', n).forEach(b => b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(last + '\n\nTo: ' + C.email); toast('Answers copied. Paste them into an email to ' + C.email + '.'); }
      catch (e) { toast('Could not copy. Write to ' + C.email + '.'); }
    })));
  });
  $$('form[data-form]').forEach(f => {
    f.addEventListener('input', e => { if (e.target.matches('input:not([type=checkbox]):not([type=radio]), textarea') && e.target.value.trim()) dirty = true; });
  });
  addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  const qs = new URLSearchParams(location.search);
  /* v11.2: a film title typed on the Watch marquee arrives in the stage form's note */
  const qf = (qs.get('film') || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (qf) { const sn = $('#st-note'); if (sn && !sn.value) sn.value = 'My film: ' + qf; }
  /* v11.1: a name typed on Home arrives in the Join form */
  const qn = (qs.get('name') || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (qn) { const jn = $('#jn-name'); if (jn && !jn.value) jn.value = qn; }
  const want = qs.get('want');
  if (want && /^[a-z-]{2,24}$/.test(want)) $$('input[data-want~="' + want + '"]').forEach(i => { i.checked = true; });
  const act = qs.get('act');
  if (act && /^[a-z-]{2,24}$/.test(act)) $$('input[data-act="' + act + '"]').forEach(i => { i.checked = true; });

  /* ---------- Wear: the message to the club is written for you (v3) ---------- */
  const copyNow = text => {
    const t = d.createElement('textarea'), was = d.activeElement;
    t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    d.body.append(t); t.select(); t.setSelectionRange(0, text.length);
    let ok = false; try { ok = d.execCommand('copy'); } catch (e) { ok = false; }
    t.remove(); if (was && was.focus) was.focus({ preventScroll: true });
    return ok;
  };
  $$('[data-order]').forEach(f => {
    /* v9: read the item each time, because the tee stage changes it when a different tee is picked */
    const msg = () => { const s = $('input[name="size"]:checked', f); return 'Hi, I would like ' + f.getAttribute('data-order') + (s ? ', size ' + s.value : '') + '. Is it available, and how much is it?'; };
    const wa = $('[data-order-wa]', f), ig = $('[data-order-ig]', f), out = $('[data-order-msg]', f);
    const chat = f.classList.contains('tee-order') ? $('[data-chat-msg]') : null;
    const showChat = () => { if (chat) chat.textContent = msg(); };
    f.addEventListener('change', showChat); showChat();
    const sync = () => { if (wa && /^\d{8,15}$/.test(String(C.whatsapp || ''))) wa.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg()); };
    f.addEventListener('change', sync); sync();
    f.addEventListener('submit', e => e.preventDefault());
    if (ig) ig.addEventListener('click', () => {
      const text = msg(), ok = copyNow(text);
      if (!ok && navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
      if (out) { out.textContent = (ok ? 'Copied. Paste it in the chat: ' : 'Paste this in the chat: ') + '\u201c' + text + '\u201d'; out.hidden = false; }
      toast(ok ? 'Message copied. Paste it in the Instagram chat.' : 'Copy the message under the button, then paste it in the chat.');
    });
  });

  /* The view a person picked (the tee's side, the frame on the screen) goes in the address, so a shared link opens on it.
     replaceState: one history entry per page, however many taps. */
  const setParam = (k, v) => {
    try { const u = new URL(location.href); if (v == null) u.searchParams.delete(k); else u.searchParams.set(k, v); history.replaceState(history.state, '', u); } catch (e) { /* file:// or a locked history */ }
  };

  /* ---------- Wear (v9): ten tees on a stage ----------
     Pick a tee on the rail: it moves onto the stage (a same-document view transition, so the small tee grows into the big one),
     its name, colour and the order form follow, and ?tee= in the address opens a shared link on it. Tee and Print switch the stage
     between the mockup and the artwork. No motion with reduced motion; without view transitions the stage simply changes. */
  const stage = $('[data-tees]'), teeData = json('tee-data');
  if (stage && teeData) {
    const img = $('[data-tee-img]', stage), prt = $('[data-tee-print]', stage), frame = $('.tee-frame', stage), form = $('.tee-order', stage);
    const picks = $$('.tee-pick', stage), live = $('[data-tee-live]', stage), base = '../assets/img/tees/', v = '?v=v106';
    const set = (sl, kind, ws) => ws.map(w => base + sl + '-' + kind + '-' + w + '.webp' + v + ' ' + w + 'w').join(', ');
    let cur = 0;
    const apply = i => {
      const t = teeData[i]; cur = i;
      img.srcset = set(t.slug, 'tee', [640, 1200]); img.src = base + t.slug + '-tee-640.webp' + v; img.alt = t.teeAlt;
      prt.srcset = set(t.slug, 'print', [520, 1000]); prt.src = base + t.slug + '-print-520.webp' + v; prt.alt = t.printAlt;
      const mdl = $('[data-tee-model]', stage); if (mdl) { const mb = base + 'model/' + t.slug + '-model-'; mdl.srcset = mb + '480.webp?v=v10 480w, ' + mb + '960.webp?v=v10 896w'; mdl.src = mb + '960.webp?v=v10'; mdl.alt = 'An AI-generated model wearing the ' + t.colour + ' ' + t.name.replace(/[.?!]+$/, '') + ' tee'; }
      $('[data-tee-name]', stage).textContent = t.name;
      const jb = $('[data-job]', stage); if (jb) jb.textContent = String(i + 1).padStart(2, '0');
      const line = $('[data-tee-line]', stage); line.textContent = t.line; line.hidden = !t.line;
      $('[data-tee-colour]', stage).textContent = 'Shown on a ' + t.colour + ' tee';
      stage.style.setProperty('--sw', t.hex);
      form.setAttribute('data-order', 'the ' + t.name.replace(/[.?!]+$/, '') + ' tee (' + t.colour + ')');
      form.dispatchEvent(new Event('change'));
      picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    };
    const pick = (i, from) => {
      if (i === cur) return;
      const t = teeData[i];
      const swap = () => { apply(i); setParam('tee', t.slug); if (live) live.textContent = t.name + ', on a ' + t.colour + ' tee.'; };
      swap(); /* v10: no morph; the print arrives through a halftone instead (v10.js) */
      /* v11.1: the side panel answers too: the name and line rise in, the colour wash follows the tee */
      const gt = stage.querySelector('.gal-f[data-g="tee"]'); if (gt) gt.style.setProperty('--gw', gt.offsetWidth + 20 + 'px');
      stage.classList.remove('swap'); void stage.offsetWidth; stage.classList.add('swap');
      stage.dispatchEvent(new CustomEvent('teechange', { detail: { from } }));
    };
    picks.forEach((b, k) => b.addEventListener('click', () => pick(k, b)));
    /* the tee and print switch */
    const showBtns = $$('[data-show]', stage);
    showBtns.forEach(b => b.addEventListener('click', () => {
      const which = b.getAttribute('data-show');
      frame.setAttribute('data-show-state', which);
      showBtns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      if (live) live.textContent = which === 'print' ? 'Showing the print.' : 'Showing the tee.';
    }));
    /* a shared link opens on its tee */
    try { const q = new URL(location.href).searchParams.get('tee'); const k = teeData.findIndex(t => t.slug === q); if (k > 0) apply(k); } catch (e) {}
  }

  /* ---------- Wear: the print turns between front and back (a state change; transitions, so it can be reversed mid-turn) ----------
     The side facing away is aria-hidden, so a screen reader hears the print that shows. ?side=front opens on the front. */
  $$('[data-flip]').forEach(box => {
    const btns = $$('[data-side]', box.parentElement || d), front = $('.side-f', box), backSide = $('.side-b', box);
    const turn = (back, announce) => {
      box.classList.toggle('back', back);
      btns.forEach(x => x.setAttribute('aria-pressed', String((x.getAttribute('data-side') === 'back') === back)));
      if (front) front.setAttribute('aria-hidden', String(back));
      if (backSide) backSide.setAttribute('aria-hidden', String(!back));
      const live = $('[data-flip-live]'); if (live && announce) live.textContent = back ? 'Showing the back of the tee.' : 'Showing the front of the tee.';
    };
    btns.forEach(b => b.addEventListener('click', () => {
      const back = b.getAttribute('data-side') === 'back';
      turn(back, true); setParam('side', back ? null : 'front');
    }));
    if (qs.get('side') === 'front') {
      const inner = $('.flip-in', box);
      if (inner) inner.style.transition = 'none';
      turn(false, false);
      if (inner) { void inner.offsetWidth; inner.style.transition = ''; }
    }
  });

  /* ---------- Watch: a frame from the strip goes up on the screen (a View Transition inside the page) ----------
     ?frame=3 opens with the third frame on the screen (no transition on load). */
  const scr = $('[data-screen]');
  if (scr) {
    const img = $('img', scr), cap = $('[data-screen-cap]'), frames = $$('[data-frame]');
    const put = b => {
      img.src = b.getAttribute('data-src'); const set = b.getAttribute('data-srcset'); if (set) img.srcset = set; img.alt = b.getAttribute('data-alt');
      if (cap) cap.textContent = b.getAttribute('data-credit');
      /* v9.4: the room around the screen takes the new picture's light */
      const room = scr.closest('.room-cinema'); if (room) room.style.setProperty('--screen-img', 'url("' + new URL(b.getAttribute('data-src'), location.href).href + '")'); /* a full address: a url() in a custom property resolves against the stylesheet, not the page */
      frames.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    };
    const fromUrl = +qs.get('frame');
    if (Number.isInteger(fromUrl) && fromUrl > 1 && fromUrl <= frames.length) put(frames[fromUrl - 1]);
    frames.forEach((b, i) => b.addEventListener('click', () => {
      const swap = () => put(b);
      if (d.startViewTransition) d.startViewTransition(swap); else swap(); /* under reduced motion the CSS makes this a 150 ms crossfade */
      setParam('frame', i ? String(i + 1) : null);
    }));
  }

  /* ---------- Directory: your listing builds as you fill the form (the somebody theme's signature) ---------- */
  const lf = $('form[data-form="listing"]'), me = $('[data-me]');
  /* v8.2: each empty stage in The index is a link to this form; following it ticks that stage's craft */
  if (lf) $$('a[data-craft]').forEach(a => a.addEventListener('click', () => {
    const box = $$('input[name="craft"]', lf).find(i => i.value === a.getAttribute('data-craft'));
    if (box && !box.checked) { box.checked = true; box.dispatchEvent(new Event('change', { bubbles: true })); }
  }));
  if (lf && me) {
    /* v11.7: the listing preview is a film slate. It fills in as you type, counts a new take when the name is
       changed after a pause, and claps when the listing is sent. */
    const nm = $('[data-me-name]', me), cr = $('[data-me-craft]', me), rt = $('[data-me-rate]', me), ar = $('[data-me-area]', me), tk = $('[data-me-take]', me), dt = $('[data-me-date]', me);
    const RATES = { free: 'Free', food: 'Food and fuel', paid: 'Paid' };
    if (dt) dt.textContent = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' });
    let take = 1, lastName = '', idle = 0;
    const clap = () => { me.classList.remove('clap'); void me.offsetWidth; me.classList.add('clap'); };
    const draw = e => {
      const n = ($('#ls-name', lf).value || '').trim();
      const crafts = $$('input[name="craft"]:checked', lf).map(i => i.value.replace(/\s*\(.*\)\s*/, ''));
      const r = $('input[name="rate"]:checked', lf), a = ($('#ls-area', lf) || {}).value || '';
      nm.textContent = n || 'Your name';
      cr.textContent = crafts.length ? crafts.slice(0, 2).join(', ') + (crafts.length > 2 ? ' +' + (crafts.length - 2) : '') : 'Your craft';
      rt.textContent = r ? (RATES[r.value] || r.value) : 'Your rate';
      if (ar) ar.textContent = a.trim() || 'Hyderabad';
      if (e && e.target && e.target.id === 'ls-name') {
        clearTimeout(idle);
        idle = setTimeout(() => { if (n && lastName && n !== lastName && tk) { take++; tk.textContent = take; } if (n && !lastName) clap(); lastName = n; }, 900);
      }
    };
    lf.addEventListener('input', draw); lf.addEventListener('change', draw); draw();
    lf.addEventListener('submit', () => setTimeout(clap, 50));
  }

  /* ---------- v11 Join: the member card beside the form, and the Story card (1080 x 1920) ----------
     The number comes from the club's database when you join (see send() above) and is kept on this phone
     (localStorage 'nc-member'), so the card still has it when you come back. */
  const memberNow = () => { try { const m = JSON.parse(localStorage.getItem('nc-member') || 'null'); return m && Number.isInteger(m.number) ? m : null; } catch (e) { return null; } };
  const pad3 = n => String(n).padStart(3, '0');
  const mcard = $('[data-mcard]');
  if (mcard) {
    const nm = $('[data-mc-name]', mcard), no = $('[data-mc-no]', mcard), jn = $('#jn-name');
    const paint = m => {
      const typed = jn && jn.value.trim();
      nm.textContent = (m && !typed ? m.name : typed) || 'Your name';
      if (m) { no.textContent = pad3(m.number); mcard.classList.add('has-no'); $$('[data-mc-next]').forEach(x => { x.hidden = false; }); const h = $('[data-mc-hint]'); if (h) h.textContent = 'Welcome in, Nobody ' + pad3(m.number) + '.'; }
    };
    if (jn) jn.addEventListener('input', () => paint(memberNow()));
    d.addEventListener('nc:member', e => { mcard.classList.remove('stamp'); void mcard.offsetWidth; mcard.classList.add('stamp'); paint(e.detail); });
    paint(memberNow());
  }
  const card = $('[data-card]');
  if (card) {
    const cv = $('canvas', card), box = $('input[name="card-name"]', card), save = $('[data-card-save]', card), share = $('[data-card-share]', card);
    const ctx = cv.getContext('2d'), W = 1080, H = 1920;
    const DISPLAY = 'Archivo, "Arial Narrow", sans-serif', BODY = getComputedStyle(root).getPropertyValue('--ft') || 'Arial, sans-serif';
    const font = (weight, size, family, narrow) => { ctx.font = (narrow ? 'condensed ' : '') + weight + ' ' + size + 'px ' + family; if ('fontStretch' in ctx) ctx.fontStretch = narrow ? 'condensed' : 'normal'; };
    const fit = (t, max, size) => { let s = size; font(800, s, DISPLAY, true); while (ctx.measureText(t).width > max && s > 56) { s -= 4; font(800, s, DISPLAY, true); } return s; };
    const LOOKS = {
      sun: { bg: '#f5b700', fg: '#141414', soft: 'rgba(20,20,20,.72)', art: 'cut', mark: '#141414' },
      night: { bg: '#141414', fg: '#f7f2e4', soft: 'rgba(247,242,228,.72)', accent: '#f5b700', art: 'cut', mark: '#f7f2e4' },
      city: { bg: '#f8f2dd', fg: '#141414', soft: 'rgba(20,20,20,.7)', accent: '#e0a400', art: 'poster', mark: '#141414' }
    };
    const imgs = {};
    const loadImg = (k, src) => imgs[k] || (imgs[k] = new Promise(res => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }));
    const base = (($('link[rel=stylesheet][href*="site.css"]') || {}).href || '').replace(/css\/site\.css.*$/, '');
    const markSvg = c => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 454 426"><path fill="' + c + '" d="M0 0H127L322 209.6V0H454V426H339L124 170V426H0Z"/><path fill="#F5B700" fill-rule="evenodd" d="M343 69 454 1V346H343ZM360 82V346H429V47Z"/><path fill="#FAE8B8" d="M360 82 429 47V346H360Z"/><path fill="#F5B700" d="M343 346H433L339 426 302 381Z"/></svg>');
    const look = () => (($('input[name="look"]:checked', card) || {}).value) || 'sun';
    let token = 0;
    const draw = async () => {
      const my = ++token, L = LOOKS[look()] || LOOKS.sun, m = memberNow();
      const [art, mark] = await Promise.all([
        L.art === 'poster' ? loadImg('poster', base + 'img/brand/poster-art-1000.webp') : loadImg('cut', base + 'img/brand/charminar-cut-800.webp'),
        loadImg('mark-' + L.mark, markSvg(L.mark))]);
      if (my !== token) return;
      const name = ((box.value || '').trim().slice(0, 40) || (m && m.name) || 'Your name').toUpperCase();
      ctx.fillStyle = L.bg; ctx.fillRect(0, 0, W, H);
      if (art) {
        if (L.art === 'poster') { const w = W * 1.12, h = art.height * w / art.width; ctx.drawImage(art, W - w + 30, H - h + 20, w, h); }
        else { const w = W * .8, h = art.height * w / art.width; ctx.drawImage(art, W - w + 70, H - h + 50, w, h); }
      }
      if (mark) ctx.drawImage(mark, 80, 120, 128, 120);
      ctx.fillStyle = L.fg; ctx.textBaseline = 'alphabetic';
      font(800, 52, DISPLAY, false); ctx.fillText('THE NOBODY CLUB', 236, 178);
      ctx.fillStyle = L.soft; font(700, 38, BODY, false); ctx.fillText('Hyderabad · Member', 236, 232);
      /* The name: as big as it fits, on one line or two. */
      ctx.fillStyle = L.fg;
      const max = W - 160, words = name.split(' ');
      let lines = [name], size = 210;
      font(800, size, DISPLAY, true);
      if (ctx.measureText(name).width > max && words.length > 1) {
        let best = null;
        for (let i = 1; i < words.length; i++) { const l = [words.slice(0, i).join(' '), words.slice(i).join(' ')]; const wd = Math.max(...l.map(t => ctx.measureText(t).width)); if (!best || wd < best.wd) best = { l, wd }; }
        lines = best.l;
      }
      while (Math.max(...lines.map(t => ctx.measureText(t).width)) > max && size > 64) { size -= 6; font(800, size, DISPLAY, true); }
      let y = 330 + size * .78;
      lines.forEach((t, i) => { ctx.fillText(t, 80, y + i * size * .92); });
      y += (lines.length - 1) * size * .92;
      font(800, 132, DISPLAY, true); ctx.fillStyle = L.accent || L.fg;
      y += 170; ctx.fillText('NO. ' + (m ? pad3(m.number) : ''), 80, y);
      if (!m) { const x = 80 + ctx.measureText('NO. ').width; ctx.fillRect(x, y - 16, 230, 13); }
      ctx.fillStyle = L.fg; font(700, 52, BODY, false);
      y += 110; ctx.fillText('Walk in as a nobody.', 80, y); ctx.fillText('Walk out as somebody.', 80, y + 70);
      ctx.fillStyle = L.soft; font(700, 36, BODY, false); ctx.fillText('thenobodyclub.com', 80, y + 150); ctx.fillText('@thenobodyclubhyd', 80, y + 200);
      const hint = $('[data-card-no-hint]'); if (hint) hint.hidden = !!m;
    };
    const ready = d.fonts && d.fonts.load ? Promise.all([d.fonts.load('condensed 800 96px Archivo'), d.fonts.load('800 52px Archivo'), d.fonts.load('700 56px ' + BODY)]).catch(() => {}) : Promise.resolve();
    const joinName = $('#jn-name');
    if (joinName) joinName.addEventListener('change', () => { if (!box.value) { box.value = joinName.value.trim(); draw(); } });
    d.addEventListener('nc:member', e => { if (!box.value) box.value = e.detail.name; draw(); });
    const mm = memberNow(); if (mm && !box.value) box.value = mm.name;
    box.addEventListener('input', draw);
    card.addEventListener('change', e => { if (e.target.name === 'look') draw(); });
    const blob = () => new Promise(r => cv.toBlob(r, 'image/png'));
    const fileName = () => 'nobody-club-' + (memberNow() ? pad3(memberNow().number) : 'card') + '.png';
    save.addEventListener('click', async () => {
      const b = await blob(); if (!b) return;
      const a = d.createElement('a'); a.href = URL.createObjectURL(b); a.download = fileName();
      d.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      toast('Card saved. Post it to your Story and tag @thenobodyclubhyd.');
    });
    if (share) {
      share.hidden = !(navigator.canShare && navigator.share);
      share.addEventListener('click', async () => {
        const b = await blob(); if (!b) return;
        const file = new File([b], fileName(), { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'The Nobody Club' }); } catch (e) { /* closed */ } }
        else toast('This phone cannot share files. Save the card instead.');
      });
    }
    /* Drawn only as it nears the screen, so it never competes with the first paint on a slow phone. */
    let drawn = false;
    const first = () => { if (drawn) return; drawn = true; draw(); ready.then(draw); };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); first(); } }, { rootMargin: '600px 0px' });
      io.observe(card);
    } else first();
    box.addEventListener('focus', first);
  }


  /* ---------- v11.3: a film fact, once a visit, after you have been reading a while. Small, closable, never in the way. ---------- */
  const FACTS = [
    ['RRR’s “Naatu Naatu” won the Oscar for Best Original Song in 2023, the first song from an Indian film to win it.', 'https://en.wikipedia.org/wiki/Naatu_Naatu'],
    ['Ramoji Film City, on the edge of Hyderabad, holds the Guinness World Record as the world’s largest film studio complex.', 'https://en.wikipedia.org/wiki/Ramoji_Film_City'],
    ['After Balagam (2023) opened, sarpanches across Telangana screened it on big screens in village squares.', 'https://www.gulte.com/movienews/235481/balagam-village-screenings-create-a-new-trend'],
    ['C/o Kancharapalem (2018) was made with around 80 non-actors from the Visakhapatnam neighbourhood it is named after.', 'https://en.wikipedia.org/wiki/C/o_Kancharapalem'],
    ['Pelli Choopulu (2016), a debut film, won the National Film Award for Best Feature Film in Telugu.', 'https://en.wikipedia.org/wiki/Pelli_Choopulu']
  ];
  const factSeen = () => { try { return sessionStorage.getItem('nc-fact') === '1'; } catch (e) { return true; } };
  if (!factSeen() && !$('.adm') && !$('form[data-form]:focus-within')) {
    let shown = false;
    const showFact = () => {
      if (shown || factSeen() || d.querySelector('input:focus, textarea:focus')) return; shown = true;
      try { sessionStorage.setItem('nc-fact', '1'); } catch (e) {}
      const [text, src] = FACTS[Math.floor(Math.random() * FACTS.length)];
      const el = d.createElement('aside'); el.className = 'fact'; el.setAttribute('aria-label', 'Film fact');
      el.innerHTML = '<p class="fact-k">Film fact</p><p class="fact-t"></p><p class="fact-s"><a rel="noopener" target="_blank">Source</a></p><button class="fact-x" type="button" aria-label="Close the film fact">×</button>';
      $('.fact-t', el).textContent = text; $('a', el).href = src;
      d.body.append(el); requestAnimationFrame(() => el.classList.add('on'));
      const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 400); d.removeEventListener('keydown', esc1); };
      const esc1 = e => { if (e.key === 'Escape') close(); };
      $('.fact-x', el).addEventListener('click', close); d.addEventListener('keydown', esc1);
      setTimeout(() => { if (d.body.contains(el) && !el.matches(':hover, :focus-within')) close(); }, 16000);
    };
    setTimeout(() => { const go = () => { if (scrollY > innerHeight * .6) { showFact(); removeEventListener('scroll', go); } }; addEventListener('scroll', go, { passive: true }); go(); }, 20000);
  }

  /* ---------- Movie Roulette poll (v3) ---------- */
  const poll = json('poll-data'), pf = $('form[data-form="roulette"]');
  if (pf && poll && poll.open && Array.isArray(poll.films) && poll.films.length) {
    $('.films', pf).innerHTML = poll.films.map(f => {
      const meta = [f.year, f.minutes && f.minutes + ' min', f.language, f.certificate, f.cinema && 'At ' + f.cinema].filter(Boolean).join('. ');
      return '<label class="chip"><input type="radio" name="film" value="' + esc(f.title) + '"><span>' + esc(f.title) + (meta ? ' (' + esc(meta) + ')' : '') + '</span></label>';
    }).join('');
    $$('[data-poll-closed]').forEach(x => { x.hidden = true; });
    $$('[data-poll-open]').forEach(x => { x.hidden = false; });
    const rb = $('[data-board="roulette"]'); if (rb) rb.textContent = 'This week\u2019s poll is open';
  }

  /* ---------- v11 Directory: approved listings from the club's database (plus any in the data block),
     with a search box and one-craft filter. Emails never reach this page; people ask the club for an intro. ---------- */
  const RATE = { free: 'Free, for the experience', food: 'Food and fuel', paid: 'Paid, let us talk' };
  const pl = $('[data-people]');
  if (pl) {
    const tools = $('[data-dx-tools]'), q = $('#dx-q'), chips = $('[data-dx-chips]'), count = $('[data-dx-count]'), none = $('[data-dx-none]');
    let people = Array.isArray(json('people-data')) ? json('people-data') : [], craft = '';
    const short = c => c.replace(/\s*\(.*\)$/, '');
    const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
    const card = p => {
      const crafts = (p.crafts || []).map(c => '<li>' + esc(short(c)) + '</li>').join('');
      const meta = [p.area, p.languages].filter(Boolean).map(esc).join(' · ');
      const work = safeUrl(p.link) ? '<a class="btn btn-2" href="' + esc(p.link) + '" rel="noopener nofollow ugc" target="_blank">See the work</a>' : '';
      const ig = /^[a-z0-9._]{1,30}$/.test(p.instagram || '') ? '<a class="tl" href="https://www.instagram.com/' + p.instagram + '/" rel="noopener nofollow" target="_blank">@' + esc(p.instagram) + '</a>' : '';
      const intro = '<a class="tl" href="mailto:' + C.email + '?subject=' + encodeURIComponent('Intro to ' + (p.name || '')) + '">Ask for an intro</a>';
      return '<article class="pcard dx-card"><p class="dx-rate dx-' + esc(p.rate || '') + '">' + esc(RATE[p.rate] || '') + '</p><h3 class="dx-name"' + L(p.name) + '>' + esc(p.name) + '</h3>' +
        (crafts ? '<ul class="dx-tags" role="list">' + crafts + '</ul>' : '') + (meta ? '<p class="small quiet">' + meta + '</p>' : '') +
        '<p class="dx-acts">' + work + ig + intro + '</p></article>';
    };
    /* Search first: nobody shows until someone types or picks a craft. */
    const first = $('[data-dx-first]');
    const render = () => {
      const t = (q && q.value || '').trim().toLowerCase();
      const asked = t.length > 0 || !!craft;
      const shown = asked ? people.filter(p => (!craft || (p.crafts || []).includes(craft)) &&
        (!t || [p.name, (p.crafts || []).join(' '), p.area, p.languages].join(' ').toLowerCase().includes(t))) : [];
      pl.innerHTML = shown.map(card).join('');
      pl.classList.toggle('in', shown.length > 0);
      const n = people.length;
      if (count) count.textContent = !n ? 'Nobody has listed yet. The first name could be yours.' :
        !asked ? n + (n === 1 ? ' person is listed. Search to find them.' : ' people are listed. Search to find them.') :
        shown.length + (shown.length === 1 ? ' match' : ' matches');
      if (none) none.hidden = !asked || shown.length > 0 || !n;
      if (first) first.hidden = n > 0;
    };
    const setup = () => {
      if (!people.length) return;
      const all = [...new Set(people.flatMap(p => p.crafts || []))].sort();
      if (chips) {
        craft = ''; chips.innerHTML = all.map(c => '<button type="button" class="dx-chip" aria-pressed="false" data-c="' + esc(c) + '">' + esc(short(c)) + '</button>').join('');
      }
      render();
    };
    if (chips) chips.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true'; craft = on ? b.getAttribute('data-c') : ''; $$('[data-c]', chips).forEach(x => x.setAttribute('aria-pressed', String(on && x === b))); render(); });
    if (q) q.addEventListener('input', render);
    if (people.length) setup();
    api().then(cfg => cfg && fetch('/api/listings', { headers: { Accept: 'application/json' } }).then(r => r.ok ? r.json() : []).then(list => {
      if (Array.isArray(list) && list.length) { people = list.concat(people); setup(); }
    })).catch(() => {});
  }

  /* ---------- Watch: originals from the data block; a light YouTube player loads only when pressed (v3) ---------- */
  const reel = json('watch-data'), rl = $('[data-reel]');
  if (rl && Array.isArray(reel) && reel.length) {
    rl.innerHTML = reel.map(f => {
      const id = /^[\w-]{11}$/.test(f.youtube || '') ? f.youtube : '';
      const meta = [f.kind, f.year, f.minutes && f.minutes + ' min', f.language].filter(Boolean).join('. ');
      return '<article>' + (id ? '<button class="btn" type="button" data-yt="' + id + '">Play ' + esc(f.title) + '</button>' : '') + '<h3 class="h4"' + L(f.title) + '>' + esc(f.title) + '</h3>' + (meta ? '<p class="quiet">' + esc(meta) + '.</p>' : '') + '</article>';
    }).join('');
    rl.hidden = false; $$('[data-watch-empty]').forEach(x => { x.hidden = true; });
    rl.addEventListener('click', e => {
      const b = e.target.closest('[data-yt]'); if (!b) return;
      const f = d.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0&playsinline=1';
      f.title = b.textContent.replace(/^Play /, ''); f.allow = 'autoplay; encrypted-media; picture-in-picture; web-share'; f.allowFullscreen = true;
      f.style.cssText = 'width:100%;aspect-ratio:16/9;border:0';
      b.replaceWith(f); f.focus();
    });
  }
})();
