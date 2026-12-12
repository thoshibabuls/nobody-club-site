/* v11.1 Watch: the screen runs a film leader before the title, the way a print starts in a projection booth:
   5, 4, 3, 2, 1, each with its sweeping hand, grain, a flicker and the odd scratch. Then "Nobody's premiere." lands.
   Once per visit; skipped with reduced motion; tap the screen to run it again. Drawn on a canvas, no libraries. */
(() => {
  const screen = document.querySelector('.proj .room-ph');
  const title = document.querySelector('.proj-title');
  if (!screen || !title) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = (() => { try { return sessionStorage.getItem('nc-leader') === '1'; } catch (e) { return false; } })();
  if (reduce) return;

  const cv = document.createElement('canvas');
  cv.className = 'leader'; cv.setAttribute('aria-hidden', 'true');
  screen.append(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, raf = 0;
  const size = () => {
    const r = screen.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    W = Math.round(r.width * d); H = Math.round(r.height * d); cv.width = W; cv.height = H;
  };

  const PER = 700, N = 5;
  const draw = (t) => {
    const i = Math.floor(t / PER), f = (t % PER) / PER, n = N - i;
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.36;
    const flick = 0.92 + Math.random() * 0.08;
    ctx.fillStyle = `rgb(${Math.round(214 * flick)},${Math.round(203 * flick)},${Math.round(178 * flick)})`;
    ctx.fillRect(0, 0, W, H);
    /* the sweeping hand: the passed part of the turn is a shade darker */
    ctx.fillStyle = 'rgba(60,48,34,.28)';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, Math.hypot(W, H), -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,32,22,.85)'; ctx.lineWidth = Math.max(2, W / 400);
    ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, H); ctx.stroke();
    ctx.lineWidth = Math.max(3, W / 260);
    [R, R * 0.82].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });
    ctx.fillStyle = 'rgba(30,24,16,.92)';
    ctx.font = `800 ${Math.round(R * 1.15)}px Archivo, "Arial Narrow", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(n), cx + (Math.random() - 0.5) * W * 0.002, cy + R * 0.06 + (Math.random() - 0.5) * H * 0.003);
    /* grain, dust and a scratch now and then */
    for (let k = 0; k < 140; k++) { ctx.fillStyle = Math.random() < 0.5 ? 'rgba(20,16,10,.18)' : 'rgba(255,250,235,.16)'; const s = Math.random() * 2.2 + 0.6; ctx.fillRect(Math.random() * W, Math.random() * H, s, s); }
    if (Math.random() < 0.35) { ctx.strokeStyle = 'rgba(25,20,12,.35)'; ctx.lineWidth = 1; const x = Math.random() * W; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (Math.random() - 0.5) * 12, H); ctx.stroke(); }
    if (Math.random() < 0.08) { ctx.fillStyle = 'rgba(20,16,10,.5)'; ctx.beginPath(); ctx.arc(Math.random() * W, Math.random() * H, Math.random() * 6 + 2, 0, Math.PI * 2); ctx.fill(); }
    const g = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, Math.hypot(W, H) / 1.6);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,20,10,.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  };

  const run = () => {
    cancelAnimationFrame(raf); size();
    screen.classList.add('rolling'); screen.classList.remove('rolled');
    cv.style.opacity = '1';
    const t0 = performance.now();
    const tick = now => {
      const t = now - t0;
      if (t < PER * N) { draw(t); raf = requestAnimationFrame(tick); return; }
      screen.classList.remove('rolling'); screen.classList.add('rolled');
      cv.style.opacity = '0';
      try { sessionStorage.setItem('nc-leader', '1'); } catch (e) {}
    };
    raf = requestAnimationFrame(tick);
  };

  /* Start when the screen is on view and fonts are in, so the numbers draw in the right face */
  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  if (seen) { screen.classList.add('rolled'); cv.style.opacity = '0'; }
  else ready.then(() => { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); run(); } }, { threshold: 0.4 }); io.observe(screen); });
  const again = document.createElement('button');
  again.type = 'button'; again.className = 'leader-again'; again.textContent = 'Run the leader again';
  again.addEventListener('click', run);
  screen.after(again);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); });
  addEventListener('resize', () => { if (screen.classList.contains('rolling')) size(); });
})();
