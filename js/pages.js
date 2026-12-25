/* Bosh sahifa, autentifikatsiya, boshlang‘ich baholash */
(function () {
  const { $, $$, esc, icon, toast } = DA.ui;
  const brand = `<a class="brand" href="#/">${icon('search')}DETECTIVE ACADEMY</a>`;
  const demoNote = () => DA.store.live ? '' : '<span class="badge-demo">Namoyish rejimi</span>';
  const enter = () => location.hash = DA.store.user ? '#/app/home' : '#/register';
  const open = sec => { if (DA.store.user) location.hash = '#/app/' + sec; else { sessionStorage.setItem('da_next', sec); location.hash = '#/login'; toast('Bu bo‘lim uchun akademiyaga kiring.'); } };

  DA.map = () => {
    const b = [['observation', 'Kuzatuv minorasi', 40, 70, 'M40 110l80-60 80 60z'], ['logic', 'Mantiq zali', 300, 40, 'M300 80l80-55 80 55z'], ['critical', 'Munozara uyi', 560, 80, 'M560 120l80-55 80 55z'], ['memory', 'Xotira arxivi', 160, 260, 'M160 300l80-55 80 55z'], ['analysis', 'Tahlil kutubxonasi', 440, 250, 'M440 290l80-55 80 55z']];
    return `<svg class="map" viewBox="0 0 760 420" aria-label="Akademiya xaritasi"><path d="M120 150C250 230 290 130 380 150S560 260 640 160M380 150L240 320M380 150L520 320" fill="none" stroke="#B69A64" stroke-width="3" stroke-dasharray="4 10"/>${b.map(([m, n, x, y, roof]) => `<g role="button" tabindex="0" data-course="${m}" aria-label="${n}"><path d="${roof}" fill="#702F3D" stroke="#B69A64"/><rect x="${x}" y="${y + 40}" width="160" height="80" fill="#30231F" stroke="#B69A64"/>${[25, 70, 115].map(d => `<path d="M${x + d} ${y + 100}v-28a10 10 0 0120 0v28z" fill="#e6c478" opacity=".55"/>`).join('')}<text x="${x + 80}" y="${y + 142}">${n}</text></g>`).join('')}</svg>`;
  };
  DA.bindMap = el => $$('[data-course]', el).forEach(g => {
    const go = () => { const c = DA.store.list('courses').find(c => c.module === g.dataset.course); open('lessons/' + (c?.id || '')); };
    g.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  DA.pages = {};
  DA.pages.landing = root => {
    const S = DA.store;
    const nav = [['academy', 'Akademiya'], ['paths', 'Yo‘nalishlar'], ['modules', 'Modullar'], ['map', 'Xarita']];
    const paths = [['eye', 'Kuzatuvchi yo‘li', 'Tafsilotlarni payqash va eslab qolish.', 'observation'], ['logic', 'Mantiqchi yo‘li', 'Qonuniyat, deduksiya va shartli fikrlash.', 'logic'], ['scale', 'Tanqidchi yo‘li', 'Dalil, fikr va manbani baholash.', 'critical']];
    const mods = [['finger', 'Kuzatuv laboratoriyasi', 'Xona, farqlar va buyumlar sinovi.', 'observation'], ['search', 'Tahlil mashqi', 'Tasodifiy tahliliy savolni hoziroq sinang.', 'demo'], ['file', 'Sirli ishlar', 'To‘qima ishlarni dalillar asosida yeching.', 'cases'], ['brain', 'Xotira mashqlari', 'Ketma-ketlik, ramz va juftliklar.', 'memory'], ['chat', 'Akademiya ustozi', 'Tushunchalar va xatolaringiz bo‘yicha yordam.', 'mentor'], ['lock', 'Maxfiy papka', 'Ochilish shartlarini ko‘ring.', 'locked']];
    root.innerHTML = `
    <nav class="nav" aria-label="Asosiy">${brand}<button class="btn ghost sm burger" aria-label="Menyu">${icon('menu')}</button><div class="nav-links">${nav.map(([k, t]) => `<button class="link" data-scroll="${k}">${t}</button>`).join('')}${S.user ? '<a class="btn sm" href="#/app/home">Kabinetim</a>' : '<a class="btn ghost sm" href="#/login">Kirish</a><a class="btn sm" href="#/register">Ro‘yxatdan o‘tish</a>'}</div></nav>
    <header class="hero"><div class="shelf" data-par=".25"></div>
      <button class="clue-hide" style="left:47%;top:17%" data-hide aria-label="Yashirin dalil">${icon('foot')}</button><button class="clue-hide" style="left:3%;top:83%" data-hide aria-label="Yashirin dalil">${icon('file')}</button><button class="clue-hide" style="left:88%;top:74%" data-hide aria-label="Yashirin dalil">${icon('search')}</button><div class="dark" aria-hidden="true"></div>
      <div><p class="eyebrow">Kuzat. O‘yla. Tahlil qil.</p>
      <h1>${'Haqiqat tafsilotlarda yashiringan.'.split(' ').map((w, i) => `<span style="animation-delay:${.35 + i * .25}s">${w}</span>`).join(' ')}</h1>
      <p class="serif type" id="typed" aria-label="Kuzatuvchanlik va mantiqiy fikrlash akademiyasi"></p>
      <div class="row" style="margin-top:1.2rem"><button class="btn magnet" data-join>Akademiyaga qo‘shilish</button><button class="btn ghost magnet" data-scroll="academy">Akademiyani o‘rganish</button></div><p style="margin-top:1.4rem"><button class="btn burg sm" data-torch>🔦 Fonarni yoqing: 3 ta yashirin dalil toping</button></p></div>
      <div class="lamp" data-par="-.08"><svg class="lens" viewBox="0 0 300 300" aria-hidden="true" fill="none" stroke="#B69A64"><circle cx="125" cy="125" r="100" stroke-width="10"/><circle cx="125" cy="125" r="86" stroke-width="1" stroke-dasharray="3 7"/><path d="M198 198l80 80" stroke="#702F3D" stroke-width="24" stroke-linecap="round"/><g stroke-width="3">${[18, 30, 42, 54, 66].map(r => `<path d="M${125 - r * .7} ${125 + r * .8}V125a${r * .7} ${r} 0 01${r * 1.4} 0v${r * .5}" opacity="${1 - r / 100}"/>`).join('')}</g></svg>
        <button class="float" style="left:0;top:8%" data-open="observation" title="Kuzatuv laboratoriyasi">${icon('finger')}</button>
        <button class="float" style="right:2%;top:4%;animation-delay:-2s" data-open="demo" title="Tahlil mashqi">${icon('search')}</button>
        <button class="float" style="left:6%;bottom:4%;animation-delay:-4s" data-open="locked" title="Maxfiy papka">${icon('lock')}</button></div>
    </header>
    <section class="section reveal" id="academy"><h2>Akademiya haqida</h2><p class="serif">Har bir buyum so‘zlaydi — faqat tinglashni bilish kerak.</p>
      <div class="paper"><p>Detective Academy — kuzatuvchanlik, mantiq, tanqidiy fikrlash va xotirani rivojlantiruvchi o‘quv platformasi. Darslar, amaliy laboratoriyalar va to‘qima sirli ishlar orqali siz faktni taxmindan ajratishni hamda xulosani dalil bilan asoslashni mashq qilasiz.</p><p style="margin-top:.8rem"><b>Axloq qoidamiz:</b> barcha vaziyatlar to‘qima. Biz qonuniy, axloqiy va shaxsiy hayotni hurmat qiluvchi tahlilni o‘rgatamiz.</p></div></section>
    <section class="section reveal" id="paths"><h2>O‘quv yo‘nalishlari</h2><p class="serif">O‘zingizga mos eshikni tanlang.</p><div class="grid">${paths.map(([i, t, d, m]) => `<button class="card hover" data-open="lessons/${S.list('courses').find(c => c.module === m)?.id || ''}">${icon(i)}<h3>${t}</h3><p>${d}</p></button>`).join('')}</div></section>
    <section class="section reveal" id="modules"><h2>Interaktiv modullar</h2><p class="serif">Belgini bosing va ichkariga kiring.</p><div class="grid">${mods.map(([i, t, d, k]) => `<button class="card hover" data-open="${k}">${icon(i)}<h3>${t}</h3><p>${d}</p></button>`).join('')}</div></section>
    <section class="section reveal" id="map"><h2>Akademiya xaritasi</h2><p class="serif">Binoni bosing — tegishli kurs ochiladi.</p>${DA.map()}</section>
    <section class="section reveal"><h2>Talaba taraqqiyoti</h2><p class="serif">Namunaviy ko‘rinish: ko‘nikmalar shunday kuzatiladi.</p><div class="card stack">${[['Kuzatuv', 78], ['Mantiq', 64], ['Tanqidiy fikrlash', 71], ['Xotira', 52]].map(([n, v]) => `<div><div class="row between"><span>${n}</span><b>${v}%</b></div>${DA.ui.bar(v)}</div>`).join('')}</div></section>
    <section class="section reveal"><div class="grid stat" style="text-align:center">${[[S.list('cases').length, 'Sirli ish'], [S.list('lessons').length, 'Dars'], [S.list('questions').length, 'Savol'], [S.list('observation').length, 'Kuzatuv sinovi']].map(([n, t]) => `<div class="card"><b data-count="${n}">0</b>${t}</div>`).join('')}</div></section>
    <section class="section reveal"><h2>Talabalar fikri</h2><p class="serif">Namunaviy fikrlar — to‘qima personajlar.</p><div class="grid">${[['“Endi xonaga kirganda avval atrofga qarayman.”', 'Madina, namunaviy talaba'], ['“Fakt bilan taxminni ajratish imtihonda ham yordam berdi.”', 'Javohir, namunaviy talaba'], ['“Ishlarni yechish kitob ichiga kirib qolgandek.”', 'Sevinch, namunaviy talaba']].map(([q, a]) => `<figure class="paper"><blockquote class="serif" style="color:#30231F">${q}</blockquote><figcaption class="muted">— ${a}</figcaption></figure>`).join('')}</div></section>
    <section class="section reveal" style="text-align:center"><h2>Birinchi ishingiz sizni kutmoqda</h2><p class="serif">Arxiv eshigi ochiq. Kirasizmi?</p><button class="btn magnet" data-join>Akademiyaga qo‘shilish</button></section>
    <footer><div class="grid"><div>${brand}<p class="serif">Haqiqat tafsilotlarda yashiringan.</p></div><div><h3>Bo‘limlar</h3>${nav.map(([k, t]) => `<button data-scroll="${k}">${t}</button>`).join('')}</div><div><h3>Mashqlar</h3><button data-open="observation">Kuzatuv laboratoriyasi</button><button data-open="logic">Mantiq laboratoriyasi</button><button data-open="cases">Sirli ishlar</button><button data-admin>Boshqaruv paneli</button></div><div><h3>Eslatma</h3><p class="muted">Ta’lim maqsadidagi simulyatsiya. Barcha personaj va voqealar to‘qima.</p>${demoNote()}</div></div><p class="muted" style="margin-top:2rem">© 2026 Detective Academy. IT maktab loyihasi.</p></footer>`;

    const text = 'Kuzatuvchanlik, mantiq va tahliliy fikrlashni sirli ishlar orqali rivojlantiradigan akademiya.';
    let n = 0; const t = DA.ui.every(() => { const e = $('#typed'); if (!e || n > text.length) return clearInterval(t); e.textContent = text.slice(0, n++); }, 32);
    $('.burger', root).onclick = () => $('.nav-links', root).classList.toggle('open');
    $$('[data-scroll]', root).forEach(b => b.onclick = () => { $('#' + b.dataset.scroll).scrollIntoView(); $('.nav-links', root).classList.remove('open'); });
    $$('[data-join]', root).forEach(b => b.onclick = enter);
    $$('[data-open]', root).forEach(b => b.onclick = () => {
      const k = b.dataset.open;
      if (k === 'demo') { const q = DA.ui.shuffle(S.list('questions').filter(q => q.bank === 'critical'))[0]; const m = DA.ui.modal('<div data-q></div>'); DA.quiz($('[data-q]', m), { questions: [q], onDone: () => { DA.ui.closeModal(); toast('To‘liq mashqlar akademiya ichida!'); } }); }
      else if (k === 'locked') DA.ui.modal(`<div class="unlock">${icon('lock')}<h2>Maxfiy papka yopiq</h2><p>Ochish shartlari:</p><p>1) Akademiyaga a’zo bo‘ling.<br>2) <b>${S.list('cases').at(-1).xp} ball</b> to‘plang.<br>3) “${esc(S.list('cases').at(-1).title)}” ishini oching.</p>${S.user ? DA.ui.bar(S.user.progress.xp / (S.list('cases').at(-1).xp || 1) * 100) : ''}<p style="margin-top:1rem"><a class="btn" href="#/${S.user ? 'app/cases' : 'register'}">Boshlash</a></p></div>`);
      else open(k);
    });
    DA.bindMap(root);
    DA.fx.torch(root);
    $('[data-admin]', root).onclick = () => { if (S.user?.role === 'admin') location.hash = '#/admin/overview'; else if (S.user) toast('Bu bo‘lim faqat administrator uchun.', true); else location.hash = '#/login'; };
  };

  function authForm(root, title, fields, submit, extra, handler) {
    root.innerHTML = `<nav class="nav solid">${brand}${demoNote()}</nav><div class="auth"><div class="paper"><h2>${title}</h2><form novalidate>${fields.map(([k, l, type, ac]) => `<p style="margin-top:.8rem"><label for="f-${k}">${l}</label><input id="f-${k}" name="${k}" type="${type}" autocomplete="${ac}" required></p>`).join('')}<p class="err" role="alert" style="color:#702F3D"></p><button class="btn burg" style="width:100%">${submit}</button></form><div style="margin-top:1rem">${extra}</div></div></div>`;
    const f = $('form', root);
    f.onsubmit = async e => {
      e.preventDefault(); const v = Object.fromEntries(new FormData(f)), err = $('.err', f), btn = $('button', f);
      err.textContent = '';
      if (Object.values(v).some(x => !x.trim())) return err.textContent = 'Barcha maydonlarni to‘ldiring.';
      if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) return err.textContent = 'Email manzili noto‘g‘ri.';
      if (v.password && v.password.length < 8 && v.confirm !== undefined) return err.textContent = 'Parol kamida 8 belgidan iborat bo‘lsin.';
      if (v.confirm !== undefined && v.confirm !== v.password) return err.textContent = 'Parollar mos kelmadi.';
      btn.disabled = true;
      try { await handler(v); } catch (ex) { err.textContent = ex.message; }
      btn.disabled = false;
    };
    return f;
  }
  const afterLogin = () => { const u = DA.store.user, next = sessionStorage.getItem('da_next'); sessionStorage.removeItem('da_next'); location.hash = u.role === 'admin' ? '#/admin/overview' : !u.progress.assessment ? '#/assessment' : '#/app/' + (next || 'home'); };

  DA.pages.login = root => {
    const demo = DA.store.live ? '' : `<p class="muted">Namoyish hisoblari (haqiqiy himoyalangan xizmat emas):</p><div class="row"><button class="btn sm" data-demo="talaba@demo.uz|Talaba123!">Namoyish talabasi</button><button class="btn sm burg" data-demo="admin@demo.uz|Admin123!">Namoyish administratori</button></div>`;
    const f = authForm(root, 'Akademiyaga kirish', [['email', 'Email', 'email', 'email'], ['password', 'Parol', 'password', 'current-password']], 'Kirish',
      `<p><a href="#/forgot" style="color:#702F3D">Parolni unutdingizmi?</a> · <a href="#/register" style="color:#702F3D">Ro‘yxatdan o‘tish</a></p>${demo}`,
      async v => { await DA.store.login(v.email, v.password); toast(`Xush kelibsiz, ${DA.store.user.name}!`); afterLogin(); });
    $$('[data-demo]', root).forEach(b => b.onclick = () => { [f.email.value, f.password.value] = b.dataset.demo.split('|'); f.requestSubmit(); });
  };
  DA.pages.register = root => authForm(root, 'Ro‘yxatdan o‘tish', [['name', 'To‘liq ism', 'text', 'name'], ['email', 'Email', 'email', 'email'], ['password', 'Parol (kamida 8 belgi)', 'password', 'new-password'], ['confirm', 'Parolni tasdiqlang', 'password', 'new-password']], 'Akademiyaga qo‘shilish',
    `<a href="#/login" style="color:#702F3D">Hisobingiz bormi? Kiring</a>${DA.store.live ? '' : '<p class="muted">Namoyish rejimi: ma’lumotlar faqat shu brauzerda saqlanadi. Haqiqiy parolingizni ishlatmang.</p>'}`,
    async v => { if (await DA.store.register(v.name.trim(), v.email, v.password) === 'confirm') { toast('Emailingizga tasdiqlash xati yuborildi.'); location.hash = '#/login'; } else location.hash = '#/assessment'; });
  DA.pages.forgot = (root, mode) => {
    const S = DA.store, back = '<a href="#/login" style="color:#702F3D">Kirishga qaytish</a>';
    if (S.live && mode !== 'new') return authForm(root, 'Parolni tiklash', [['email', 'Email', 'email', 'email']], 'Havola yuborish', back, async v => { await S.forgot(v.email); toast('Tiklash havolasi yuborildi.'); });
    const fields = [['password', 'Yangi parol', 'password', 'new-password'], ['confirm', 'Parolni tasdiqlang', 'password', 'new-password']];
    if (!S.live) fields.unshift(['email', 'Email', 'email', 'email']);
    authForm(root, 'Yangi parol', fields, 'Saqlash', back + (S.live ? '' : '<p class="muted">Namoyish: xat yuborilmaydi, parol shu brauzerda to‘g‘ridan-to‘g‘ri yangilanadi.</p>'), async v => { await S.setPassword(v.password, v.email); toast('Parol yangilandi.'); location.hash = '#/login'; });
  };

  DA.pages.assessment = root => {
    const mk = (module, category, q, answer, others, explanation, extra = {}) => ({ module, category, q, answer, options: [answer, ...others].join('\n'), explanation, ...extra });
    const qs = [
      mk('observation', 'Kuzatuv', 'Nechta kalit (🗝) bor edi?', '3', ['2', '4', '5'], 'Uchta kalit bor edi.', { flash: '🗝 📜 🕯 🗝 🔍 📜 🗝', flashSec: 6 }),
      mk('observation', 'Kuzatuv', 'Qaysi so‘z boshqalaridan farqli yozilgan?', 'DAL1L', ['DALIL', 'Hammasi bir xil', 'Ikkinchisi'], 'I o‘rniga 1 raqami yozilgan.', { visual: '<p class="flash">DALIL · DALIL · DAL1L · DALIL</p>' }),
      mk('logic', 'Mantiq', '4, 9, 14, 19, ?', '24', ['23', '25', '29'], 'Har safar 5 qo‘shiladi.'),
      mk('logic', 'Mantiq', 'Barcha A — B. Hech bir B — C emas. Demak?', 'Hech bir A — C emas', ['Barcha C — A', 'Ba’zi A — C', 'Aniqlab bo‘lmaydi'], 'A to‘liq B ichida, B esa C dan ajralgan.'),
      mk('critical', 'Tanqidiy fikrlash', '“Bu choy juda mazali” — bu?', 'Fikr', ['Fakt', 'Dalil', 'Kuzatuv'], 'Shaxsiy baho.'),
      mk('critical', 'Tanqidiy fikrlash', 'Ko‘cha ho‘l. “Yomg‘ir yog‘gan” degan xulosa…', 'ehtimoliy, lekin boshqa sabab ham mumkin', ['albatta rost', 'albatta yolg‘on', 'fakt'], 'Ko‘cha yuvilgan bo‘lishi ham mumkin.'),
      mk('memory', 'Xotira', 'Ko‘rsatilgan kod qaysi edi?', '7-2-9-4-1', ['7-9-2-4-1', '7-2-9-1-4', '2-7-9-4-1'], 'Kod: 7-2-9-4-1.', { flash: '7-2-9-4-1', flashSec: 4 }),
      mk('memory', 'Xotira', 'Ro‘yxatda qaysi so‘z YO‘Q edi?', 'Soat', ['Kalit', 'Xarita', 'Fonar'], 'Ro‘yxat: Kalit, Xarita, Fonar, Daftar.', { flash: 'Kalit · Xarita · Fonar · Daftar', flashSec: 5 })
    ];
    root.innerHTML = `<div class="narrow stack"><p class="eyebrow">Boshlang‘ich baholash</p><h1>Ko‘nikmalaringizni aniqlaymiz</h1><div data-q><div class="card stack"><p>8 ta qisqa savol: kuzatuv, mantiq, tanqidiy fikrlash va xotira. Ba’zi savollarda ma’lumot bir necha soniya ko‘rsatiladi.</p><button class="btn" data-start>Sinovni boshlash</button></div></div></div>`;
    $('[data-start]', root).onclick = () => DA.quiz($('[data-q]', root), {
      questions: qs, onDone: async r => {
        const sc = {}; ['observation', 'logic', 'critical', 'memory'].forEach(m => sc[m] = r.log.filter(x => x.q.module === m && x.ok).length * 50);
        DA.store.user.progress.assessment = sc; await DA.store.save();
        const sorted = Object.entries(sc).sort((a, b) => b[1] - a[1]);
        $('[data-q]', root).innerHTML = `<div class="paper stack page-in"><h2>Shaxsiy o‘quv profilingiz</h2><p>Natija: <b>${r.score} / ${r.total}</b></p>${sorted.map(([m, v]) => `<div><div class="row between"><span>${DA.MODULES[m]}</span><b>${v}%</b></div>${DA.ui.bar(v)}</div>`).join('')}<p><b>Kuchli tomon:</b> ${DA.MODULES[sorted[0][0]]}. <b>Tavsiya:</b> avval ${DA.MODULES[sorted.at(-1)[0]]} mashqlariga e’tibor bering.</p><p class="muted">Bu qisqa o‘yin-sinov, ilmiy diagnostika emas.</p><a class="btn burg" href="#/app/home">Bosh sahifaga o‘tish</a></div>`;
      }
    });
  };
})();
