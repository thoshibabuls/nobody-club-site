/* The Nobody Club admin (v11). Reads the club's database through /api/admin/*, which Cloudflare Access protects
   and the Worker checks again. Everything shown is escaped; nothing here is cached. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const state = $('[data-state]'), table = $('[data-table]'), q = $('#adm-q'), exp = $('[data-export]');
  const RATE = { free: 'Free', food: 'Food and fuel', paid: 'Paid' };
  const list = v => { try { return JSON.parse(v || '[]').join(', '); } catch (e) { return ''; } };
  const when = v => v ? new Date(v).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '';
  const COLS = {
    members: [['No.', r => String(r.number).padStart(3, '0')], ['Name', r => r.name], ['WhatsApp', r => r.whatsapp], ['Email', r => r.email], ['Turns up for', r => list(r.wants)], ['Guide', r => r.guide ? 'Yes' : ''], ['Joined', r => when(r.created_at)]],
    listings: [['Status', r => r.status], ['Name', r => r.name], ['WhatsApp', r => r.whatsapp], ['Email', r => r.email], ['Crafts', r => list(r.crafts)], ['Rate', r => RATE[r.rate] || r.rate], ['Area', r => r.area], ['Languages', r => r.languages], ['Link', r => r.link], ['Sent', r => when(r.created_at)]],
    stage: [['Name', r => r.name], ['WhatsApp', r => r.whatsapp], ['Email', r => r.email], ['What', r => r.what], ['Link', r => r.link], ['Note', r => r.note], ['Sent', r => when(r.created_at)]]
  };
  let data = null, tab = 'members';
  const say = m => { state.hidden = !m; state.textContent = m; };

  const cell = (k, v) => {
    if (k === 'Link' && /^https?:\/\//.test(v)) return '<td><a href="' + esc(v) + '" rel="noopener noreferrer" target="_blank">Open</a></td>';
    if (k === 'WhatsApp' && /^\d{11,15}$/.test(v)) return '<td><a href="https://wa.me/' + v + '" rel="noopener noreferrer" target="_blank">+' + esc(v) + '</a></td>';
    if (k === 'Email' && v) return '<td><a href="mailto:' + esc(v) + '">' + esc(v) + '</a></td>';
    if (k === 'Status') return '<td><span class="adm-st adm-' + esc(v) + '">' + esc(v) + '</span></td>';
    return '<td>' + esc(v) + '</td>';
  };
  const actions = r => '<td class="adm-acts">' +
    (r.status !== 'approved' ? '<button type="button" class="btn" data-set="approved" data-id="' + r.id + '">Approve</button>' : '') +
    (r.status !== 'hidden' ? '<button type="button" class="btn btn-2" data-set="hidden" data-id="' + r.id + '">Hide</button>' : '') + '</td>';

  const render = () => {
    const t = (q.value || '').trim().toLowerCase();
    const rows = (data[tab] || []).filter(r => !t || JSON.stringify(r).toLowerCase().includes(t));
    const cols = COLS[tab];
    exp.href = '/api/admin/export?t=' + tab;
    if (!rows.length) { table.innerHTML = '<p class="adm-empty">' + (t ? 'Nothing matches.' : 'Nothing here yet.') + '</p>'; return; }
    const head = cols.map(c => '<th scope="col">' + c[0] + '</th>').join('') + (tab === 'listings' ? '<th scope="col">Show on site</th>' : '');
    const body = rows.map(r => '<tr>' + cols.map(([k, f]) => cell(k, f(r))).join('') + (tab === 'listings' ? actions(r) : '') + '</tr>').join('');
    table.innerHTML = '<table><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table>';
  };

  const stats = () => {
    const pend = data.listings.filter(l => l.status === 'pending').length;
    const el = $('[data-stats]'); el.hidden = false;
    el.innerHTML = '<p><b>' + Math.max(0, data.members.length - 1) + '</b> members joined</p>' +
      '<p><b>' + data.members.filter(m => m.guide).length + '</b> want the Weekend Guide</p>' +
      '<p><b>' + pend + '</b> listings waiting</p><p><b>' + data.stage.length + '</b> stage requests</p>';
  };

  const load = async () => {
    try {
      const r = await fetch('/api/admin/data', { headers: { Accept: 'application/json' }, cache: 'no-store', credentials: 'same-origin' });
      if (r.status === 401) { say('Sign in first. Open thenobodyclub.com/admin/ and use the code sent to the club email.'); return; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      data = await r.json();
      $('[data-who]').textContent = data.who ? 'Signed in as ' + data.who : '';
      say('');
      $('[data-tabs]').hidden = false; $('[data-bar]').hidden = false;
      stats(); render();
    } catch (e) { say('Could not load the club data. Reload the page in a minute.'); }
  };

  $('[data-tabs]').addEventListener('click', e => {
    const b = e.target.closest('[data-tab]'); if (!b) return;
    tab = b.getAttribute('data-tab');
    $$('[data-tab]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    render();
  });
  q.addEventListener('input', () => data && render());
  table.addEventListener('click', async e => {
    const b = e.target.closest('[data-set]'); if (!b) return;
    const id = +b.getAttribute('data-id'), status = b.getAttribute('data-set');
    b.disabled = true;
    const r = await fetch('/api/admin/listing', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) }).catch(() => null);
    if (r && r.ok) { const l = data.listings.find(x => x.id === id); if (l) l.status = status; stats(); render(); }
    else { b.disabled = false; say('That didn’t save. Try again.'); }
  });
  load();
})();
