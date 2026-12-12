/* v11.2 Watch: a cinema marquee with changeable letters. Type a title and the letters flip over one by one,
   the way someone on a ladder would change them. "Book your premiere" carries the title to the stage form note. */
(() => {
  const mq = document.querySelector('[data-marquee]');
  if (!mq) return;
  const r1 = mq.querySelector('[data-mq-row1]'), r2 = mq.querySelector('[data-mq-row2]');
  const input = document.getElementById('mq-i'), book = document.querySelector('[data-mq-book]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W1 = 18, W2 = 18;
  const build = (row, n) => { row.innerHTML = ''; for (let i = 0; i < n; i++) { const c = document.createElement('span'); c.className = 'mq-c'; c.textContent = ' '; row.append(c); } };
  build(r1, W1); build(r2, W2);
  const set = (row, text, n) => {
    const t = text.toUpperCase().slice(0, n), pad = Math.floor((n - t.length) / 2), full = ' '.repeat(pad) + t + ' '.repeat(n - t.length - pad);
    [...row.children].forEach((c, i) => {
      const ch = full[i] || ' ';
      if (c.textContent === ch) return;
      if (reduce) { c.textContent = ch; c.classList.toggle('on', ch !== ' '); return; }
      setTimeout(() => { c.classList.remove('flip'); void c.offsetWidth; c.textContent = ch; c.classList.toggle('on', ch !== ' '); c.classList.add('flip'); }, Math.abs(i - n / 2) * 28);
    });
  };
  const DEFAULT = ['YOUR FILM', 'A NOBODY PREMIERE'];
  set(r1, DEFAULT[0], W1); set(r2, DEFAULT[1], W2);
  if (input) input.addEventListener('input', () => {
    const v = input.value.replace(/\s+/g, ' ').trim();
    set(r1, v || DEFAULT[0], W1);
    if (book) book.href = '../experience/index.html?act=filmmakers' + (v ? '&film=' + encodeURIComponent(v) : '') + '#stage';
  });
  if (input) input.form && input.form.addEventListener('submit', e => { e.preventDefault(); if (book) location.href = book.href; });
})();
