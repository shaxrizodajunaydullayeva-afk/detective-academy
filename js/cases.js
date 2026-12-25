/* Sirli ishlar */
(function () {
  const { $, $$, esc, icon, toast, shuffle, bar } = DA.ui;
  const S = DA.store;
  const drafts = {};
  DA.views.cases = (el, id) => {
    const xp = S.user.progress.xp, list = S.list('cases'), c = list.find(x => x.id === id);
    if (!c) {
      el.innerHTML = `<h1>Sirli ishlar</h1><p class="serif">Barcha ishlar to‘qima. Dalilsiz hech kimni ayblamang.</p><div class="grid" style="margin-top:1.2rem">${list.map((c, i) => { const locked = xp < c.xp, solved = S.user.progress.results.some(r => r.id === c.id && r.score / r.total >= .6); return `<button class="file" data-c="${esc(c.id)}">${locked ? '🔒 ' : solved ? '✓ ' : ''}Ish №${i + 1}: ${esc(c.title)}<br><span class="muted" style="color:#5d4a3a">${DA.LEVELS[c.level]}${locked ? ` · ${c.xp} ball kerak` : solved ? ' · yechilgan' : ''}</span></button>`; }).join('')}</div>`;
      $$('[data-c]', el).forEach(b => b.onclick = () => { const c = list.find(x => x.id === b.dataset.c); if (xp >= c.xp) location.hash = '#/app/cases/' + c.id; else DA.ui.modal(`<div class="unlock">${icon('lock')}<h2>Papka muhrlangan</h2><p>“${esc(c.title)}” ochilishi uchun <b>${c.xp} ball</b> kerak. Sizda: ${xp} ball.</p>${bar(xp / c.xp * 100)}<p style="margin-top:1rem"><a class="btn" href="#/app/observation">ball to‘plash</a></p></div>`); });
      return;
    }
    if (xp < c.xp) return location.hash = '#/app/cases';
    const d = c.details || {};
    const st = drafts[S.user.id + c.id] ||= { tab: 'overview', clues: new Set(), facts: {}, contra: '', concl: '', ev: new Set(), why: '', notes: '' };
    const tabs = [['overview', 'Ish mazmuni'], ['people', 'Personajlar'], ['statements', 'Ko‘rsatmalar'], ['timeline', 'Vaqt chizig‘i'], ['docs', 'Hujjatlar'], ['clues', 'Ashyolar'], ['work', 'Tahlil stoli'], ['final', 'Yakuniy xulosa']];
    el.innerHTML = `<p><a href="#/app/cases">← Barcha ishlar</a></p><h1>${esc(c.title)}</h1><div class="tabs" style="margin-top:1rem" role="tablist">${tabs.map(([k, t]) => `<button role="tab" data-t="${k}">${t}</button>`).join('')}</div><div data-pane></div>`;
    const pane = $('[data-pane]', el);
    const clueList = () => [...st.clues].map(i => d.clues[i]);
    const show = k => {
      st.tab = k;
      $$('[data-t]', el).forEach(b => { b.classList.toggle('active', b.dataset.t === k); b.setAttribute('aria-selected', b.dataset.t === k); });
      const P = {
        overview: () => `<div class="paper"><span class="tag">${DA.LEVELS[c.level]} · to‘qima ish</span><p data-type style="font:500 1.35rem/1.6 var(--serif);margin:1rem 0">${esc(c.overview)}</p><button class="btn burg" data-go="people">Tergovni boshlash →</button></div>`,
        people: () => `<div class="grid">${d.characters.map(([n, r, t]) => `<div class="card">${icon('user')}<h3>${esc(n)}</h3><p class="tag">${esc(r)}</p><p>${esc(t)}</p></div>`).join('')}</div>`,
        statements: () => `<div class="grid">${d.statements.map(([n, t]) => `<figure class="paper"><blockquote class="serif" style="color:#30231F">“${esc(t)}”</blockquote><figcaption>— ${esc(n)}</figcaption></figure>`).join('')}</div>`,
        timeline: () => `<ol class="timeline">${d.timeline.map(([t, x]) => `<li><b>${esc(t)}</b><br>${esc(x)}</li>`).join('')}</ol>`,
        docs: () => `<div class="grid">${d.documents.map(([n], i) => `<button class="file" data-doc="${i}">${esc(n)}</button>`).join('')}</div>`,
        clues: () => `<p>Muhim deb bilgan ashyolarni bosib to‘plamga qo‘shing (${st.clues.size}/${d.clues.length}).</p><div class="grid" style="margin-top:.8rem">${d.clues.map((x, i) => `<button class="card hover clue ${st.clues.has(i) ? 'found' : ''}" data-clue="${i}" aria-pressed="${st.clues.has(i)}">${icon('search')}<p>${esc(x)}</p><p class="tag">${st.clues.has(i) ? 'To‘plamda ✓' : 'Qo‘shish'}</p></button>`).join('')}</div>`,
        work: () => `<div class="grid two"><div class="card stack"><h3>1. Fakt yoki taxmin?</h3>${d.facts.map(([t], i) => `<p><label for="f${i}">${esc(t)}</label><select id="f${i}" data-fact="${i}"><option value="">Tanlang…</option>${['fakt', 'taxmin'].map(o => `<option value="${o}" ${st.facts[i] === o ? 'selected' : ''}>${o[0].toUpperCase() + o.slice(1)}</option>`).join('')}</select></p>`).join('')}</div>
          <div class="card stack"><h3>2. Qaysi ko‘rsatma dalillarga zid yoki asossiz?</h3>${d.statements.map(([n, t], i) => `<label class="row" style="flex-wrap:nowrap"><input type="radio" name="contra" value="${i}" ${st.contra === i ? 'checked' : ''}><span><b>${esc(n)}:</b> ${esc(t)}</span></label>`).join('')}<h3>Eslatmalar</h3><textarea data-notes rows="4" placeholder="Taqqoslashlaringizni yozing…">${esc(st.notes)}</textarea><p class="muted">To‘plamingiz: ${clueList().map(esc).join(' · ') || 'bo‘sh'}</p></div></div>`,
        final: () => `<form class="paper stack"><h3>Eng asosli xulosa qaysi?</h3>${d.conclusions.map((x, i) => `<label class="row" style="flex-wrap:nowrap"><input type="radio" name="concl" value="${i}" ${st.concl === i ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}<h3>Xulosani qo‘llaydigan ashyolar (${d.key.length} tagacha)</h3>${d.clues.map((x, i) => `<label class="row" style="flex-wrap:nowrap"><input type="checkbox" value="${i}" data-ev ${st.ev.has(i) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}<p><label for="why">Fikringizni asoslang (kamida 40 belgi)</label><textarea id="why" rows="5" style="background:#f3ead4;color:#2b201a">${esc(st.why)}</textarea></p><button class="btn burg">Xulosani topshirish</button></form>`
      };
      pane.innerHTML = `<div class="page-in">${P[k]()}</div>`;
      const typed = $('[data-type]', pane); if (typed) DA.fx.type(typed);
      $$('[data-go]', pane).forEach(b => b.onclick = () => show(b.dataset.go));
      $$('[data-doc]', pane).forEach(b => b.onclick = () => { const [n, t] = d.documents[b.dataset.doc]; DA.ui.modal(`<div class="book"><p class="eyebrow" style="color:#702F3D">Arxiv hujjati · to‘qima</p><h2>${esc(n)}</h2><p style="font:500 1.4rem/1.6 var(--serif);margin-top:1rem">${esc(t)}</p></div>`, 'paper'); });
      $$('[data-clue]', pane).forEach(b => b.onclick = () => { const i = +b.dataset.clue; st.clues.has(i) ? st.clues.delete(i) : st.clues.add(i); show('clues'); });
      $$('[data-fact]', pane).forEach(s => s.onchange = () => st.facts[s.dataset.fact] = s.value);
      $$('[name=contra]', pane).forEach(r => r.onchange = () => st.contra = +r.value);
      $('[data-notes]', pane)?.addEventListener('input', e => st.notes = e.target.value);
      $$('[name=concl]', pane).forEach(r => r.onchange = () => st.concl = +r.value);
      $$('[data-ev]', pane).forEach(x => x.onchange = () => { const i = +x.value; if (x.checked && st.ev.size >= d.key.length) { x.checked = false; return toast(`Ko‘pi bilan ${d.key.length} ta ashyo.`, true); } x.checked ? st.ev.add(i) : st.ev.delete(i); });
      $('#why', pane)?.addEventListener('input', e => st.why = e.target.value);
      const f = $('form', pane); if (f) f.onsubmit = submit;
    };
    const started = Date.now();
    async function submit(e) {
      e.preventDefault();
      if (Object.values(st.facts).filter(Boolean).length < d.facts.length || st.contra === '') { toast('Avval “Tahlil stoli”ni to‘liq to‘ldiring.', true); return show('work'); }
      if (st.concl === '' || !st.ev.size) return toast('Xulosa va kamida bitta ashyoni tanlang.', true);
      if (st.why.trim().length < 40) return toast('Asoslash kamida 40 belgi bo‘lsin.', true);
      const facts = d.facts.filter(([, a], i) => st.facts[i] === a).length;
      const contra = st.contra === +d.contradiction, concl = st.concl === +d.answer, ev = d.key.filter(i => st.ev.has(i)).length;
      const score = facts + (contra ? 2 : 0) + (concl ? 3 : 0) + ev, total = d.facts.length + 5 + d.key.length;
      const r = await DA.award({ module: 'analysis', kind: 'case', id: c.id, title: 'Ish: ' + c.title, score, total, sec: Math.round((Date.now() - started) / 1000) });
      delete drafts[S.user.id + c.id];
      DA.resultCard(pane, r, '<button class="btn" onclick="DA.route()">Qayta ko‘rish</button><a class="btn burg" href="#/app/cases">Keyingi ish</a>');
      pane.insertAdjacentHTML('beforeend', `<div class="paper" style="margin-top:1rem"><div class="stamp">${concl ? 'YECHILDI' : 'QAYTA KO‘RING'}</div><h3>${concl ? 'Xulosangiz dalillarga mos ✓' : 'Dalillar boshqa xulosani ko‘proq qo‘llaydi'}</h3><p>Fakt/taxmin: ${facts}/${d.facts.length} · Ziddiyat: ${contra ? 'topildi ✓' : 'topilmadi ✗'} · Dalillar: ${ev}/${d.key.length}</p><p style="margin:.7rem 0"><b>Namunaviy tahlil:</b> ${esc(d.solution)}</p><p><b>Sizning asoslashingiz:</b> ${esc(st.why)}</p><p class="muted">Yozma javob avtomatik baholanmaydi — uni namunaviy tahlil bilan o‘zingiz solishtiring.</p></div>`);
    }
    if (!d.statements) return pane.innerHTML = '<p class="muted">Bu ish tafsilotlari to‘ldirilmagan.</p>';
    $$('[data-t]', el).forEach(b => b.onclick = () => show(b.dataset.t));
    show(st.tab);
  };
})();
