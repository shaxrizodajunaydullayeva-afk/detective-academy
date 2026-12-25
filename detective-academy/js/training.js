/* Kuzatuv laboratoriyasi, Mantiq laboratoriyasi, Tanqidiy fikrlash, Xotira mashqlari */
(function () {
  const { $, $$, esc, icon, toast, shuffle } = DA.ui;
  const S = DA.store, V = DA.views;
  const pick = a => a[Math.random() * a.length | 0];
  const COL = { qizil: '#a4343a', yashil: '#3f7d4e', 'ko‘k': '#35609c', sariq: '#d5a62b' };
  const names = Object.keys(COL);

  /* ---- original SVG xona ---- */
  const randomScene = () => ({ lamp: pick(names), cup: pick(names), rug: pick(names), hour: pick([3, 6, 9]), books: 3 + (Math.random() * 4 | 0), candles: 1 + (Math.random() * 3 | 0), cat: Math.random() > .5, picture: pick(['tog‘', 'quyosh', 'kema']), night: Math.random() > .5, key: pick(['stolda', 'devorda']) });
  const scene = p => {
    const hand = { 3: [528, 90], 6: [500, 118], 9: [472, 90] }[p.hour];
    const pic = { 'tog‘': '<path d="M265 130l35-55 25 35 15-20 30 40z" fill="#4c6b57"/>', quyosh: '<circle cx="318" cy="100" r="24" fill="#d5a62b"/><path d="M265 130h105" stroke="#702F3D" stroke-width="5"/>', kema: '<path d="M278 112h80l-15 20h-50zM316 65v45l28-6z" fill="#702F3D"/>' }[p.picture];
    return `<svg class="scene" viewBox="0 0 640 400" role="img" aria-label="Professor xonasi"><rect width="640" height="290" fill="#3b4a3f"/><rect y="290" width="640" height="110" fill="#4a3228"/>${[0, 80, 160, 240, 320, 400, 480, 560].map(x => `<path d="M${x} 290l-20 110" stroke="#2c1d17" stroke-width="2"/>`).join('')}
    <ellipse cx="320" cy="360" rx="190" ry="32" fill="${COL[p.rug]}" opacity=".85"/>
    <rect x="40" y="45" width="130" height="140" fill="${p.night ? '#131a33' : '#9cc4dd'}" stroke="#B69A64" stroke-width="6"/><path d="M105 45v140M40 115h130" stroke="#B69A64" stroke-width="3"/>${p.night ? '<circle cx="72" cy="78" r="15" fill="#f0e8d8"/>' : '<circle cx="72" cy="78" r="15" fill="#ffd45c"/>'}
    <rect x="255" y="55" width="125" height="85" fill="#d9c9a8" stroke="#B69A64" stroke-width="6"/>${pic}
    <circle cx="500" cy="90" r="40" fill="#f0e8d8" stroke="#B69A64" stroke-width="6"/><path d="M500 90V58M500 90L${hand[0]} ${hand[1]}" stroke="#171A18" stroke-width="4"/>
    <rect x="520" y="160" width="100" height="130" fill="#30231F" stroke="#B69A64"/><path d="M520 222h100" stroke="#B69A64" stroke-width="4"/>${Array.from({ length: p.books }, (_, i) => `<rect x="${526 + i * 15}" y="${175 + (i % 2) * 6}" width="11" height="${46 - (i % 2) * 6}" fill="${['#702F3D', '#B69A64', '#35609c'][i % 3]}"/>`).join('')}
    <rect x="160" y="245" width="330" height="18" fill="#6b4630"/><path d="M180 263v90M470 263v90" stroke="#6b4630" stroke-width="14"/>
    <path d="M215 245v-55" stroke="#B69A64" stroke-width="6"/><path d="M185 195l14-35h32l14 35z" fill="${COL[p.lamp]}"/>
    <path d="M300 220h30v25h-30z" fill="${COL[p.cup]}"/><path d="M330 225q14 7 0 14" stroke="${COL[p.cup]}" stroke-width="4" fill="none"/>
    ${Array.from({ length: p.candles }, (_, i) => `<rect x="${370 + i * 22}" y="217" width="9" height="28" fill="#f0e8d8"/><ellipse cx="${374 + i * 22}" cy="209" rx="4" ry="8" fill="#ffb33d"/>`).join('')}
    <g stroke="#ffd45c" stroke-width="4" fill="none">${p.key === 'stolda' ? '<circle cx="254" cy="238" r="6"/><path d="M260 238h26M278 238v6"/>' : '<circle cx="215" cy="70" r="7"/><path d="M215 77v28M215 97h8"/>'}</g>
    ${p.cat ? '<g fill="#111"><ellipse cx="110" cy="340" rx="34" ry="20"/><circle cx="138" cy="317" r="15"/><path d="M126 310l2-18 10 12zM142 304l11-12 2 19z"/><path d="M78 340q-30-5-22-35" stroke="#111" stroke-width="8" fill="none"/></g>' : ''}</svg>`;
  };
  const q = (text, answer, pool, explanation) => ({ category: 'Kuzatuv', q: text, answer: String(answer), options: shuffle([String(answer), ...shuffle(pool.map(String).filter(x => x !== String(answer))).slice(0, 3)]).join('\n'), explanation });
  const roomQuestions = p => [
    q('Chiroq soyaboni qanday rangda edi?', p.lamp, names, `Chiroq ${p.lamp} rangda edi.`),
    q('Stoldagi finjon qanday rangda?', p.cup, names, `Finjon ${p.cup} edi.`),
    q('Soat qisqa mili nechani ko‘rsatdi?', p.hour, [3, 6, 9, 12], `Soat ${p.hour}:00 edi.`),
    q('O‘ng tokchada nechta kitob bor edi?', p.books, [3, 4, 5, 6], `${p.books} ta kitob bor edi.`),
    q('Kalit qayerda edi?', p.key, ['stolda', 'devorda', 'gilamda', 'deraza tokchasida'], `Kalit ${p.key} edi.`),
    q('Nechta sham yonib turardi?', p.candles, [0, 1, 2, 3, 4], `${p.candles} ta sham.`),
    q('Suratda nima tasvirlangan?', p.picture, ['tog‘', 'quyosh', 'kema', 'daraxt'], `Suratda: ${p.picture}.`),
    q('Xonada mushuk bormidi?', p.cat ? 'Ha' : 'Yo‘q', ['Ha', 'Yo‘q'], p.cat ? 'Mushuk chap pastki burchakda edi.' : 'Mushuk yo‘q edi.'),
    q('Deraza ortida qaysi payt?', p.night ? 'Tun' : 'Kunduz', ['Tun', 'Kunduz'], p.night ? 'Oy ko‘ringan tun.' : 'Quyoshli kunduz.'),
    q('Gilam qanday rangda?', p.rug, names, `Gilam ${p.rug} edi.`)
  ];

  const unlockedLevel = () => { const n = DA.metric(S.user.progress, 'observation'); return n >= 2 ? 3 : n >= 1 ? 2 : 1; };

  V.observation = (el, id) => {
    const list = S.list('observation'), ex = list.find(x => x.id === id), max = unlockedLevel();
    if (!ex) {
      const p = S.user.progress;
      el.innerHTML = `<h1>Kuzatuv laboratoriyasi</h1><p class="serif">80% dan yuqori natija keyingi darajani ochadi.</p><div class="grid" style="margin-top:1.2rem">${list.map(x => { const locked = x.level > max, best = Math.max(-1, ...p.results.filter(r => r.id === x.id).map(r => Math.round(r.score / r.total * 100))); return `<button class="card hover" data-ex="${esc(x.id)}" data-lock="${locked}">${icon(locked ? 'lock' : x.type === 'diff' ? 'search' : 'eye')}<h3>${esc(x.title)}</h3><p>${esc(x.description)}</p><p class="muted">${DA.LEVELS[x.level]} · ${best < 0 ? 'urinilmagan' : 'eng yaxshi: ' + best + '%'}</p></button>`; }).join('')}</div>`;
      $$('[data-ex]', el).forEach(b => b.onclick = () => b.dataset.lock === 'true' ? DA.ui.modal(`<div class="unlock">${icon('lock')}<h2>Bu sinov yopiq</h2><p>Ochish uchun ${max === 1 ? 'bitta' : 'ikkita turli'} kuzatuv sinovida 80% dan yuqori natija oling.</p></div>`) : location.hash = '#/app/observation/' + b.dataset.ex);
      return;
    }
    if (ex.level > max) return location.hash = '#/app/observation';
    const next = list[list.indexOf(ex) + 1];
    el.innerHTML = `<p><a href="#/app/observation">← Laboratoriya</a></p><h1>${esc(ex.title)}</h1><p class="serif">${esc(ex.description)}</p><div data-stage style="margin-top:1rem;max-width:${ex.type === 'diff' ? '1100' : '760'}px"><div class="card stack"><p>${ex.seconds ? 'Vaqt: ' + ex.seconds + ' soniya.' : 'Vaqt cheklanmagan.'}</p><button class="btn" data-go>Boshlash</button></div></div>`;
    const stage = $('[data-stage]', el);
    const finish = async (r, extra = '') => DA.resultCard(stage, await DA.award({ ...r, module: 'observation', id: ex.id, title: ex.title }), `<button class="btn" onclick="DA.route()">Qayta urinish</button>${next ? `<a class="btn burg" href="#/app/observation/${esc(next.id)}">Keyingi sinov →</a>` : ''}${extra}`);
    const quiz = (qs, t0, sec) => DA.quiz(stage, { questions: qs, onDone: r => finish({ ...r, sec: r.sec + sec }, t0) });
    const study = (html, then) => {
      let left = +ex.seconds; const t0 = Date.now();
      stage.innerHTML = `<div class="row between"><b>Qolgan vaqt: <span data-c>${left}</span> s</b><button class="btn sm" data-ready>Tayyorman</button></div>${html}`;
      let done = false; const go = () => { if (done) return; done = true; clearInterval(t); then(Math.round((Date.now() - t0) / 1000)); };
      const t = DA.ui.every(() => { if (!stage.isConnected) return clearInterval(t); const c = $('[data-c]', stage); if (c) c.textContent = --left; if (left <= 0) go(); }, 1000);
      $('[data-ready]', stage).onclick = go;
    };
    $('[data-go]', stage).onclick = () => {
      if (ex.type === 'room') { const p = randomScene(); const n = ex.level >= 3 ? 7 : 5; study(scene(p), sec => quiz(shuffle(roomQuestions(p)).slice(0, n), '', sec)); }
      else if (ex.type === 'picture') { const p = randomScene(), v = scene(p); quiz(shuffle(roomQuestions(p)).slice(0, 5).map(x => ({ ...x, visual: v })), '', 0); }
      else if (ex.type === 'objects') {
        const all = ['🗝', '📜', '🕯', '🔍', '🧭', '⌛', '🪶', '📕', '🎩', '🧤', '💍', '🗺', '🔔', '🖋', '🧪', '📷'];
        const mix = shuffle(all), seen = mix.slice(0, 8);
        study(`<div class="tiles">${seen.map(o => `<span class="tile">${o}</span>`).join('')}</div>`, sec => pickGrid(stage, shuffle(mix.slice(0, 16)), seen, 'Stolda ko‘rgan 8 ta buyumni belgilang.', (score) => finish({ score, total: 8, sec })));
      } else spot(stage, ex, finish);
    };
  };

  function pickGrid(el, options, correct, title, done) {
    const sel = new Set();
    el.innerHTML = `<div class="card"><h3>${title}</h3><div class="tiles">${options.map((o, i) => `<button class="tile" data-i="${i}" aria-pressed="false">${o}</button>`).join('')}</div><p style="text-align:center"><button class="btn" data-check>Tekshirish (<span data-n>0</span>/${correct.length})</button></p></div>`;
    $$('[data-i]', el).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (sel.has(i)) sel.delete(i); else if (sel.size < correct.length) sel.add(i); b.classList.toggle('sel', sel.has(i)); b.setAttribute('aria-pressed', sel.has(i)); $('[data-n]', el).textContent = sel.size; });
    $('[data-check]', el).onclick = e => {
      if (!sel.size) return toast('Kamida bittasini tanlang.', true);
      e.target.closest('button').disabled = true;
      const score = [...sel].filter(i => correct.includes(options[i])).length;
      $$('[data-i]', el).forEach(b => { const i = +b.dataset.i; b.disabled = true; b.classList.remove('sel'); if (correct.includes(options[i])) b.classList.add('open'); else if (sel.has(i)) b.style.background = '#702F3D'; });
      el.insertAdjacentHTML('beforeend', `<div class="explain">Yorug‘ kataklar — to‘g‘ri javoblar. Siz ${score} tasini topdingiz. <p><button class="btn" data-next>Natijani ko‘rish</button></p></div>`);
      $('[data-next]', el).onclick = () => done(score);
    };
  }

  function spot(el, ex, finish) {
    const a = randomScene(); a.cat = true;
    const other = (v, arr) => pick(arr.filter(x => x !== v));
    const changes = {
      lamp: [() => other(a.lamp, names), [[215, 178]]], cup: [() => other(a.cup, names), [[318, 232]]], rug: [() => other(a.rug, names), [[180, 370], [320, 370], [460, 370]]],
      hour: [() => other(a.hour, [3, 6, 9]), [[500, 90]]], books: [() => a.books > 4 ? a.books - 2 : a.books + 2, [[548, 200], [575, 200], [600, 200]]], candles: [() => a.candles === 1 ? 3 : a.candles - 1, [[375, 228], [397, 228], [418, 228]]],
      cat: [() => false, [[105, 328]]], picture: [() => other(a.picture, ['tog‘', 'quyosh', 'kema']), [[318, 98]]], night: [() => !a.night, [[105, 115]]]
    };
    const keys = shuffle(Object.keys(changes)).slice(0, 5), b = { ...a };
    keys.forEach(k => b[k] = changes[k][0]());
    const found = new Set(); let misses = 0, left = +ex.seconds, over = false; const t0 = Date.now();
    el.innerHTML = `<div class="row between"><b>Topildi: <span data-f>0</span> / 5</b><b>Xato bosish: <span data-m>0</span></b><b>Vaqt: <span data-c>${left}</span> s</b><button class="btn sm" data-stop>Yakunlash</button></div><p class="muted">O‘ngdagi (ikkinchi) rasmda farqni bosing.</p><div class="grid two spot"><div>${scene(a)}</div><div data-b>${scene(b)}</div></div>`;
    const svg = $('[data-b] svg', el);
    const ring = ([x, y], miss) => svg.insertAdjacentHTML('beforeend', `<circle class="mark" cx="${x}" cy="${y}" r="34" ${miss ? 'style="stroke:#ffd45c"' : ''}/>`);
    const end = () => {
      if (over) return; over = true; clearInterval(t);
      keys.filter(k => !found.has(k)).forEach(k => ring(changes[k][1][changes[k][1].length >> 1], true));
      const score = Math.max(0, found.size - Math.floor(misses / 3));
      el.insertAdjacentHTML('beforeend', `<div class="explain">Qizil — topilgan, sariq — o‘tkazib yuborilgan. Har 3 ta xato bosish 1 ball ayiradi. <p><button class="btn" data-next>Natijani ko‘rish</button></p></div>`);
      $('[data-next]', el).onclick = () => finish({ score, total: 5, sec: Math.round((Date.now() - t0) / 1000) });
    };
    const t = DA.ui.every(() => { if (!svg.isConnected) return clearInterval(t); $('[data-c]', el).textContent = --left; if (left <= 0) end(); }, 1000);
    $('[data-stop]', el).onclick = end;
    svg.addEventListener('click', e => {
      if (over) return;
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const hit = keys.find(k => changes[k][1].some(([x, y]) => Math.hypot(pt.x - x, pt.y - y) < 48));
      if (hit) { if (found.has(hit)) return; found.add(hit); ring([pt.x, pt.y]); $('[data-f]', el).textContent = found.size; if (found.size === 5) end(); }
      else { $('[data-m]', el).textContent = ++misses; toast('Bu yerda farq yo‘q.', true); }
    });
  }

  /* ---- Logic va Critical: kategoriyalar bo‘yicha savollar ---- */
  const bankView = (bank, title, lead, ic) => (el, cat) => {
    const all = S.list('questions').filter(x => x.bank === bank), p = S.user.progress;
    const cats = [...new Set(all.map(x => x.category))];
    cat = cat && decodeURIComponent(cat);
    if (!cat) {
      el.innerHTML = `<h1>${title}</h1><p class="serif">${lead}</p><div class="grid" style="margin-top:1.2rem">${[...cats, 'Aralash sinov'].map(c => { const n = c === 'Aralash sinov' ? Math.min(8, all.length) : all.filter(x => x.category === c).length; const best = Math.max(-1, ...p.results.filter(r => r.id === `${bank}:${c}`).map(r => Math.round(r.score / r.total * 100))); return `<a class="card hover" href="#/app/${bank}/${encodeURIComponent(c)}">${icon(ic)}<h3>${esc(c)}</h3><p class="muted">${n} ta topshiriq · ${best < 0 ? 'urinilmagan' : 'eng yaxshi: ' + best + '%'}</p>${DA.ui.bar(Math.max(0, best))}</a>`; }).join('')}</div>`;
      return;
    }
    const qs = cat === 'Aralash sinov' ? shuffle(all).slice(0, 8) : all.filter(x => x.category === cat).sort((a, b) => a.level - b.level);
    if (!qs.length) return location.hash = '#/app/' + bank;
    el.innerHTML = `<p><a href="#/app/${bank}">← ${title}</a></p><h1>${esc(cat)}</h1><p class="muted">Ko‘rsatma: savolni diqqat bilan o‘qing va eng asosli javobni tanlang yoki yozing. Har javobdan keyin izoh chiqadi.</p><div data-q style="margin-top:1rem;max-width:760px"></div>`;
    const box = $('[data-q]', el);
    DA.quiz(box, { questions: qs, onDone: async r => DA.resultCard(box, await DA.award({ ...r, module: bank, id: `${bank}:${cat}`, title: `${title}: ${cat}` }), `<button class="btn" onclick="DA.route()">Qayta urinish</button><a class="btn burg" href="#/app/${bank}">Boshqa bo‘lim</a>`) });
  };
  V.logic = bankView('logic', 'Mantiq laboratoriyasi', 'Qonuniyatlar zali.', 'logic');
  V.critical = bankView('critical', 'Tanqidiy fikrlash', 'Da’vo ortida nima turganini tekshiring.', 'scale');

  /* ---- Xotira ---- */
  V.memory = (el, game) => {
    const games = { sequence: ['Ketma-ketlik xotirasi', 'Yongan kataklarni tartib bilan takrorlang.', 'logic'], pairs: ['Vizual juftliklar', 'Bir xil ramzlarni toping.', 'eye'], symbols: ['Ramzlarni tanish', 'Ko‘rgan ramzlaringizni belgilang.', 'finger'], digits: ['Qisqa muddatli eslash', 'Uzayib boradigan raqamlarni yozing.', 'brain'], recall: ['Ma’lumotni eslash', 'Qisqa dosyeni o‘qib, savollarga javob bering.', 'file'] };
    if (!games[game]) { el.innerHTML = `<h1>Xotira mashqlari</h1><p class="serif">Xotira — tahlilchining arxivi.</p><div class="grid" style="margin-top:1.2rem">${Object.entries(games).map(([k, [t, d, i]]) => `<a class="card hover" href="#/app/memory/${k}">${icon(i)}<h3>${t}</h3><p>${d}</p></a>`).join('')}</div>`; return; }
    const [title, desc] = games[game];
    el.innerHTML = `<p><a href="#/app/memory">← Xotira o‘yinlari</a></p><h1>${title}</h1><p class="serif">${desc}</p><div data-stage style="max-width:640px;margin-top:1rem"><button class="btn" data-go>Boshlash</button></div>`;
    const stage = $('[data-stage]', el); let t0;
    const finish = async (score, total) => DA.resultCard(stage, await DA.award({ module: 'memory', id: 'mem:' + game, title, score, total, sec: Math.round((Date.now() - t0) / 1000) }), '<button class="btn" onclick="DA.route()">Qayta o‘ynash</button><a class="btn burg" href="#/app/memory">Boshqa o‘yin</a>');
    const SYM = ['☉', '☽', '♜', '⚜', '✠', '♞', '☘', '⚖', '✒', '⌘', '♠', '☂', '⚓', '✦', '♣', '☼'];
    $('[data-go]', stage).onclick = () => {
      t0 = Date.now();
      if (game === 'sequence') {
        const seq = []; let at = 0, accept = false;
        stage.innerHTML = `<p data-msg role="status"></p><div class="tiles three">${[...Array(9)].map((_, i) => `<button class="tile" data-i="${i}" aria-label="${i + 1}-katak"></button>`).join('')}</div>`;
        const tiles = $$('[data-i]', stage), msg = $('[data-msg]', stage);
        const lit = i => { tiles[i].classList.add('lit'); DA.ui.later(() => tiles[i].classList.remove('lit'), 380); };
        const round = () => { accept = false; at = 0; seq.push(Math.random() * 9 | 0); if (seq.length === 1) seq.push(Math.random() * 9 | 0, Math.random() * 9 | 0); msg.textContent = `Kuzating… (${seq.length} qadam)`; seq.forEach((s, i) => DA.ui.later(() => lit(s), 600 + i * 620)); DA.ui.later(() => { accept = true; msg.textContent = 'Endi takrorlang!'; }, 600 + seq.length * 620); };
        tiles.forEach(t => t.onclick = () => { if (!accept) return; const i = +t.dataset.i; lit(i); if (i !== seq[at]) { accept = false; return finish(Math.max(0, seq.length - 3), 6); } if (++at === seq.length) { accept = false; if (seq.length >= 8) finish(6, 6); else DA.ui.later(round, 500); } });
        round();
      } else if (game === 'pairs') {
        const cards = shuffle([...shuffle(SYM).slice(0, 8)].flatMap(s => [s, s])); let open = [], matched = 0, moves = 0;
        stage.innerHTML = `<p>Urinishlar: <b data-m>0</b></p><div class="tiles">${cards.map((_, i) => `<button class="tile" data-i="${i}" aria-label="Yopiq karta">?</button>`).join('')}</div>`;
        $$('[data-i]', stage).forEach(b => b.onclick = () => {
          if (open.length === 2 || b.classList.contains('open')) return;
          b.classList.add('open'); b.textContent = cards[b.dataset.i]; open.push(b);
          if (open.length < 2) return;
          $('[data-m]', stage).textContent = ++moves;
          if (open[0].textContent === open[1].textContent) { open = []; if (++matched === 8) DA.ui.later(() => finish(Math.max(1, 10 - Math.max(0, moves - 12)), 10), 600); }
          else DA.ui.later(() => { open.forEach(x => { x.classList.remove('open'); x.textContent = '?'; }); open = []; }, 700);
        });
      } else if (game === 'symbols') {
        const mix = shuffle(SYM), seen = mix.slice(0, 6);
        stage.innerHTML = `<p>6 ta ramzni eslab qoling (6 soniya).</p><div class="tiles three">${seen.map(s => `<span class="tile">${s}</span>`).join('')}</div>`;
        DA.ui.later(() => pickGrid(stage, shuffle(mix.slice(0, 12)), seen, 'Qaysi ramzlarni ko‘rdingiz?', s => finish(s, 6)), 6000);
      } else if (game === 'digits') {
        let len = 4, score = 0;
        const round = () => {
          const num = Array.from({ length: len }, () => Math.random() * 10 | 0).join('');
          stage.innerHTML = `<div class="card flash">${num}</div>`;
          DA.ui.later(() => {
            stage.innerHTML = `<form class="card row"><label for="dg">Raqamni yozing (${len} xona)</label><input id="dg" inputmode="numeric" autocomplete="off" required><button class="btn">Tekshirish</button></form>`;
            $('#dg', stage).focus();
            $('form', stage).onsubmit = e => { e.preventDefault(); if ($('#dg', stage).value.trim() === num) { score++; len++; toast('To‘g‘ri!'); score === 6 ? finish(6, 6) : round(); } else { toast('To‘g‘ri javob: ' + num, true); finish(score, 6); } };
          }, 900 + len * 450);
        };
        round();
      } else {
        const d = { name: pick(['Anvar', 'Laylo', 'Shahzod', 'Nilufar']), room: pick([12, 27, 34, 41]), time: pick(['08:15', '09:40', '11:05', '14:30']), item: pick(['kompas', 'daftar', 'soyabon', 'lupa']), color: pick(names) };
        const Q = (t, a, pool) => q(t, a, pool, `Dosyeda: ${a}.`);
        stage.innerHTML = `<div class="paper"><h3>Dosye №${d.room} (to‘qima)</h3><p>${d.name} soat ${d.time} da ${d.room}-xonaga kirdi. Qo‘lida ${d.color} muqovali jild va ${d.item} bor edi.</p></div><p data-c>12 soniya…</p>`;
        DA.ui.later(() => DA.quiz(stage, { questions: [Q('Kim kirdi?', d.name, ['Anvar', 'Laylo', 'Shahzod', 'Nilufar']), Q('Xona raqami?', d.room, [12, 27, 34, 41]), Q('Qaysi vaqtda?', d.time, ['08:15', '09:40', '11:05', '14:30']), Q('Jild rangi?', d.color, names), Q('Qanday buyum bor edi?', d.item, ['kompas', 'daftar', 'soyabon', 'lupa'])], onDone: r => finish(r.score, r.total) }), 12000);
      }
    };
  };
})();
