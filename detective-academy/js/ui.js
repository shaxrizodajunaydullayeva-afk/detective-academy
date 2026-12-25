/* Umumiy UI yordamchilari, progress mantiqi va quiz mexanizmi. */
(function () {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const P = {
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z', search: 'M10 3a7 7 0 100 14 7 7 0 000-14zM15 15l6 6',
    finger: 'M12 11v4a6 6 0 01-1 4M8 9a4 4 0 018 0v3a12 12 0 01-.7 4M5 14V9a7 7 0 0114 0v4M8 13v2a5 5 0 01-1 3',
    logic: 'M9 3h6v6H9zM3 16h6v5H3zM15 16h6v5h-6zM12 9v3M6 16v-4h12v4', file: 'M6 2h9l5 5v15H6zM15 2v5h5M9 12h8M9 16h8',
    brain: 'M12 5a3 3 0 00-6 1 3 3 0 00-2 5 3 3 0 002 5 3 3 0 006 2zM12 5a3 3 0 016 1 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-6 2',
    book: 'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', test: 'M8 4h8v3H8zM6 5H4v17h16V5h-2M8 13l3 3 5-6',
    chat: 'M3 4h18v13H9l-6 4zM8 9h8M8 13h5', trophy: 'M7 4h10v5a5 5 0 01-10 0zM7 6H3c0 3 2 5 4 5M17 6h4c0 3-2 5-4 5M12 14v4M8 21h8',
    chart: 'M4 20V4M4 20h17M8 16v-5M13 16V7M18 16v-8', user: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-5 4-7 8-7s7 2 8 7',
    gear: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
    home: 'M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6', scale: 'M12 3v18M7 21h10M4 7h16M4 7l-2 7h6zM20 7l-2 7h6', lock: 'M6 11h12v10H6zM9 11V7a3 3 0 016 0v4',
    foot: 'M9 3c3 0 3 8 1 10H7C5 9 6 3 9 3zM7 16h4v2a2 2 0 01-4 0zM16 8c3 0 3 6 1 9h-3c-2-3-1-9 2-9z', bell: 'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4', out: 'M14 4H5v16h9M10 12h11M18 8l4 4-4 4', menu: 'M4 6h16M4 12h16M4 18h16'
  };
  const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.search}"/></svg>`;

  let timers = [];
  const ui = DA.ui = {
    $, $$, esc, shuffle, icon,
    every(fn, ms) { const t = setInterval(fn, ms); timers.push(t); return t; },
    later(fn, ms) { const t = setTimeout(fn, ms); timers.push(t); return t; },
    cleanup() { timers.forEach(t => { clearInterval(t); clearTimeout(t); }); timers = []; ui.closeModal(); },
    toast(msg, bad) { const d = document.createElement('div'); d.className = 'toast' + (bad ? ' bad' : ''); d.textContent = msg; $('#toasts').append(d); setTimeout(() => d.remove(), 4200); },
    modal(html, cls = 'card') {
      const h = $('#modal-host'), back = document.activeElement;
      h.innerHTML = `<div class="overlay"><div class="modal ${cls}" role="dialog" aria-modal="true" tabindex="-1" style="position:relative"><button class="close" aria-label="Yopish">×</button>${html}</div></div>`;
      const o = $('.overlay', h);
      ui.closeModal = () => { h.innerHTML = ''; back?.focus?.(); };
      o.addEventListener('click', e => { if (e.target === o || e.target.closest('.close,[data-close]')) ui.closeModal(); });
      $('.modal', h).focus();
      return $('.modal', h);
    },
    closeModal() { },
    confirm(text, yes) { const m = ui.modal(`<h3>Tasdiqlash</h3><p style="margin:1rem 0">${esc(text)}</p><div class="row"><button class="btn burg" data-yes>Ha, davom etish</button><button class="btn ghost" data-close>Bekor qilish</button></div>`); $('[data-yes]', m).onclick = () => { ui.closeModal(); yes(); }; },
    confetti() { if (document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches) return; for (let i = 0; i < 60; i++) { const c = document.createElement('i'); c.className = 'confetti'; c.style.cssText = `left:${Math.random() * 100}vw;background:${['#B69A64', '#702F3D', '#D9C9A8'][i % 3]};animation-delay:${Math.random()}s`; document.body.append(c); setTimeout(() => c.remove(), 3600); } },
    bar: v => `<div class="bar" role="progressbar" aria-valuenow="${Math.round(v)}" aria-valuemin="0" aria-valuemax="100"><i style="--w:${Math.min(100, v)}%"></i></div>`
  };

  /* ---------- progress ---------- */
  const RANKS = [[0, 'Yangi talaba'], [100, 'Kuzatuvchi'], [250, 'Izlovchi'], [450, 'Tahlilchi'], [700, 'Detektiv'], [1000, 'Bosh detektiv']];
  DA.level = xp => { let i = RANKS.findLastIndex(r => xp >= r[0]); const next = RANKS[i + 1]; return { n: i + 1, name: RANKS[i][1], next: next?.[0], pct: next ? (xp - RANKS[i][0]) / (next[0] - RANKS[i][0]) * 100 : 100 }; };
  DA.skills = p => Object.fromEntries(Object.keys(DA.MODULES).map(m => {
    const rs = p.results.filter(r => r.module === m).slice(-6).map(r => r.score / r.total * 100);
    const base = p.assessment?.[m]; if (base != null) rs.push(base);
    return [m, rs.length ? Math.round(rs.reduce((a, b) => a + b, 0) / rs.length) : 0];
  }));
  DA.metric = (p, m) => {
    const good = mod => new Set(p.results.filter(r => r.module === mod && r.score / r.total >= .8).map(r => r.id)).size;
    return ({
      results: p.results.length, observation: good('observation'), logic: p.results.filter(r => r.module === 'logic' && r.score / r.total >= .8).length,
      perfect: p.results.filter(r => r.score === r.total).length, memoryAny: p.results.filter(r => r.module === 'memory').length,
      cases: new Set(p.results.filter(r => r.kind === 'case' && r.score / r.total >= .6).map(r => r.id)).size, xp: p.xp, lessons: p.lessons.length
    })[m] || 0;
  };
  DA.checkAchievements = () => {
    const p = DA.store.user.progress;
    const got = DA.store.list('achievements').filter(a => !p.achievements.includes(a.id) && DA.metric(p, a.metric) >= a.goal);
    got.forEach(a => p.achievements.push(a.id));
    if (got.length) { ui.confetti(); ui.modal(`<div class="unlock"><p class="eyebrow">Yangi yutuq ochildi!</p>${got.map(a => `<div class="seal">${icon(a.icon)}</div><h2>${esc(a.title)}</h2><p>${esc(a.description)}</p>`).join('')}<p style="margin-top:1rem"><button class="btn" data-close>Ajoyib!</button></p></div>`); }
  };
  /* ball faqat shu mashqdagi eng yaxshi natija oshganda beriladi (takrorlab yig‘ib bo‘lmaydi). */
  DA.award = async ({ module, id, title, score, total, sec, kind }) => {
    const u = DA.store.user, p = u.progress;
    const best = Math.max(0, ...p.results.filter(r => r.id === id).map(r => r.score / r.total));
    const xp = Math.round(Math.max(0, score / total - best) * Math.min(total, 10) * 10);
    const r = { module, id, title, score, total, sec, kind, xp, date: new Date().toISOString() };
    p.results.push(r); p.results = p.results.slice(-150);
    p.xp += xp; const d = DA.store.day(); p.days[d] = (p.days[d] || 0) + xp;
    ui.toast(xp ? `+${xp} ball qo‘shildi` : 'Natija saqlandi. ball faqat rekord yangilanganda beriladi.');
    DA.checkAchievements();
    await DA.store.save(); await DA.store.addResult(r); DA.store.log(title);
    return r;
  };
  DA.resultCard = (el, { score, total, sec, xp }, extra = '') => {
    const pct = Math.round(score / total * 100);
    el.innerHTML = `<div class="card stack page-in"><p class="eyebrow">Natija</p><div class="row between"><div><div class="big">${score} / ${total}</div>To‘g‘ri javob</div><div><div class="big">${pct}%</div>Aniqlik</div><div><div class="big">${sec}s</div>Sarflangan vaqt</div><div><div class="big">+${xp}</div>Mukofot balli</div></div>${ui.bar(pct)}<p class="serif">${pct >= 80 ? 'A’lo! Tafsilotlar sizdan yashirinolmadi.' : pct >= 50 ? 'Yaxshi natija. Izohlarni o‘qib, yana urinib ko‘ring.' : 'Har bir xato — yangi dalil. Qayta mashq qiling.'}</p><div class="row">${extra}</div></div>`;
    if (pct >= 80) ui.confetti();
  };

  /* ---------- quiz ---------- */
  DA.quiz = (el, { questions, seconds, onDone }) => {
    let i = 0, score = 0, over = false; const start = Date.now(), log = [];
    const end = () => { if (over) return; over = true; clearInterval(t); onDone({ score, total: questions.length, sec: Math.round((Date.now() - start) / 1000), log }); };
    const t = seconds ? ui.every(() => { const left = seconds - Math.floor((Date.now() - start) / 1000); const c = $('[data-clock]', el); if (!el.isConnected) return clearInterval(t); if (c) c.textContent = Math.max(0, left) + ' s'; if (left <= 0) { ui.toast('Vaqt tugadi!', true); end(); } }, 250) : null;
    const show = () => {
      if (over) return;
      const q = questions[i];
      el.innerHTML = `<div class="card page-in"><div class="row between"><span class="tag">${esc(q.category || 'Savol')}${q.level ? ' · ' + DA.LEVELS[q.level] : ''}</span><span>${i + 1} / ${questions.length} ${seconds ? '· <b data-clock></b>' : ''}</span></div><div style="margin:.8rem 0">${ui.bar(i / questions.length * 100)}</div><div data-body></div></div>`;
      const body = $('[data-body]', el);
      const ask = () => {
        const opts = String(q.options || q.answer).split('\n').map(s => s.trim()).filter(Boolean);
        const input = opts.length < 2;
        body.innerHTML = `${q.visual || ''}<h3 style="margin:.6rem 0">${esc(q.q)}</h3>${input ? `<form class="row"><input name="a" aria-label="Javobingiz" placeholder="Javobingizni yozing" autocomplete="off" required style="max-width:260px"><button class="btn">Tekshirish</button></form>` : shuffle(opts).map(o => `<button class="opt" data-v="${esc(o)}">${esc(o)}</button>`).join('')}<div data-fb></div>`;
        const answer = v => {
          const ok = v.trim().toLowerCase() === String(q.answer).trim().toLowerCase();
          if (ok) score++; log.push({ q, ok, given: v });
          $$('.opt', body).forEach(b => { b.disabled = true; if (b.dataset.v === q.answer) b.classList.add('ok'); else if (b.dataset.v === v) b.classList.add('no'); });
          $$('form input,form button', body).forEach(x => x.disabled = true);
          $('[data-fb]', body).innerHTML = `<div class="explain"><b>${ok ? '✓ To‘g‘ri!' : '✗ Noto‘g‘ri. To‘g‘ri javob: ' + esc(q.answer)}</b><p>${esc(q.explanation)}</p></div><p style="margin-top:1rem"><button class="btn" data-next>${i + 1 < questions.length ? 'Keyingi savol' : 'Natijani ko‘rish'}</button></p>`;
          $('[data-next]', body).onclick = () => ++i < questions.length ? show() : end();
        };
        $$('.opt', body).forEach(b => b.onclick = () => answer(b.dataset.v));
        const f = $('form', body); if (f) f.onsubmit = e => { e.preventDefault(); answer(f.a.value); };
      };
      if (q.flash) { body.innerHTML = `<p class="muted">Eslab qoling…</p><div class="flash">${q.flash}</div>`; ui.later(() => { if (body.isConnected) ask(); }, q.flashSec * 1000); } else ask();
    };
    show();
  };
})();
