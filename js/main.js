/* Router, ilova qobig‘i va effektlar */
(function () {
  const { $, $$, icon, esc } = DA.ui;
  const S = DA.store, root = $('#root');
  const MENU = [['home', 'Bosh sahifa', 'home', 'Asosiy'], ['lessons', 'Akademiya darslari', 'book'], ['observation', 'Kuzatuv laboratoriyasi', 'finger', 'Mashqlar'], ['logic', 'Mantiq laboratoriyasi', 'logic'], ['cases', 'Sirli ishlar', 'file'], ['critical', 'Tanqidiy fikrlash', 'scale'], ['memory', 'Xotira mashqlari', 'brain'], ['tests', 'Bilim testlari', 'test'], ['mentor', 'AI ustoz', 'chat', 'Shaxsiy'], ['achievements', 'Yutuqlar', 'trophy'], ['results', 'Mening natijalarim', 'chart'], ['profile', 'Profilim', 'user'], ['settings', 'Sozlamalar', 'gear']];
  let collapsed = false;

  let lastBase = '';
  function shell(menu, base, current) {
    const admin = base === 'admin', top = $('.side')?.scrollTop || 0, fresh = lastBase !== base;
    lastBase = base;
    root.innerHTML = `<div class="shell ${collapsed ? 'collapsed' : ''}"><aside class="side ${fresh ? 'enter' : ''}" aria-label="Menyu"><button data-col title="Yig‘ish">${icon('menu')}<span>${admin ? 'Boshqaruv' : 'Menyu'}</span></button>${menu.map(([k, t, i, g], n) => `${g ? `<p class="grp">${g}</p>` : ''}<a style="--i:${n}" href="#/${base}/${k}" class="${k === current ? 'active' : ''}" title="${t}">${icon(i)}<span>${t}</span></a>`).join('')}${admin ? '' : S.user.role === 'admin' ? `<a href="#/admin/overview" title="Boshqaruv paneli">${icon('lock')}<span>Boshqaruv paneli</span></a>` : ''}<button data-out title="Chiqish">${icon('out')}<span>Chiqish</span></button></aside>
      <div class="content"><div class="topbar"><button class="btn ghost sm menu-btn" data-draw aria-label="Menyu">${icon('menu')}</button><a class="brand" href="#/">DETECTIVE ACADEMY</a><span class="row">${S.live ? '' : `<span class="badge-demo">${admin ? 'Namoyish rejimi — haqiqiy himoya emas' : 'Namoyish rejimi'}</span>`}<span>${esc(S.user.name)}</span></span></div><div data-view class="page-in"></div></div></div>`;
    const sh = $('.shell', root);
    $('.side', root).scrollTop = top;
    $('[data-col]', root).onclick = () => { if (innerWidth <= 860) return sh.classList.remove('drawer'); collapsed = !collapsed; sh.classList.toggle('collapsed', collapsed); };
    $('[data-draw]', root).onclick = e => { e.stopPropagation(); sh.classList.toggle('drawer'); };
    $('.content', root).addEventListener('click', () => sh.classList.remove('drawer'));
    $('[data-out]', root).onclick = () => DA.ui.confirm('Akademiyadan chiqasizmi?', async () => { await S.logout(); location.hash = '#/'; });
    return $('[data-view]', root);
  }

  let lastPath = '';
  DA.route = async () => {
    const parts = location.hash.replace(/^#\/?/, '').split('/'); const [page, sec, a, b] = parts;
    DA.ui.cleanup();
    const u = S.user;
    document.body.classList.toggle('calm', !!u?.progress.calm);
    if ((page === 'app' || page === 'admin' || page === 'assessment') && !u) return location.hash = '#/login';
    if (page === 'admin' && u.role !== 'admin') { DA.ui.toast('Administrator huquqi kerak.', true); return location.hash = '#/app/home'; }
    if (location.hash !== lastPath) scrollTo(0, 0);
    lastPath = location.hash;
    if (page === 'app') { const k = DA.views[sec] ? sec : 'home'; await DA.views[k](shell(MENU, 'app', k), a, b); }
    else if (page === 'admin') { const k = DA.adminMenu.some(m => m[0] === sec) ? sec : 'overview'; await DA.admin(shell(DA.adminMenu, 'admin', k), k); }
    else { lastBase = ''; (DA.pages[page] || DA.pages.landing)(root, sec); root.firstElementChild?.classList.add('page-in'); }
    reveal();
    DA.fx?.page(root);
  };

  function reveal() {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      if (e.target.classList.contains('reveal')) e.target.classList.add('in');
      else { const end = +e.target.dataset.count, t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / 1200); e.target.textContent = Math.round(end * k); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
    }), { threshold: .08 });
    $$('.reveal,[data-count]', root).forEach(x => io.observe(x));
  }

  function effects() {
    const calm = () => document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches;
    addEventListener('scroll', () => {
      $('.nav')?.classList.toggle('solid', scrollY > 30 || !$('.hero'));
      if (!calm()) $$('[data-par]').forEach(e => e.style.translate = `0 ${scrollY * e.dataset.par}px`);
    }, { passive: true });
    if (matchMedia('(pointer:fine)').matches) {
      const cur = $('#cursor'); let magnet;
      addEventListener('pointermove', e => {
        cur.classList.add('on'); cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px';
        cur.classList.toggle('big', !!e.target.closest?.('a,button,[role=button]'));
        const b = e.target.closest?.('.magnet');
        if (magnet && magnet !== b) magnet.style.translate = '';
        magnet = b;
        if (b && !calm()) { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.x - r.width / 2) * .2}px ${(e.clientY - r.y - r.height / 2) * .35}px`; }
      });
    }
    const cv = $('#particles'), cx = cv.getContext('2d');
    const size = () => { cv.width = innerWidth; cv.height = innerHeight; }; size(); addEventListener('resize', size);
    const dots = Array.from({ length: 55 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4, v: Math.random() * .0005 + .0001 }));
    (function draw(t = 0) {
      cx.clearRect(0, 0, cv.width, cv.height);
      if (!calm()) dots.forEach((d, i) => { d.y -= d.v; if (d.y < 0) d.y = 1; cx.fillStyle = `rgba(214,184,120,${.25 + .2 * Math.sin(t / 900 + i)})`; cx.beginPath(); cx.arc(d.x * cv.width + Math.sin(t / 2000 + i) * 14, d.y * cv.height, d.r, 0, 7); cx.fill(); });
      requestAnimationFrame(draw);
    })();
    addEventListener('keydown', e => { if (e.key === 'Escape') DA.ui.closeModal(); });
  }

  (async () => {
    effects();
    try { await S.init(); } catch (e) { console.error(e); DA.ui.toast('Ulanishda xato: ' + e.message, true); }
    addEventListener('hashchange', DA.route);
    await DA.route();
    setTimeout(() => $('#loader').classList.add('done'), 500);
  })();
})();
