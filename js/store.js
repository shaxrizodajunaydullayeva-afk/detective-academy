/* Xizmat qatlami: UI faqat DA.store bilan gaplashadi. Demo (localStorage) yoki Supabase. */
(function () {
  const C = window.DA_CONFIG || {};
  const live = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY && window.supabase);
  const sb = live ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY) : null;
  const TABLE = { courses: 'courses', lessons: 'lessons', observation: 'exercises', questions: 'questions', quizzes: 'quizzes', cases: 'cases', achievements: 'achievements', announcements: 'announcements' };
  const mem = {};
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return k in mem ? mem[k] : d; } };
  const write = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('localStorage yozilmadi', e); } };
  const uid = () => 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fresh = () => ({ xp: 0, lessons: [], results: [], days: {}, achievements: [], assessment: null, dailyGoal: 50, calm: false, chat: [] });
  async function hash(s) {
    if (crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('da-demo:' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
    let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return 'w' + h;
  }
  const users = () => read('da_users', []);
  const fail = m => { throw new Error(m); };
  /* Server xatolarini o‘zbekchaga o‘girish */
  const tr = e => { const m = e?.message || ''; console.warn(m); return /already registered|already been registered|duplicate/i.test(m) ? 'Bunday yozuv yoki email allaqachon mavjud.' : /password/i.test(m) ? 'Parol talabga javob bermaydi (boshqa, murakkabroq parol tanlang).' : /rate limit|too many|seconds/i.test(m) ? 'Juda ko‘p urinish. Birozdan keyin qayta urinib ko‘ring.' : /row-level|permission|denied/i.test(m) ? 'Bu amal uchun ruxsat yo‘q.' : /fetch|network/i.test(m) ? 'Internet aloqasini tekshiring.' : /email/i.test(m) ? 'Email manzilini tekshiring.' : /relation|schema|find the/i.test(m) ? 'Baza sozlanmagan: supabase/setup.sql faylini bajaring.' : 'Server bilan ishlashda xatolik yuz berdi.'; };
  let settings = {};
  let content = {}, user = null;

  async function seedDemo() {
    if (users().length) return;
    const now = new Date().toISOString();
    const demo = fresh();
    Object.assign(demo, { xp: 180, lessons: ['l1', 'l4'], assessment: { observation: 50, logic: 100, critical: 50, memory: 50 } });
    [['observation', 'o1', 'Professor xonasi', 4, 5, 2], ['logic', 'logic-set', 'Mantiq mashqlari', 7, 8, 1], ['critical', 'crit-set', 'Tanqidiy fikrlash', 5, 8, 0]].forEach(([module, id, title, score, total, ago]) => {
      const d = new Date(); d.setDate(d.getDate() - ago);
      demo.results.push({ module, id, title, score, total, sec: 80, date: d.toISOString(), xp: score * 10 });
      demo.days[day(d)] = score * 10;
    });
    demo.achievements = ['a1'];
    const mkU = async (email, name, pw, role, progress) => ({ id: uid(), email, name, role, bio: '', avatar: '', created: now, pass: await hash(pw), progress, sample: true });
    write('da_users', [
      await mkU('admin@demo.uz', 'Namoyish administratori', 'Admin123!', 'admin', fresh()),
      await mkU('talaba@demo.uz', 'Namoyish talabasi', 'Talaba123!', 'student', demo),
      await mkU('namuna1@demo.uz', 'Aziza (namuna)', uid(), 'student', Object.assign(fresh(), { xp: 420 })),
      await mkU('namuna2@demo.uz', 'Timur (namuna)', uid(), 'student', Object.assign(fresh(), { xp: 260 }))
    ]);
  }

  async function loadContent() {
    content = JSON.parse(JSON.stringify(DA.seed));
    if (!live) { Object.assign(content, read('da_content', {})); return; }
    if (!user) return; /* mehmon: namunaviy kontent. Kirgan foydalanuvchi: faqat baza. */
    await Promise.all(Object.keys(TABLE).map(async k => {
      const { data, error } = await sb.from(TABLE[k]).select('id,data').order('created_at').order('id');
      if (error) console.warn(k, error.message); else content[k] = data.map(r => ({ ...r.data, id: r.id }));
    }));
    const { data } = await sb.from('app_settings').select('data').eq('id', 'mentor').maybeSingle();
    settings = data?.data || {};
  }

  async function loadLiveUser(au) {
    const [{ data: p, error }, { data: r }] = await Promise.all([
      sb.from('profiles').select('*').eq('id', au.id).single(),
      sb.from('user_roles').select('role').eq('user_id', au.id).maybeSingle()
    ]);
    if (error) fail('Profil topilmadi. supabase/schema.sql bajarilganini tekshiring.');
    user = { id: au.id, email: au.email, name: p.full_name, bio: p.bio || '', avatar: p.avatar_url || '', created: p.created_at, role: r?.role || 'student', progress: Object.assign(fresh(), p.progress) };
  }

  const store = DA.store = {
    live, sb, day, uid,
    get user() { return user; },
    async init() {
      if (!live) {
        await seedDemo();
        const id = read('da_session', null);
        user = users().find(u => u.id === id) || null;
      } else {
        sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') location.hash = '#/forgot/new'; });
        const { data } = await sb.auth.getSession();
        if (data.session) await loadLiveUser(data.session.user).catch(e => console.error(e));
      }
      await loadContent();
    },
    async register(name, email, password) {
      email = email.trim().toLowerCase();
      if (live) {
        const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: name } } });
        if (error) fail('Ro‘yxatdan o‘tib bo‘lmadi. ' + tr(error));
        if (!data.session) return 'confirm';
        await loadLiveUser(data.user); await loadContent(); return 'ok';
      }
      const all = users();
      if (all.some(u => u.email === email)) fail('Bu email allaqachon ro‘yxatdan o‘tgan.');
      user = { id: uid(), email, name, role: 'student', bio: '', avatar: '', created: new Date().toISOString(), pass: await hash(password), progress: fresh() };
      write('da_users', [...all, user]); write('da_session', user.id); return 'ok';
    },
    async login(email, password) {
      email = email.trim().toLowerCase();
      if (live) {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) fail('Email yoki parol noto‘g‘ri, yoki email tasdiqlanmagan.');
        await loadLiveUser(data.user); await loadContent(); return;
      }
      const h = await hash(password);
      const u = users().find(x => x.email === email && x.pass === h);
      if (!u) fail('Email yoki parol noto‘g‘ri.');
      user = u; write('da_session', u.id);
    },
    async logout() { if (live) await sb.auth.signOut(); else write('da_session', null); user = null; },
    async forgot(email) {
      if (!live) fail('Namoyish rejimida xat yuborilmaydi.');
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
      if (error) fail(tr(error));
    },
    async setPassword(password, email) {
      if (live) { const { error } = await sb.auth.updateUser({ password }); if (error) fail(tr(error)); return; }
      const all = users(), u = all.find(x => x.email === email.trim().toLowerCase());
      if (!u || u.role === 'admin') fail('Bunday namoyish talabasi topilmadi.');
      u.pass = await hash(password); write('da_users', all);
    },
    async save() {
      if (!user) return;
      if (!live) { write('da_users', users().map(u => u.id === user.id ? user : u)); return; }
      const { error } = await sb.from('profiles').update({ full_name: user.name, bio: user.bio, avatar_url: user.avatar, progress: user.progress }).eq('id', user.id);
      if (error) DA.ui?.toast('Saqlanmadi. ' + tr(error), true);
    },
    async addResult(r) {
      if (live) await sb.from('quiz_results').insert({ user_id: user.id, item_id: r.id, module: r.module, score: r.score, total: r.total, seconds: r.sec });
    },
    async log(text) { if (live && user) await sb.from('activity_logs').insert({ user_id: user.id, action: text }); },
    list(name) { return content[name] || []; },
    async put(name, item) {
      if (!item.id) item.id = uid();
      if (live) {
        const row = { id: item.id, title: item.title || item.q || '', data: item };
        if (name === 'lessons') row.course_id = item.courseId;
        const { error } = await sb.from(TABLE[name]).upsert(row); if (error) fail(tr(error));
      }
      const arr = store.list(name), i = arr.findIndex(x => x.id === item.id);
      i < 0 ? arr.push(item) : arr[i] = item;
      if (!live) write('da_content', { ...read('da_content', {}), [name]: arr });
    },
    async remove(name, id) {
      if (live) { const { data, error } = await sb.from(TABLE[name]).delete().eq('id', id).select(); if (error) fail(tr(error)); if (!data.length) fail('O‘chirilmadi: ruxsat yo‘q yoki yozuv bazada yo‘q.'); }
      content[name] = store.list(name).filter(x => x.id !== id);
      if (!live) write('da_content', { ...read('da_content', {}), [name]: content[name] });
    },
    async publishSeed() { for (const k of ['courses', 'lessons', 'observation', 'questions', 'quizzes', 'cases', 'achievements', 'announcements']) for (const x of store.list(k)) await store.put(k, x); },
    async allUsers() {
      if (!live) return users().map(({ pass, ...u }) => u);
      const [{ data, error }, { data: roles }] = await Promise.all([sb.from('profiles').select('*'), sb.from('user_roles').select('*')]);
      if (error) fail(tr(error));
      return data.map(p => ({ id: p.id, name: p.full_name, email: p.email, created: p.created_at, role: roles?.find(r => r.user_id === p.id)?.role || 'student', progress: Object.assign(fresh(), p.progress) }));
    },
    async leaderboard() {
      if (live) { const { data } = await sb.rpc('leaderboard'); return data || []; }
      return users().filter(u => u.role !== 'admin').map(u => ({ id: u.id, name: u.name, xp: u.progress.xp })).sort((a, b) => b.xp - a.xp).slice(0, 10);
    },
    async feedbackList() {
      if (!live) return read('da_feedback', []);
      const { data } = await sb.from('feedback').select('*').order('created_at', { ascending: false });
      return data || [];
    },
    async sendFeedback(text) {
      const row = { id: uid(), user_id: user.id, name: user.name, text, status: 'yangi' };
      if (live) { const { error } = await sb.from('feedback').insert(row); if (error) fail(tr(error)); }
      else write('da_feedback', [row, ...read('da_feedback', [])]);
    },
    async moderate(id, status) {
      if (live) { const { error } = await sb.from('feedback').update({ status }).eq('id', id); if (error) fail(tr(error)); }
      else write('da_feedback', read('da_feedback', []).map(f => f.id === id ? { ...f, status } : f));
    },
    mentorSettings() { const d = { enabled: true, greeting: 'Assalomu alaykum! Qaysi mavzuni birga ko‘rib chiqamiz?' }; return { ...d, ...(live ? settings : read('da_mentor', {})) }; },
    async setMentorSettings(v) {
      if (!live) return write('da_mentor', v);
      const { error } = await sb.from('app_settings').upsert({ id: 'mentor', data: v }); if (error) fail(tr(error));
      settings = v;
    },
    async setRole(id, role) {
      if (live) { const { error } = await sb.rpc('set_role', { target: id, new_role: role }); if (error) fail(tr(error)); }
      else write('da_users', users().map(u => u.id === id ? { ...u, role } : u));
    },
    async resetProgress(id) {
      if (live) { const { error } = await sb.rpc('reset_progress', { target: id }); if (error) fail(tr(error)); }
      else write('da_users', users().map(u => u.id === id ? { ...u, progress: fresh() } : u));
    },
    resetDemo() { Object.keys(localStorage).filter(k => k.startsWith('da_')).forEach(k => localStorage.removeItem(k)); },
    async askMentor(messages, context) {
      const { data, error } = await sb.functions.invoke(C.MENTOR_FUNCTION, { body: { messages, context } });
      if (error || !data?.reply) fail('AI ustoz javob bermadi. Server funksiyasi va Groq kaliti sozlamasini tekshiring.');
      return data.reply;
    }
  };
})();
