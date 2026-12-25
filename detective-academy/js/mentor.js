/* Akademiya ustozi: live (Supabase Edge Function → Groq) yoki aniq belgilangan demo javoblar */
(function () {
  const { $, $$, esc, toast } = DA.ui;
  const S = DA.store;
  const KB = [
    [/fakt|fikr|taxmin/i, 'Fakt — tekshirsa bo‘ladigan gap (“eshik 18:08 da ochilgan”). Fikr — baho (“bu yaxshi kitob”). Taxmin — tekshirilmasdan rost deb olingan narsa (“u shoshgan bo‘lsa kerak”).\n\nMashq: atrofingizdagi bitta vaziyat haqida har biridan bittadan gap yozing.'],
    [/deduk|induk|mantiq/i, 'Deduksiya umumiy qoidadan xususiy xulosaga boradi va asoslar rost bo‘lsa, xulosa aniq. Induksiya kuzatuvlardan umumlashtiradi va xulosa ehtimoliy bo‘ladi.\n\nSavol: “Ko‘rgan barcha oqqushlarim oq” — bu qaysi biriga asos bo‘ladi?'],
    [/xato|sofizm|fallac/i, 'Ko‘p uchraydigan xatolar:\n• Shaxsga hujum\n• Soxta ikkilik\n• Ko‘pchilikka tayanish\n• Ketma-ketlikni sabab deb olish\nTanqidiy fikrlash bo‘limida ularni mashq qilishingiz mumkin.'],
    [/dalil|manba|ishonch/i, 'Manbani baholash uchun to‘rt savol: kim aytdi, qayerdan biladi, qachon yozilgan, mustaqil tasdiq bormi?'],
    [/xotira|esla/i, 'Uch usulni sinang: guruhlash, joylar usuli va faol eslash. Xotira mashqlari bo‘limida darhol tekshirib ko‘rasiz.'],
    [/kuzat|diqqat|tafsilot/i, 'Manzarani tartib bilan kuzating: chapdan o‘ngga, yuqoridan pastga. Sanang, rang va joylashuvni ichingizda ayting.'],
    [/josus|kuzatib yur|buzib|parol.*(ol|buz)|hack|yashirin/i, 'Bu akademiya faqat qonuniy va axloqiy tahlilni o‘rgatadi. Birovni kuzatib yurish, tizimlarni buzish yoki shaxsiy hayotga aralashish bo‘yicha yordam bermayman. To‘qima ishlarda mashq qilishingiz mumkin.']
  ];
  const context = () => { const p = S.user.progress, last = p.results.slice(-5); return { skills: DA.skills(p), recent: last.map(r => ({ title: r.title, score: r.score, total: r.total })) }; };
  function demoReply(t) {
    const p = S.user.progress;
    if (/tavsiya|nima qilay|reja/i.test(t)) { const [m, v] = Object.entries(DA.skills(p)).sort((a, b) => a[1] - b[1])[0]; return `Ko‘rsatkichlaringizga ko‘ra eng ko‘p mashq kerak bo‘lgan yo‘nalish: ${DA.MODULES[m]} (${v}%). Bugun shu bo‘limdan bitta mashq va bitta dars bajaring.`; }
    if (/natija|javob|xatoim|tahlil qil/i.test(t)) { if (!p.results.length) return 'Hali natijangiz yo‘q. Bitta mashq bajaring, keyin birga ko‘rib chiqamiz.'; return 'So‘nggi natijalaringiz:\n' + p.results.slice(-4).map(r => `• ${r.title}: ${r.score}/${r.total}${r.score < r.total ? ' — izohlarni qayta o‘qing' : ' — a’lo'}`).join('\n'); }
    if (/mashq|savol ber/i.test(t)) return 'Tanqidiy fikrlash savoli:\n“Yangi chiroq o‘rnatilgach, talabalar baholari oshdi. Demak, chiroq bahoni oshiradi.”\n\nQaysi boshqa sabablar bo‘lishi mumkin? Kamida ikkitasini yozing, keyin o‘zingizdan so‘rang: ularni qanday tekshirardim?';
    return (KB.find(([r]) => r.test(t)) || [0, 'Namoyish yordamchisi faqat tayyor mavzularni biladi: fakt va taxmin, deduksiya, mantiqiy xatolar, manba, xotira, kuzatuv, natijalarim, tavsiya va mashq savoli.'])[1];
  }
  DA.views.mentor = el => {
    const cfg = S.mentorSettings(), p = S.user.progress;
    if (!cfg.enabled) return el.innerHTML = '<h1>Akademiya ustozi</h1><p>Ustoz administrator tomonidan vaqtincha o‘chirilgan.</p>';
    el.innerHTML = `<h1>Akademiya ustozi</h1><p>${S.live ? '<span class="badge-demo">Jonli sun’iy intellekt · javoblarni tekshirib oling</span>' : '<span class="badge-demo">Namoyish yordamchisi — jonli AI emas, oldindan tayyorlangan javoblar</span>'}</p>
      <div class="card" style="margin-top:1rem"><div class="chat" aria-live="polite"></div><div class="row" style="margin:.7rem 0">${['Fakt va taxmin farqi', 'Natijalarimni tahlil qil', 'Menga tavsiya ber', 'Mashq savoli ber'].map(t => `<button class="btn sm ghost" data-s>${t}</button>`).join('')}<button class="btn sm burg" data-clear>Tozalash</button></div><form class="row" style="flex-wrap:nowrap"><input name="m" aria-label="Xabar" placeholder="Savolingizni yozing…" maxlength="600" autocomplete="off"><button class="btn">Yuborish</button></form></div>`;
    const chat = $('.chat', el), form = $('form', el);
    const add = (role, text) => { chat.insertAdjacentHTML('beforeend', `<div class="msg ${role === 'user' ? 'me' : 'bot'}">${esc(text)}</div>`); chat.scrollTop = chat.scrollHeight; return chat.lastElementChild; };
    add('assistant', cfg.greeting); p.chat.forEach(m => add(m.role, m.content));
    let busy = false;
    const send = async t => {
      if (!t || busy) return; busy = true; add('user', t); p.chat.push({ role: 'user', content: t });
      const wait = add('assistant', 'Ustoz o‘ylayapti…');
      try {
        const reply = S.live ? await S.askMentor(p.chat.slice(-10), context()) : await new Promise(r => setTimeout(() => r(demoReply(t)), 500));
        wait.textContent = reply; p.chat.push({ role: 'assistant', content: reply }); p.chat = p.chat.slice(-30); await S.save();
      } catch (e) { wait.textContent = e.message; p.chat.pop(); }
      chat.scrollTop = chat.scrollHeight; busy = false;
    };
    form.onsubmit = e => { e.preventDefault(); const t = form.m.value.trim(); form.reset(); send(t); };
    $$('[data-s]', el).forEach(b => b.onclick = () => send(b.textContent));
    $('[data-clear]', el).onclick = async () => { p.chat = []; await S.save(); DA.views.mentor(el); };
  };
})();
