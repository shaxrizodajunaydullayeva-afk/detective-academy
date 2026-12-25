/* Interaktiv effektlar. "Tinch rejim" va reduced-motion sozlamalari hurmat qilinadi. */
(function () {
  const { $, $$, toast } = DA.ui;
  const calm = () => document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const spawn = (cls, x, y, ms) => { const d = document.createElement('i'); d.className = cls; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.append(d); setTimeout(() => d.remove(), ms); return d; };

  let tilted, last = 0, lastPage = '';
  addEventListener('pointermove', e => {
    const card = e.target.closest?.('.card.hover');
    if (tilted && tilted !== card) tilted.style.transform = '';
    tilted = card;
    if (card) {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
      if (!calm() && e.pointerType === 'mouse') card.style.transform = `perspective(700px) rotateX(${(.5 - y) * 10}deg) rotateY(${(x - .5) * 10}deg) translateY(-6px)`;
    }
    if (e.pointerType === 'mouse' && !calm() && e.timeStamp - last > 45) { last = e.timeStamp; spawn('dust', e.clientX, e.clientY, 800).style.setProperty('--dx', (Math.random() * 30 - 15) + 'px'); }
  });
  addEventListener('pointerdown', e => { if (!calm() && e.target.closest?.('button,a,.btn,[role=button]')) spawn('ripple', e.clientX, e.clientY, 700); });
  /* Brauzerning inglizcha ogohlantirishlari o‘rniga o‘zbekcha */
  addEventListener('invalid', e => e.target.setCustomValidity('Iltimos, bu maydonni to‘g‘ri to‘ldiring.'), true);
  addEventListener('input', e => e.target.setCustomValidity?.(''), true);

  DA.fx = {
    page() {
      /* faqat bo‘lim o‘zgarganda, sahifa ichidagi bosqichlarda emas */
      const key = location.hash.split('/').slice(0, 3).join('/');
      if (key === lastPage || calm()) return;
      lastPage = key;
      const c = $('#curtain'); c.classList.remove('go'); void c.offsetWidth; c.classList.add('go');
    },
    type(el) {
      if (calm()) return;
      const text = el.textContent; let n = 0; el.style.minHeight = el.offsetHeight + 'px'; el.textContent = '';
      const t = DA.ui.every(() => { el.textContent = text.slice(0, n += 2); if (n >= text.length || !el.isConnected) clearInterval(t); }, 24);
    },
    torch(root) {
      const hero = $('.hero', root), btn = $('[data-torch]', root), clues = $$('[data-hide]', root);
      const aim = e => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--tx', e.clientX - r.left + 'px'); hero.style.setProperty('--ty', e.clientY - r.top + 'px'); };
      hero.addEventListener('pointermove', aim); hero.addEventListener('pointerdown', aim);
      btn.onclick = e => { aim(e); const on = hero.classList.toggle('torch'); btn.textContent = on ? '💡 Chiroqni yoqish' : '🔦 Fonarni yoqing: 3 ta yashirin dalil toping'; };
      clues.forEach(c => c.onclick = () => {
        if (c.classList.contains('found')) return;
        c.classList.add('found');
        const n = clues.filter(x => x.classList.contains('found')).length;
        toast(`Dalil topildi: ${n} / 3`);
        if (n === 3) { hero.classList.remove('torch'); DA.ui.confetti(); DA.ui.modal('<div class="unlock"><div class="seal">DA</div><h2>Kuzatuvingiz a’lo!</h2><p>Uchala yashirin dalilni topdingiz. Akademiya sizni kutmoqda.</p><p style="margin-top:1rem"><a class="btn" href="#/register" data-close>Akademiyaga qo‘shilish</a></p></div>'); }
      });
    }
  };
})();
