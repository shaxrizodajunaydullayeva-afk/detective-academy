/* Admin panel. DIQQAT: UI tekshiruvi faqat qulaylik; haqiqiy himoya — Supabase RLS. */
(function () {
  const { $, $$, esc, toast } = DA.ui;
  const S = DA.store;
  const F = (k, label, type = 'text', options) => ({ k, label, type, options });
  const mods = () => Object.entries(DA.MODULES), lvls = () => Object.entries(DA.LEVELS);
  const banks = { logic: 'Mantiq laboratoriyasi', critical: 'Tanqidiy fikrlash', test: 'Testlar' };
  const qFields = bank => [F('bank', 'Bo‘lim', 'select', () => bank ? [[bank, banks[bank]]] : Object.entries(banks)), F('category', 'Kategoriya'), F('module', 'Modul', 'select', mods), F('level', 'Daraja', 'select', lvls), F('q', 'Savol', 'textarea'), F('options', 'Variantlar (har biri yangi qatorda; yozma javob uchun bitta)', 'textarea'), F('answer', 'To‘g‘ri javob'), F('explanation', 'Izoh', 'textarea')];
  const SECTIONS = {
    courses: ['Kurslar', 'courses', [F('title', 'Nomi'), F('module', 'Modul', 'select', mods), F('description', 'Tavsif', 'textarea')]],
    lessons: ['Darslar', 'lessons', [F('title', 'Nomi'), F('courseId', 'Kurs', 'select', () => S.list('courses').map(c => [c.id, c.title])), F('body', 'Matn', 'textarea')]],
    observation: ['Kuzatuv mashqlari', 'observation', [F('title', 'Nomi'), F('type', 'Turi', 'select', () => [['room', 'Xona xotirasi'], ['diff', 'Farqlar'], ['objects', 'Buyumlar'], ['picture', 'Rasm savollari']]), F('level', 'Daraja', 'select', lvls), F('seconds', 'Soniya', 'number'), F('description', 'Tavsif', 'textarea')]],
    logic: ['Mantiq mashqlari', 'questions', qFields('logic'), x => x.bank === 'logic'],
    cases: ['Ish ssenariylari', 'cases', [F('title', 'Nomi'), F('level', 'Daraja', 'select', lvls), F('xp', 'Ochilish uchun ball', 'number'), F('overview', 'Ish mazmuni', 'textarea'), F('details', 'Ish tafsilotlari', 'case')]],
    tests: ['Testlar', 'quizzes', [F('title', 'Nomi'), F('module', 'Modul', 'select', mods), F('level', 'Daraja', 'select', lvls), F('seconds', 'Soniya', 'number')]],
    questions: ['Savollar', 'questions', qFields()],
    achievements: ['Yutuqlar', 'achievements', [F('title', 'Nomi'), F('description', 'Tavsif', 'textarea'), F('metric', 'O‘lchov', 'select', () => [['results', 'Mashqlar soni'], ['observation', 'Kuzatuv'], ['logic', 'Mantiq'], ['perfect', '100% natija'], ['memoryAny', 'Xotira'], ['cases', 'Ishlar'], ['xp', 'Ball'], ['lessons', 'Darslar']]), F('goal', 'Maqsad', 'number'), F('icon', 'Belgi', 'select', () => ['foot', 'eye', 'logic', 'search', 'brain', 'file', 'trophy', 'book'].map(x => [x, x]))]],
    announcements: ['E’lonlar', 'announcements', [F('title', 'Sarlavha'), F('body', 'Matn', 'textarea'), F('date', 'Sana', 'date')]]
  };
  DA.adminMenu = [['overview', 'Umumiy ko‘rinish', 'home'], ['users', 'Foydalanuvchilar', 'user'], ['courses', 'Kurslar', 'book'], ['lessons', 'Darslar', 'file'], ['observation', 'Kuzatuv mashqlari', 'eye'], ['logic', 'Mantiq mashqlari', 'logic'], ['cases', 'Ish ssenariylari', 'search'], ['tests', 'Testlar', 'test'], ['questions', 'Savollar', 'scale'], ['mentor', 'AI ustoz sozlamalari', 'chat'], ['achievements', 'Yutuqlar', 'trophy'], ['announcements', 'E’lonlar', 'bell'], ['reports', 'Hisobotlar', 'chart'], ['settings', 'Sozlamalar', 'gear']];

  const emptyCase = { characters: [['Ism', 'Kasbi', 'Tavsif']], statements: [['Ism', 'Ko‘rsatma']], timeline: [['10:00', 'Voqea']], documents: [['Hujjat nomi', 'Matn']], clues: ['Ashyo'], facts: [['Gap', 'fakt']], contradiction: 0, conclusions: ['To‘g‘ri xulosa', 'Boshqa xulosa'], answer: 0, key: [0], solution: 'Namunaviy tahlil' };
  function validCase(d) {
    const rows = (a, n) => Array.isArray(a) && a.length && a.every(x => Array.isArray(x) && x.length === n);
    return d && rows(d.characters, 3) && rows(d.statements, 2) && rows(d.timeline, 2) && rows(d.documents, 2) && rows(d.facts, 2) && Array.isArray(d.clues) && d.clues.length && Array.isArray(d.conclusions) && d.conclusions[d.answer] !== undefined && d.statements[d.contradiction] && Array.isArray(d.key) && d.key.every(i => d.clues[i] !== undefined) && d.solution;
  }

  /* Ish tafsilotlari oddiy matn maydonlarida: har qatorda bitta yozuv, ustunlar | bilan ajratiladi. */
  const CASE = [['characters', 'Personajlar (Ism | Kasbi | Tavsif)', 3], ['statements', 'Ko‘rsatmalar (Ism | Gap)', 2], ['timeline', 'Vaqt chizig‘i (Vaqt | Voqea)', 2], ['documents', 'Hujjatlar (Nomi | Matn)', 2], ['clues', 'Ashyolar (har qatorda bittadan)', 1], ['facts', 'Fakt yoki taxmin (Gap | fakt yoki taxmin)', 2], ['contradiction', 'Dalillarga zid ko‘rsatma raqami', 0], ['conclusions', 'Xulosa variantlari (har qatorda bittadan)', 1], ['answer', 'To‘g‘ri xulosa raqami', 0], ['key', 'Muhim ashyolar raqamlari (masalan: 1, 3)', -1], ['solution', 'Namunaviy tahlil', -2]];
  const caseInputs = d => CASE.map(([k, label, n]) => { const v = d[k], text = n > 1 ? v.map(r => r.join(' | ')).join('\n') : n === 1 ? v.join('\n') : n === 0 ? v + 1 : n === -1 ? v.map(i => i + 1).join(', ') : v; return `<p><label for="c-${k}">${label}</label>${n === 0 ? `<input id="c-${k}" name="c-${k}" type="number" min="1" value="${esc(text)}">` : n === -1 ? `<input id="c-${k}" name="c-${k}" value="${esc(text)}">` : `<textarea id="c-${k}" name="c-${k}" rows="${n === -2 ? 3 : 4}">${esc(text)}</textarea>`}</p>`; }).join('');
  const caseRead = form => Object.fromEntries(CASE.map(([k, , n]) => { const t = form.elements['c-' + k].value.trim(), lines = t.split('\n').map(s => s.trim()).filter(Boolean); return [k, n > 1 ? lines.map(l => l.split('|').map(s => s.trim())) : n === 1 ? lines : n === 0 ? Number(t) - 1 : n === -1 ? t.split(',').map(x => Number(x) - 1) : t]; }));

  function crud(el, key) {
    const [title, coll, fields, filter] = SECTIONS[key];
    const sel = fields.find(f => f.type === 'select');
    const label = (f, v) => f.type === 'select' ? (f.options().find(o => String(o[0]) === String(v))?.[1] ?? v) : v;
    const cols = fields.filter(f => !['textarea', 'case'].includes(f.type)).slice(0, 4);
    if (!cols.some(c => c.k === 'title')) cols.unshift(fields.find(f => f.k === 'q'));
    el.innerHTML = `<div class="row between"><h1>${title}</h1><button class="btn" data-add>+ Qo‘shish</button></div><div class="row" style="margin:1rem 0;flex-wrap:nowrap"><input type="search" data-s placeholder="Qidirish…" aria-label="Qidirish">${sel ? `<select data-f aria-label="Filtr" style="max-width:220px"><option value="">${sel.label}: barchasi</option>${sel.options().map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>` : ''}</div><div class="card table-wrap"></div>`;
    const draw = () => {
      const q = $('[data-s]', el).value.toLowerCase(), fv = $('[data-f]', el)?.value;
      const rows = S.list(coll).filter(x => (!filter || filter(x)) && (!q || JSON.stringify(x).toLowerCase().includes(q)) && (!fv || String(x[sel.k]) === fv));
      $('.table-wrap', el).innerHTML = rows.length ? `<table><tr>${cols.map(c => `<th>${c.label}</th>`).join('')}<th>Amallar</th></tr>${rows.map(x => `<tr>${cols.map(c => `<td>${esc(String(label(c, x[c.k]) ?? '').slice(0, 90))}</td>`).join('')}<td class="row" style="flex-wrap:nowrap"><button class="btn sm" data-e="${esc(x.id)}">Tahrirlash</button><button class="btn sm burg" data-d="${esc(x.id)}">O‘chirish</button></td></tr>`).join('')}</table><p class="muted">${rows.length} ta yozuv</p>` : '<p class="muted">Hech narsa topilmadi.</p>';
      $$('[data-e]', el).forEach(b => b.onclick = () => edit(S.list(coll).find(x => x.id === b.dataset.e)));
      $$('[data-d]', el).forEach(b => b.onclick = () => DA.ui.confirm('Yozuv butunlay o‘chirilsinmi?', async () => { try { await S.remove(coll, b.dataset.d); toast('O‘chirildi.'); draw(); } catch (e) { toast(e.message, true); } }));
    };
    const edit = item => {
      const v = item || (key === 'cases' ? { details: emptyCase, xp: 0 } : key === 'announcements' ? { date: S.day() } : {});
      const m = DA.ui.modal(`<h2>${item ? 'Tahrirlash' : 'Yangi yozuv'}</h2><form class="stack" style="margin-top:1rem">${fields.map(f => { const val = v[f.k] ?? '', id = 'e-' + f.k; if (f.type === 'case') return caseInputs(val || emptyCase); const input = f.type === 'select' ? `<select id="${id}" name="${f.k}">${f.options().map(([o, t]) => `<option value="${esc(o)}" ${String(o) === String(val) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>` : f.type === 'textarea' ? `<textarea id="${id}" name="${f.k}" rows="3">${esc(val)}</textarea>` : `<input id="${id}" name="${f.k}" type="${f.type}" value="${esc(val)}" ${f.type === 'number' ? 'min="0"' : ''}>`; return `<p><label for="${id}">${f.label}</label>${input}</p>`; }).join('')}<p class="err" role="alert"></p><button class="btn">Saqlash</button></form>`);
      $('form', m).onsubmit = async e => {
        e.preventDefault(); const out = { ...v }, err = $('.err', m);
        for (const f of fields) {
          if (f.type === 'case') {
            const d = caseRead(e.target);
            if (!validCase(d) || d.facts.some(x => !['fakt', 'taxmin'].includes(x[1]))) return err.textContent = 'Ish tafsilotlarini tekshiring: ustunlar soni, raqamlar va “fakt / taxmin” so‘zlari to‘g‘ri bo‘lsin.';
            out[f.k] = d; continue;
          }
          let x = e.target.elements[f.k].value.trim();
          if (f.type === 'number' || f.k === 'level') x = Number(x);
          if (x === '' && f.k !== 'options') return err.textContent = `“${f.label}” bo‘sh bo‘lmasin.`;
          out[f.k] = x;
        }
        if (coll === 'questions') { const o = out.options.split('\n').map(s => s.trim()).filter(Boolean); if (o.length > 1 && !o.includes(out.answer)) return err.textContent = 'To‘g‘ri javob variantlar ichida bo‘lishi kerak.'; }
        try { await S.put(coll, out); DA.ui.closeModal(); toast('Saqlandi.'); draw(); } catch (ex) { err.textContent = ex.message; }
      };
    };
    $('[data-add]', el).onclick = () => edit(null);
    $('[data-s]', el).oninput = draw; if (sel) $('[data-f]', el).onchange = draw;
    draw();
  }

  DA.admin = async (el, key) => {
    if (SECTIONS[key]) return crud(el, key);
    if (key === 'mentor') {
      const c = S.mentorSettings();
      el.innerHTML = `<h1>AI ustoz sozlamalari</h1><form class="card stack" style="max-width:640px;margin-top:1rem"><label class="row"><input type="checkbox" name="enabled" ${c.enabled ? 'checked' : ''}> Ustoz yoqilgan</label><p><label for="gr">Salomlashuv matni</label><textarea id="gr" name="greeting" rows="3">${esc(c.greeting)}</textarea></p><button class="btn">Saqlash</button><p class="muted">Sozlamalar saqlanib qoladi. Model va tizim ko‘rsatmasi serverdagi funksiyada; API kalit hech qachon bu yerga kiritilmaydi.</p></form>`;
      $('form', el).onsubmit = async e => { e.preventDefault(); try { await S.setMentorSettings({ enabled: e.target.elements.enabled.checked, greeting: e.target.elements.greeting.value.trim() }); toast('Saqlandi.'); } catch (x) { toast(x.message, true); } };
      return;
    }
    if (key === 'settings') {
      el.innerHTML = `<h1>Sozlamalar</h1><div class="card stack" style="max-width:640px;margin-top:1rem"><p>Rejim: <b>${S.live ? 'Supabase (haqiqiy baza)' : 'Namoyish (brauzer xotirasi)'}</b></p><button class="btn" data-exp>Kontentning zaxira nusxasini yuklab olish</button>${S.live ? '<button class="btn ghost" data-seed>Boshlang‘ich kontentni bazaga yuklash</button>' : '<button class="btn burg" data-reset>Namoyish ma’lumotlarini tiklash</button>'}</div>`;
      $('[data-exp]', el).onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(Object.keys(DA.seed).map(k => [k, S.list(k)])), null, 2)], { type: 'application/json' })); a.download = 'academy-content.json'; a.click(); URL.revokeObjectURL(a.href); };
      $('[data-reset]', el)?.addEventListener('click', () => DA.ui.confirm('Barcha namoyish foydalanuvchilari va o‘zgarishlar o‘chadi. Davom etilsinmi?', () => { S.resetDemo(); location.hash = '#/'; location.reload(); }));
      $('[data-seed]', el)?.addEventListener('click', () => DA.ui.confirm('Kontent bazaga yoziladi. Davom etilsinmi?', async () => { try { await S.publishSeed(); toast('Kontent yuklandi.'); } catch (e) { toast(e.message, true); } }));
      return;
    }
    let users;
    try { users = await S.allUsers(); } catch (e) { return el.innerHTML = `<p class="err">${esc(e.message)}</p>`; }
    if (location.hash !== '#/admin/' + key) return;
    const students = users.filter(u => u.role !== 'admin'), results = students.flatMap(u => u.progress.results);
    const avg = results.length ? Math.round(results.reduce((a, r) => a + r.score / r.total, 0) / results.length * 100) : 0;
    const stats = `<div class="grid" style="margin:1rem 0">${[[students.length, 'Talabalar'], [results.length, 'Mashg‘ulotlar'], [avg + '%', 'O‘rtacha aniqlik'], [S.list('cases').length, 'Ishlar']].map(([n, t]) => `<div class="card"><div class="big">${n}</div>${t}</div>`).join('')}</div>`;
    if (key === 'users') {
      el.innerHTML = `<h1>Foydalanuvchilar</h1><div class="row" style="margin:1rem 0;flex-wrap:nowrap"><input type="search" data-s placeholder="Ism yoki email…" aria-label="Qidirish"><select data-f aria-label="Rol" style="max-width:200px"><option value="">Barcha rollar</option><option value="student">Talaba</option><option value="admin">Administrator</option></select></div><div class="card table-wrap"></div>`;
      const draw = () => {
        const q = $('[data-s]', el).value.toLowerCase(), f = $('[data-f]', el).value;
        const rows = users.filter(u => (!f || u.role === f) && `${u.name} ${u.email}`.toLowerCase().includes(q));
        $('.table-wrap', el).innerHTML = `<table><tr><th>Ism</th><th>Email</th><th>Rol</th><th>Ball</th><th></th></tr>${rows.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${u.role === 'admin' ? 'Administrator' : 'Talaba'}</td><td>${u.progress.xp}</td><td><button class="btn sm" data-u="${esc(u.id)}">Ko‘rish</button></td></tr>`).join('')}</table>`;
        $$('[data-u]', el).forEach(b => b.onclick = () => { const u = users.find(x => x.id === b.dataset.u); DA.ui.modal(`<h2>${esc(u.name)}</h2><p>${esc(u.email)}</p><p>Darslar: ${u.progress.lessons.length} · ball: ${u.progress.xp} · Yutuqlar: ${u.progress.achievements.length}</p><table>${u.progress.results.slice(-8).map(r => `<tr><td>${esc(r.title)}</td><td>${r.score}/${r.total}</td></tr>`).join('')}</table>${u.id === S.user.id ? '' : `<div class="row" style="margin-top:1rem"><button class="btn sm" data-role>${u.role === 'admin' ? 'Talaba qilish' : 'Admin qilish'}</button><button class="btn sm burg" data-zero>Natijalarini tozalash</button></div>`}`);
          const run = (text, job) => DA.ui.confirm(text, async () => { try { await job(); toast('Bajarildi.'); DA.route(); } catch (e) { toast(e.message, true); } });
          const role = $('#modal-host [data-role]'), zero = $('#modal-host [data-zero]');
          if (role) role.onclick = () => run(`${u.name}: rol o‘zgartirilsinmi?`, () => S.setRole(u.id, u.role === 'admin' ? 'student' : 'admin'));
          if (zero) zero.onclick = () => run(`${u.name}: barcha natija va ballar o‘chirilsinmi?`, () => S.resetProgress(u.id));
        });
      };
      $('[data-s]', el).oninput = $('[data-f]', el).onchange = draw; draw();
      return;
    }
    const byMod = Object.entries(DA.MODULES).map(([m, n]) => { const r = results.filter(x => x.module === m); return [n, r.length, r.length ? Math.round(r.reduce((a, x) => a + x.score / x.total, 0) / r.length * 100) : 0]; });
    const chart = `<div class="card"><h3>Modullar bo‘yicha o‘rtacha aniqlik</h3>${byMod.map(([n, c, v]) => `<div class="row between"><span>${n} (${c})</span><b>${v}%</b></div>${DA.ui.bar(v)}`).join('')}</div>`;
    if (key === 'reports') {
      const fb = await S.feedbackList();
      if (location.hash !== '#/admin/reports') return;
      el.innerHTML = `<h1>Hisobotlar</h1>${stats}${chart}<div class="card table-wrap" style="margin-top:1.1rem"><h3>Fikrlarni moderatsiya qilish</h3>${fb.length ? `<table><tr><th>Talaba</th><th>Fikr</th><th>Holat</th><th></th></tr>${fb.map(f => `<tr><td>${esc(f.name)}</td><td>${esc(f.text)}</td><td>${esc(f.status)}</td><td class="row" style="flex-wrap:nowrap"><button class="btn sm" data-m="${esc(f.id)}|tasdiqlangan">Tasdiqlash</button><button class="btn sm burg" data-m="${esc(f.id)}|rad etilgan">Rad etish</button></td></tr>`).join('')}</table>` : '<p class="muted">Hozircha fikr yo‘q.</p>'}</div>`;
      $$('[data-m]', el).forEach(b => b.onclick = async () => { const [id, s] = b.dataset.m.split('|'); try { await S.moderate(id, s); toast('Holat yangilandi.'); DA.route(); } catch (e) { toast(e.message, true); } });
      return;
    }
    el.innerHTML = `<h1>Umumiy ko‘rinish</h1>${stats}${chart}`;
  };
})();
