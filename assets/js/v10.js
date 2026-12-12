/* v10: Home film stage and the next-date ticket (prompts/SITE-V10-REWORK-PROMPT.md §2, §13). Native, no library. */
(() => {
  'use strict';

  /* Today in Hyderabad, as YYYY-MM-DD, whatever the visitor's own time zone. */
  const todayIST = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const daysUntil = iso => {
    const t = Date.parse(todayIST() + 'T00:00:00Z'), d = Date.parse(iso + 'T00:00:00Z');
    return Number.isNaN(d) ? NaN : Math.round((d - t) / 864e5);
  };
  const relWord = n => n === 0 ? 'tonight' : n === 1 ? 'tomorrow' : n > 1 && n < 7 ? `in ${n} days` : '';

  /* The ticket on the fan: add the relative day, or say honestly that no date is set. */
  document.querySelectorAll('.hero-tk[data-date]').forEach(tk => {
    const n = daysUntil(tk.dataset.date);
    if (Number.isNaN(n)) return;
    if (n < 0) {
      tk.classList.add('is-past');
      tk.setAttribute('href', tk.dataset.past || 'experience/index.html');
      tk.querySelector('b').textContent = 'Soon';
      tk.querySelector('span').textContent = 'Next date to come.';
      return;
    }
    const w = relWord(n);
    if (w) { const r = document.createElement('span'); r.className = 'rel'; r.textContent = w; tk.querySelector('span').append(r); }
  });



  /* Experience: the docked next-event row (v10 §6, §13.2 item 12). Past the date it says so, honestly. */
  document.querySelectorAll('.next-row[data-date], .xp-tk[data-date]').forEach(row => {
    const n = daysUntil(row.dataset.date);
    if (Number.isNaN(n)) return;
    if (n < 0) {
      row.classList.add('is-past');
      row.innerHTML = '';
      const k = document.createElement('p'); k.className = 'nr-k'; k.textContent = 'Next in the city';
      const t = document.createElement('p'); t.className = 'nr-t'; t.textContent = 'Next date to come.';
      const a = document.createElement('a'); a.className = 'btn nr-go'; a.href = row.dataset.pastHref; a.rel = 'noopener'; a.textContent = 'Dates on Instagram';
      row.append(k, t, a);
      return;
    }
    const w = relWord(n), r = row.querySelector('.rel');
    if (w && r) r.textContent = w;
  });


  /* Watch (v10.2): "While the screen waits" is a screening-room carousel. One frame large in the middle, its neighbours dimmed
     at the sides; arrows, arrow keys, a swipe or a click on a neighbour move it. Without this script the plain strip stays. */
  const reel = document.getElementById('frames');
  const strip = reel && reel.querySelector('.frames');
  if (strip) {
    const src = [...strip.querySelectorAll('[data-frame]')].map(b => ({ src: b.dataset.src, set: b.dataset.srcset || '', alt: b.dataset.alt || '', cap: (b.querySelector('span') || {}).textContent || '', credit: b.dataset.credit || '' }));
    const n = src.length; let cur = 0;
    const car = document.createElement('div'); car.className = 'cine-car'; car.setAttribute('role', 'region'); car.setAttribute('aria-roledescription', 'carousel'); car.setAttribute('aria-label', 'Old picture palaces'); car.tabIndex = 0;
    const track = document.createElement('div'); track.className = 'cc-track';
    const slides = src.map((f, k) => {
      const s = document.createElement('figure'); s.className = 'cc-slide'; s.setAttribute('role', 'group'); s.setAttribute('aria-roledescription', 'slide'); s.setAttribute('aria-label', `${k + 1} of ${n}`);
      const img = new Image(); img.src = f.src; if (f.set) { img.srcset = f.set; img.sizes = '(min-width:1024px) 60vw, 86vw'; } img.alt = f.alt; img.decoding = 'async'; if (k > 2) img.loading = 'lazy';
      s.append(img); s.addEventListener('click', () => { if (k !== cur) go(k); }); track.append(s); return s;
    });
    const bar = document.createElement('div'); bar.className = 'cc-bar';
    const prev = document.createElement('button'); prev.type = 'button'; prev.className = 'cc-btn cc-prev'; prev.setAttribute('aria-label', 'Previous frame');
    const next = document.createElement('button'); next.type = 'button'; next.className = 'cc-btn cc-next'; next.setAttribute('aria-label', 'Next frame');
    const cap = document.createElement('p'); cap.className = 'cc-cap'; cap.setAttribute('aria-live', 'polite');
    const count = document.createElement('p'); count.className = 'cc-count';
    bar.append(prev, cap, count, next);
    car.append(track, bar);
    strip.hidden = true; const ctl = reel.querySelector('.strip-ctl'); if (ctl) ctl.hidden = true;
    strip.after(car);
    const go = k => {
      cur = (k + n) % n;
      slides.forEach((s, i) => { let d = i - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n; s.style.setProperty('--d', d); s.classList.toggle('is-on', d === 0); s.setAttribute('aria-hidden', String(d !== 0)); });
      cap.innerHTML = ''; const t = document.createElement('b'); t.textContent = src[cur].cap; const c = document.createElement('span'); c.textContent = src[cur].credit; cap.append(t, c);
      count.textContent = `${cur + 1} / ${n}`;
    };
    prev.addEventListener('click', () => go(cur - 1)); next.addEventListener('click', () => go(cur + 1));
    car.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } });
    let x0 = null; car.addEventListener('pointerdown', e => { x0 = e.clientX; }); car.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1)); });
    go(0);
    /* v10.3: it plays on its own, one frame every 5 s, with a timer bar and a pause button (WCAG 2.2.2).
       It pauses while you point at it, focus it or use it, when it is off screen or the tab is hidden, and never starts under reduced motion. */
    const rmC = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pp = document.createElement('button'); pp.type = 'button'; pp.className = 'cc-btn cc-pp'; pp.setAttribute('aria-label', 'Pause the slideshow'); pp.setAttribute('aria-pressed', 'false');
    const timer = document.createElement('span'); timer.className = 'cc-timer'; timer.setAttribute('aria-hidden', 'true');
    bar.insertBefore(pp, next); track.append(timer);
    let user = rmC, hold = false, seen = false, tid = 0;
    const playing = () => !user && !hold && seen && !document.hidden;
    const sync = () => {
      clearTimeout(tid); const on = playing();
      car.classList.toggle('is-playing', on); pp.setAttribute('aria-pressed', String(user)); pp.setAttribute('aria-label', user ? 'Play the slideshow' : 'Pause the slideshow');
      timer.style.animation = 'none'; void timer.offsetWidth; timer.style.animation = '';
      if (on) tid = setTimeout(() => { go(cur + 1); sync(); }, 4000);
    };
    pp.addEventListener('click', () => { user = !user; sync(); });
    [prev, next].forEach(b => b.addEventListener('click', sync));
    slides.forEach(s => s.addEventListener('click', sync));
    // v10.5: a resting pointer no longer stops it (that read as "stuck"); only keyboard focus holds it, so a keyboard user can read
    car.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { hold = true; sync(); } });
    car.addEventListener('focusout', e => { if (!car.contains(e.relatedTarget)) { hold = false; sync(); } });
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { threshold: 0.4 }).observe(car);
    car.addEventListener('keydown', () => setTimeout(sync));
  }


  /* Directory (v10.3): when nobody points at the crafts, the light walks down them on its own, every 2.6 s, so the photos are found.
     Desktop with a fine pointer only; it stops for good once someone points, focuses or prefers less motion. */
  const sl = document.querySelector('.spot-list');
  if (sl && matchMedia('(min-width: 1024px) and (hover: hover)').matches) {
    const lis = [...sl.children]; let k = 0, stop = matchMedia('(prefers-reduced-motion: reduce)').matches, vis = false, iv = 0;
    const lite = () => lis.forEach((li, i) => li.classList.toggle('is-lit', i === k));
    lite();
    const run = () => { clearInterval(iv); if (!stop && vis) iv = setInterval(() => { k = (k + 1) % lis.length; lite(); }, 2600); };
    ['pointerenter', 'focusin'].forEach(ev => sl.addEventListener(ev, () => { stop = true; clearInterval(iv); }));
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; run(); }, { threshold: 0.3 }).observe(sl);
  }


  /* v10.4: the header matches a dark hero while the hero is under it, then returns to the page's theme */
  const root = document.documentElement;
  if (root.dataset.hero === 'dark') {
    const heroEl = document.querySelector('.hero5, .room, .spot');
    const top = document.querySelector('.top');
    if (heroEl && top) new IntersectionObserver(([e]) => root.classList.toggle('hdr-past', !e.isIntersecting), { rootMargin: `-${top.offsetHeight}px 0px 0px 0px`, threshold: 0 }).observe(heroEl);
  }

  /* Merch: the before/after slider and the halftone print on a new tee (v10 §4, §13.2 item 10). */
  const shop = document.querySelector('.shop [data-tees]');
  if (shop) {
    const frame = shop.querySelector('.tee-frame'), r = shop.querySelector('.ab-r');
    const reducedM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const setAb = n => {
      frame.style.setProperty('--ab', n + '%');
      r.setAttribute('aria-valuetext', n <= 0 ? 'Mockup' : n >= 100 ? 'Artwork' : `${n} % artwork`);
    };
    if (r) {
      r.addEventListener('input', () => setAb(+r.value));
      setAb(+r.value);
      // one gentle nudge the first time the stage is seen, so the slider reads as a slider. No loop.
      if (!reducedM) new IntersectionObserver((es, io) => {
        if (!es[0].isIntersecting) return; io.disconnect();
        if (+r.value !== 0) return;
        const t0 = performance.now(), D = 900;
        const step = t => { const k = Math.min(1, (t - t0) / D); const n = Math.round(Math.sin(k * Math.PI) * 18); if (+r.value === 0 || r.dataset.nudge) { r.dataset.nudge = 1; setAb(n); } if (k < 1 && r.dataset.nudge) requestAnimationFrame(step); else { delete r.dataset.nudge; setAb(+r.value); } };
        r.addEventListener('pointerdown', () => { delete r.dataset.nudge; }, { once: true });
        r.addEventListener('keydown', () => { delete r.dataset.nudge; }, { once: true });
        requestAnimationFrame(step);
      }, { threshold: 0.5 }).observe(frame);
    }
    // v10.5: the gallery is scrolled, not clicked: three pictures stacked on desktop, a swipe row on phones
    // a pick made with the pointer gets the halftone; keyboard picks change at once (audit item 6)
    let viaPointer = false;
    shop.addEventListener('pointerdown', e => { viaPointer = !!e.target.closest('.tee-pick'); }, true);
    shop.addEventListener('keydown', () => { viaPointer = false; }, true);
    shop.addEventListener('teechange', () => {
      if (r) { r.value = 0; setAb(0); }
      if (reducedM || !viaPointer) return;
      frame.classList.remove('ht'); void frame.offsetWidth; frame.classList.add('ht'); // restarts if picked again mid-reveal
      clearTimeout(frame._ht); frame._ht = setTimeout(() => frame.classList.remove('ht'), 700);
    });
  }

  /* The film behind the headline. Only runs when the page says the film files exist (data-film). */
  const v = document.querySelector('.hero5-film video[data-film]');
  if (!v) return;
  const btn = document.querySelector('.film-btn');
  const conn = navigator.connection || {};
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')) return;

  let wanted = true; // false once the visitor pauses it
  const setBtn = playing => {
    if (!btn) return;
    btn.hidden = false;
    btn.dataset.state = playing ? 'playing' : 'paused';
    btn.setAttribute('aria-pressed', playing ? 'false' : 'true');
  };
  const tryPlay = () => v.play().then(() => setBtn(true)).catch(() => setBtn(false));

  const attach = () => {
    const wide = matchMedia('(min-width: 768px)').matches;
    const big = matchMedia('(min-width: 1440px) and (min-resolution: 1.5dppx)').matches;
    const cut = wide ? (big ? '1920' : '1280') : '720x900';
    const tag = v.dataset.film;
    ['webm', 'mp4'].forEach(t => { // WebM first: browsers take the first source they support
      const s = document.createElement('source');
      s.src = `assets/video/home-hero-${cut}.${t}?v=${tag}`;
      s.type = `video/${t}`;
      v.append(s);
    });
    v.addEventListener('canplaythrough', () => v.classList.add('on'), { once: true });
    v.addEventListener('error', () => { v.remove(); if (btn) btn.hidden = true; }, true);
    v.load();
    tryPlay();
  };

  // Load after the page itself, in idle time, so the poster stays the LCP.
  const start = () => ('requestIdleCallback' in window ? requestIdleCallback(attach, { timeout: 2500 }) : setTimeout(attach, 600));
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });

  btn && btn.addEventListener('click', () => {
    if (v.paused) { wanted = true; tryPlay(); } else { wanted = false; v.pause(); setBtn(false); }
  });
  new IntersectionObserver(([e]) => {
    if (!v.currentSrc) return;
    if (e.isIntersecting && wanted) tryPlay(); else if (!e.isIntersecting) v.pause();
  }, { threshold: 0.15 }).observe(v);
  document.addEventListener('visibilitychange', () => {
    if (!v.currentSrc) return;
    if (document.hidden) v.pause(); else if (wanted) tryPlay();
  });
})();
