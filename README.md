# DETECTIVE ACADEMY
Haqiqat tafsilotlarda yashiringan.

## Ishga tushirish
1. `detective-academy` papkasini VS Code’da oching.
2. **Live Server** kengaytmasini o‘rnating.
3. `index.html` ustida o‘ng tugma → **Open with Live Server**.

Hech narsa sozlamasangiz, **DEMO rejim** ishlaydi.

| Demo hisob | Email | Parol |
|---|---|---|
| Talaba | talaba@demo.uz | Talaba123! |
| Admin | admin@demo.uz | Admin123! |

Demo autentifikatsiya xavfsiz emas: ma’lumotlar brauzer localStorage’ida turadi.

## Taqdimot ssenariysi (5 daqiqa)
1. Bosh sahifa: xarita va maxfiy papka.
2. “Ro‘yxatdan o‘tish” → boshlang‘ich baholash → shaxsiy profil.
3. Chiqib, **Namoyish talabasi** bilan kiring (unda 180 ball bor, 3 ta ish ham ochiq).
4. Kuzatuv laboratoriyasi → Farqlarni toping.
5. Sirli ishlar → “Yo‘qolgan qo‘lyozma”.
6. Namoyish administratori → dars yoki e’lon qo‘shib ko‘ring.

Qayta boshlash: Boshqaruv paneli → Sozlamalar → Namoyish ma’lumotlarini tiklash.

## Supabase’ga ulash
1. supabase.com’da bepul loyiha yarating.
2. **SQL Editor** → `supabase/setup.sql` faylining hammasini joylab, **Run** bosing (bir marta). Jadvallar ham, boshlang‘ich kontent ham yaratiladi.
3. Loyiha sozlamalaridagi **API Keys** bo‘limidan Project URL va **publishable** (yoki eski **anon**) kalitni `js/config.js` ga yozing.
   `secret` / `service_role` kalitini HECH QACHON yozmang.
4. **Authentication → URL Configuration**: Site URL = Live Server manzili (odatda `http://127.0.0.1:5500`), shu manzilni Redirect URLs ga ham qo‘shing.
5. Taqdimot uchun qulaylik: Authentication sozlamalarida **Confirm email** ni o‘chirib qo‘ying (keyin qayta yoqing).
6. Saytda ro‘yxatdan o‘ting, so‘ng SQL Editor’da o‘zingizni administrator qiling (email’ni almashtiring):
```sql
update public.user_roles set role = 'admin'
where user_id = (select id from auth.users where email = 'siz@example.com');
```
7. Saytda chiqib, qayta kiring → **Boshqaruv paneli** ochiladi.

## AI ustoz (Groq)
```
supabase functions deploy academy-mentor
supabase secrets set GROQ_API_KEY=sizning_kalitingiz
```
Model: `GROQ_MODEL` secret orqali almashtiriladi.

## Tuzilma
- `js/store.js` — xizmat qatlami (demo / Supabase)
- `js/data.js`, `js/cases-data.js` — kontent
- `js/fx.js`, `css/fx.css` — effektlar
- `js/pages.js`, `student.js`, `training.js`, `cases.js`, `mentor.js`, `admin.js` — sahifalar
- `css/` — dizayn

## Cheklovlar (halol eslatma)
- Supabase rejimi va Edge Function haqiqiy loyihada sinab ko‘rilmagan.
- Ball va javoblar brauzerda hisoblanadi: reytingni texnik foydalanuvchi soxtalashtira oladi. Jiddiy imtihon uchun baholashni serverga ko‘chiring.
- Kurslar, mashqlar va ishlar bitta `data` (jsonb) ustunida saqlanadi. `case_clues`, `exercise_questions`, `user_progress`, `user_achievements` jadvallari kelgusi kengaytma uchun tayyorlangan.
- Supabase’da foydalanuvchini o‘chirish Dashboard orqali bajariladi.
