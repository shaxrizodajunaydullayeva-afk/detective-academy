/* Talaba kabineti: bosh sahifa, darslar, testlar, yutuqlar, natijalar, profil, sozlamalar */
(function () {
  const { $, $$, esc, icon, toast, bar } = DA.ui;
  const S = DA.store, M = DA.MODULES;
  DA.views = {};
  const avatar = (u, lg) => u.avatar ? `<img class="avatar ${lg || ''}" src="${esc(u.avatar)}" alt="Avatar">` : `<span class="avatar ${lg || ''}">${esc(u.name[0] || '?')}</span>`;
  const when = d => new Date(d).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const link = { observation: 'observation', logic: 'logic', critical: 'critical', memory: 'memory', analysis: 'cases' };

  const weekly = p => {
    const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return [['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'][d.getDay()], p.days[S.day(d)] || 0]; });
    const max = Math.max(50, ...days.map(d => d[1]));
    return `<svg class="chart" viewBox="0 0 350 180" role="img" aria-label="Haftalik faollik">${days.map(([n, v], i) => { const h = Math.max(2, v / max * 130); return `<rect class="col" style="animation-delay:${i * .08}s" x="${i * 50 + 12}" y="${150 - h}" width="26" height="${h}"><title>${n}: ${v} ball</title></rect><text x="${i * 50 + 25}" y="170" text-anchor="middle">${n}</text><text x="${i * 50 + 25}" y="${144 - h}" text-anchor="middle">${v || ''}</text>`; }).join('')}</svg>`;
  };
  const radar = p => {
    const sk = Object.entries(DA.skills(p)), pt = (i, r) => { const a = i / sk.length * Math.PI * 2 - Math.PI / 2; return [170 + Math.cos(a) * r, 110 + Math.sin(a) * r]; };
    const poly = r => sk.map((_, i) => pt(i, r).join(',')).join(' ');
    return `<svg class="chart" viewBox="0 0 340 230" role="img" aria-label="Ko‘nikmalar diagrammasi">${[25, 50, 75].map(r => `<polygon points="${poly(r)}" fill="none" stroke="#B69A64" opacity=".3"/>`).join('')}<polygon class="area" points="${sk.map(([, v], i) => pt(i, v * .75).join(',')).join(' ')}"/>${sk.map(([m, v], i) => { const [x, y] = pt(i, 93); return `<text x="${x}" y="${y}" text-anchor="middle">${M[m].split(' ')[0]} ${v}%</text>`; }).join('')}</svg>`;
  };
  const recent = (p, n) => p.results.length ? `<div class="table-wrap"><table><tr><th>Mashg‘ulot</th><th>Natija</th><th>Vaqt</th><th>Sana</th></tr>${p.results.slice(-n).reverse().map(r => `<tr><td>${esc(r.title)}</td><td>${r.score}/${r.total}</td><td>${r.sec}s</td><td>${when(r.date)}</td></tr>`).join('')}</table></div>` : '<p class="muted">Hali mashg‘ulot yo‘q. <a href="#/app/observation">Birinchi mashqni boshlang</a>.</p>';
  const streak = p => { let n = 0; const d = new Date(); if (!p.days[S.day(d)]) d.setDate(d.getDate() - 1); while (p.days[S.day(d)]) { n++; d.setDate(d.getDate() - 1); } return n; };
  const badges = p => S.list('achievements').map(a => { const has = p.achievements.includes(a.id); return `<button class="card hover ach ${has ? '' : 'locked'}" data-ach="${esc(a.id)}">${icon(has ? a.icon : 'lock')}<h3>${esc(a.title)}</h3><p class="muted">${has ? 'Ochilgan' : `${Math.min(a.goal, DA.metric(p, a.metric))} / ${a.goal}`}</p></button>`; }).join('');
  const bindBadges = (el, p) => $$('[data-ach]', el).forEach(b => b.onclick = () => { const a = S.list('achievements').find(x => x.id === b.dataset.ach), v = DA.metric(p, a.metric); DA.ui.modal(`<div class="unlock">${icon(a.icon)}<h2>${esc(a.title)}</h2><p>${esc(a.description)}</p>${bar(v / a.goal * 100)}<p>${p.achievements.includes(a.id) ? 'Yutuq ochilgan ✓' : `Ochilishi uchun: ${Math.min(v, a.goal)} / ${a.goal}`}</p></div>`); });

  DA.views.home = el => {
    const u = S.user, p = u.progress, lv = DA.level(p.xp), today = p.days[S.day()] || 0;
    const weak = Object.entries(DA.skills(p)).sort((a, b) => a[1] - b[1]).slice(0, 3);
    const lessons = S.list('lessons').length;
    el.innerHTML = `<div class="stack">
      <div class="paper row between"><div class="row">${avatar(u)}<div><h2>Xush kelibsiz, ${esc(u.name.split(' ')[0])}!</h2><p class="muted">${lv.n}-daraja · ${lv.name} · ${streak(p)} kunlik ketma-ketlik</p></div></div><a class="btn burg magnet" href="#/app/cases">Ishlarga o‘tish</a></div>
      ${S.list('announcements').slice(-2).reverse().map(a => `<div class="card row">${icon('bell')}<div><h3>${esc(a.title)}</h3><p>${esc(a.body)}</p></div></div>`).join('')}
      <div class="grid"><div class="card"><div class="big" data-count="${p.xp}">0</div>Trening ballari<div style="margin-top:.5rem">${bar(lv.pct)}</div><p class="muted">${lv.next ? `Keyingi daraja: ${lv.next} ball` : 'Eng yuqori daraja'}</p></div>
        <div class="card"><div class="big" data-count="${p.lessons.length}">0</div>Tugallangan darslar<div style="margin-top:.5rem">${bar(p.lessons.length / lessons * 100)}</div><p class="muted">Jami: ${lessons}</p></div>
        <div class="card"><div class="big">${today} / ${p.dailyGoal}</div>Kunlik maqsad (ball)<div style="margin-top:.5rem">${bar(today / p.dailyGoal * 100)}</div><p class="muted">${today >= p.dailyGoal ? 'Bugungi maqsad bajarildi ✓' : `Yana ${p.dailyGoal - today} ball kerak`}</p></div></div>
      <div class="grid two"><div class="card"><h3>Haftalik faollik</h3>${weekly(p)}</div><div class="card"><h3>Ko‘nikmalar rivoji</h3>${radar(p)}</div></div>
      <h2>Tavsiya etilgan mashqlar</h2><div class="grid">${weak.map(([m, v]) => `<a class="card hover" href="#/app/${link[m]}">${icon({ observation: 'eye', logic: 'logic', critical: 'scale', memory: 'brain', analysis: 'file' }[m])}<h3>${M[m]}</h3><p class="muted">Hozirgi ko‘rsatkich: ${v}%</p></a>`).join('')}</div>
      <div class="card"><h3>So‘nggi faoliyat</h3>${recent(p, 5)}</div>
      <h2>Yutuq nishonlari</h2><div class="grid">${badges(p)}</div>
      <h2>Akademiya xaritasi</h2>${DA.map()}</div>`;
    bindBadges(el, p); DA.bindMap(el);
  };

  DA.views.lessons = (el, courseId, lessonId) => {
    const p = S.user.progress, courses = S.list('courses');
    const c = courses.find(x => x.id === courseId);
    if (!c) {
      el.innerHTML = `<h1>Akademiya darslari</h1><p class="serif">Kitobni tanlang.</p><div class="grid" style="margin-top:1.2rem">${courses.map(c => { const ls = S.list('lessons').filter(l => l.courseId === c.id), done = ls.filter(l => p.lessons.includes(l.id)).length; return `<a class="card hover" href="#/app/lessons/${esc(c.id)}">${icon('book')}<h3>${esc(c.title)}</h3><p>${esc(c.description)}</p><p class="muted">${done} / ${ls.length} dars</p>${bar(ls.length ? done / ls.length * 100 : 0)}</a>`; }).join('')}</div>`;
      return;
    }
    const ls = S.list('lessons').filter(l => l.courseId === c.id), idx = Math.max(0, ls.findIndex(l => l.id === lessonId)), l = ls[idx];
    el.innerHTML = `<p><a href="#/app/lessons">← Barcha kurslar</a></p><h1>${esc(c.title)}</h1><div class="tabs" style="margin-top:1rem">${ls.map((x, i) => `<button class="${i === idx ? 'active' : ''}" data-l="${esc(x.id)}">${p.lessons.includes(x.id) ? '✓ ' : ''}${i + 1}-dars</button>`).join('')}</div>${l ? `<article class="paper book"><h2>${esc(l.title)}</h2><p style="white-space:pre-wrap;margin:1rem 0;font:500 1.3rem/1.6 var(--serif)">${esc(l.body)}</p><div class="row between"><button class="btn burg" data-done ${p.lessons.includes(l.id) ? 'disabled' : ''}>${p.lessons.includes(l.id) ? 'Yakunlangan ✓' : 'Darsni yakunlash (+15 ball)'}</button>${ls[idx + 1] ? `<a class="btn" href="#/app/lessons/${esc(c.id)}/${esc(ls[idx + 1].id)}">Keyingi sahifa →</a>` : `<a class="btn" href="#/app/tests">Bilimni sinash →</a>`}</div></article>` : '<p class="muted">Bu kursda hali dars yo‘q.</p>'}`;
    $$('[data-l]', el).forEach(b => b.onclick = () => location.hash = `#/app/lessons/${c.id}/${b.dataset.l}`);
    const done = $('[data-done]', el);
    if (done) done.onclick = async () => {
      done.disabled = true; done.textContent = 'Yakunlangan ✓'; p.lessons.push(l.id); p.xp += 15; const d = S.day(); p.days[d] = (p.days[d] || 0) + 15;
      toast('Dars yakunlandi: +15 ball'); DA.checkAchievements(); await S.save(); S.log('Dars: ' + l.title);
    };
  };

  DA.views.tests = (el, id) => {
    const p = S.user.progress, quizzes = S.list('quizzes'), quiz = quizzes.find(q => q.id === id);
    if (quiz) {
      const qs = DA.ui.shuffle(S.list('questions').filter(q => q.bank === 'test' && q.module === quiz.module && +q.level === +quiz.level));
      el.innerHTML = `<p><a href="#/app/tests">← Testlar</a></p><h1>${esc(quiz.title)}</h1><div data-q style="margin-top:1rem"></div>`;
      const box = $('[data-q]', el);
      if (!qs.length) return box.innerHTML = '<p class="muted">Bu testga hali savol qo‘shilmagan.</p>';
      box.innerHTML = `<div class="card stack"><p>${qs.length} ta savol · ${quiz.seconds} soniya</p><button class="btn" data-go>Testni boshlash</button></div>`;
      $('[data-go]', box).onclick = () => DA.quiz(box, { questions: qs, seconds: +quiz.seconds, onDone: async r => DA.resultCard(box, await DA.award({ ...r, module: quiz.module, id: quiz.id, title: 'Test: ' + quiz.title }), '<a class="btn" href="#/app/tests">Boshqa test</a>') });
      return;
    }
    const attempts = p.results.filter(r => r.title.startsWith('Test: '));
    const avg = attempts.length ? Math.round(attempts.reduce((a, r) => a + r.score / r.total, 0) / attempts.length * 100) : 0;
    el.innerHTML = `<h1>Bilim testlari</h1><p class="serif">Har bir modul uchun uch daraja.</p><div class="tabs" style="margin-top:1rem"><button class="active" data-lv="0">Barchasi</button>${[1, 2, 3].map(l => `<button data-lv="${l}">${DA.LEVELS[l]}</button>`).join('')}</div><div class="grid" data-grid></div>
      <div class="grid" style="margin:1.2rem 0"><div class="card"><div class="big">${attempts.length}</div>Urinishlar</div><div class="card"><div class="big">${avg}%</div>O‘rtacha aniqlik</div></div><div class="card"><h3>Urinishlar tarixi</h3>${recent({ results: attempts }, 15)}</div>`;
    const draw = lv => $('[data-grid]', el).innerHTML = quizzes.filter(q => !lv || +q.level === lv).map(q => { const best = Math.max(-1, ...attempts.filter(r => r.id === q.id).map(r => Math.round(r.score / r.total * 100))); return `<a class="card hover" href="#/app/tests/${esc(q.id)}">${icon('test')}<h3>${esc(q.title)}</h3><p class="muted">${q.seconds} soniya · ${best < 0 ? 'urinilmagan' : 'eng yaxshi: ' + best + '%'}</p></a>`; }).join('');
    draw(0);
    $$('[data-lv]', el).forEach(b => b.onclick = () => { $$('[data-lv]', el).forEach(x => x.classList.toggle('active', x === b)); draw(+b.dataset.lv); });
  };

  DA.views.achievements = async el => {
    const p = S.user.progress;
    el.innerHTML = `<h1>Yutuqlar</h1><p class="serif">${p.achievements.length} / ${S.list('achievements').length} ochilgan · ${streak(p)} kunlik ketma-ketlik</p><div class="grid" style="margin:1.2rem 0">${badges(p)}</div><div class="card"><h3>Reyting jadvali</h3>${S.live ? '' : '<p class="muted">“(namuna)” belgili qatorlar — namoyish ma’lumoti.</p>'}<div data-lb>Yuklanmoqda…</div></div>`;
    bindBadges(el, p);
    const rows = await S.leaderboard();
    $('[data-lb]', el).innerHTML = `<div class="table-wrap"><table><tr><th>O‘rin</th><th>Talaba</th><th>Ball</th></tr>${rows.map((r, i) => `<tr style="${r.id === S.user.id ? 'background:rgba(112,47,61,.5)' : ''}"><td>${i + 1}</td><td>${esc(r.name)}</td><td>${r.xp}</td></tr>`).join('')}</table></div>`;
  };

  DA.views.results = el => {
    const p = S.user.progress, n = p.results.length;
    el.innerHTML = `<h1>Mening natijalarim</h1><div class="grid" style="margin:1.2rem 0"><div class="card"><div class="big">${n}</div>Mashg‘ulot</div><div class="card"><div class="big">${n ? Math.round(p.results.reduce((a, r) => a + r.score / r.total, 0) / n * 100) : 0}%</div>O‘rtacha aniqlik</div><div class="card"><div class="big">${Math.round(p.results.reduce((a, r) => a + r.sec, 0) / 60)}</div>Daqiqa mashq</div></div><div class="grid two"><div class="card"><h3>Ko‘nikmalar</h3>${radar(p)}</div><div class="card"><h3>Haftalik faollik</h3>${weekly(p)}</div></div><div class="card" style="margin-top:1.1rem"><h3>Mashg‘ulotlar tarixi</h3>${recent(p, 40)}</div>`;
  };

  DA.views.profile = el => {
    const u = S.user, p = u.progress, lv = DA.level(p.xp);
    el.innerHTML = `<h1>Profilim</h1><div class="grid two" style="margin-top:1.2rem"><div class="card stack"><div class="row">${avatar(u, 'lg')}<div><h2>${esc(u.name)}</h2><p>${esc(u.email)}</p><p class="muted">Ro‘yxatdan o‘tgan: ${when(u.created).slice(0, 10)}<br>${lv.n}-daraja · ${lv.name} · ${p.xp} ball</p></div></div><p>${esc(u.bio) || '<span class="muted">Tarjimai hol hali yozilmagan.</span>'}</p></div>
      <form class="card stack"><h3>Ma’lumotlarni tahrirlash</h3><p><label class="btn ghost sm" for="pa">Profil rasmini tanlash</label><input id="pa" class="sr" type="file" accept="image/png,image/jpeg,image/webp"></p><p><label for="pn">To‘liq ism</label><input id="pn" name="name" value="${esc(u.name)}" required maxlength="60"></p><p><label for="pb">Tarjimai hol</label><textarea id="pb" name="bio" rows="3" maxlength="400">${esc(u.bio)}</textarea></p><button class="btn">Saqlash</button></form></div>
      <div class="grid two" style="margin-top:1.1rem"><div class="card"><h3>Ko‘nikma ballari</h3>${Object.entries(DA.skills(p)).map(([m, v]) => `<div class="row between"><span>${M[m]}</span><b>${v}%</b></div>${bar(v)}`).join('')}</div><div class="card"><h3>Shaxsiy taraqqiyot</h3>${weekly(p)}</div></div>
      <div class="card" style="margin-top:1.1rem"><h3>Tugallangan modullar (darslar)</h3><p>${p.lessons.map(id => S.list('lessons').find(l => l.id === id)).filter(Boolean).map(l => `<span class="tag">${esc(l.title)}</span>`).join(' ') || '<span class="muted">Hali yo‘q.</span>'}</p><h3 style="margin-top:1rem">Yutuqlar</h3><p>${S.list('achievements').filter(a => p.achievements.includes(a.id)).map(a => `<span class="tag">${esc(a.title)}</span>`).join(' ') || '<span class="muted">Hali yo‘q.</span>'}</p><h3 style="margin-top:1rem">Trening tarixi</h3>${recent(p, 8)}</div>`;
    $('#pa', el).onchange = e => {
      const file = e.target.files[0]; if (!file) return;
      if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 5e6) return toast('5 MB gacha PNG, JPG yoki WEBP tanlang.', true);
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = async () => { const c = document.createElement('canvas'); c.width = c.height = 160; const s = Math.min(img.width, img.height); c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 160, 160); URL.revokeObjectURL(url); u.avatar = c.toDataURL('image/jpeg', .82); await S.save(); toast('Avatar yangilandi.'); DA.views.profile(el); };
      img.onerror = () => toast('Rasmni o‘qib bo‘lmadi.', true);
      img.src = url;
    };
    $('form', el).onsubmit = async e => { e.preventDefault(); const f = e.target; if (!f.elements.name.value.trim()) return toast('Ism bo‘sh bo‘lmasin.', true); u.name = f.elements.name.value.trim(); u.bio = f.elements.bio.value.trim(); await S.save(); toast('Profil saqlandi.'); DA.views.profile(el); };
  };

  DA.views.settings = el => {
    const p = S.user.progress;
    el.innerHTML = `<h1>Sozlamalar</h1><div class="stack" style="margin-top:1.2rem;max-width:620px"><div class="card stack"><p><label for="goal">Kunlik maqsad (ball)</label><select id="goal">${[30, 50, 100, 150].map(v => `<option ${v === p.dailyGoal ? 'selected' : ''}>${v}</option>`).join('')}</select></p><label class="row"><input type="checkbox" id="calm" ${p.calm ? 'checked' : ''}> Tinch rejim (animatsiya va zarrachalarni kamaytirish)</label></div>
      <form class="card stack"><h3>Fikr-mulohaza</h3><label for="fb">Akademiya haqida fikringiz</label><textarea id="fb" rows="3" maxlength="500" required></textarea><button class="btn">Yuborish</button></form>
      <div class="card"><p>${S.live ? 'Ma’lumotlar Supabase’da saqlanadi.' : 'Namoyish rejimi: ma’lumotlar faqat shu brauzer xotirasida.'}</p></div></div>`;
    $('#goal', el).onchange = async e => { p.dailyGoal = +e.target.value; await S.save(); toast('Saqlandi.'); };
    $('#calm', el).onchange = async e => { p.calm = e.target.checked; document.body.classList.toggle('calm', p.calm); await S.save(); };
    $('form', el).onsubmit = async e => { e.preventDefault(); const t = $('#fb', el).value.trim(); if (!t) return; try { await S.sendFeedback(t); toast('Rahmat! Fikringiz yuborildi.'); e.target.reset(); } catch (x) { toast(x.message, true); } };
  };
})();
