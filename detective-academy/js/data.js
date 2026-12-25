/* Boshlang‘ich kontent. Admin panel o‘zgartirishlari store orqali saqlanadi. */
window.DA = window.DA || {};
(function () {
  const M = { observation: 'Kuzatuv', logic: 'Mantiq', critical: 'Tanqidiy fikrlash', memory: 'Xotira', analysis: 'Tahlil' };
  const L = { 1: 'Boshlang‘ich', 2: 'O‘rta', 3: 'Murakkab' };
  DA.MODULES = M; DA.LEVELS = L;

  const courses = [
    { id: 'c-obs', title: 'Kuzatuvchanlik san’ati', module: 'observation', description: 'Ko‘rish bilan payqash orasidagi farqni o‘rganing.' },
    { id: 'c-log', title: 'Mantiq asoslari', module: 'logic', description: 'Ketma-ketliklar, shartlar va deduksiya.' },
    { id: 'c-cri', title: 'Tanqidiy fikrlash', module: 'critical', description: 'Fakt, fikr va taxminni ajrating.' },
    { id: 'c-mem', title: 'Xotira saroyi', module: 'memory', description: 'Ma’lumotni eslab qolish usullari.' },
    { id: 'c-ana', title: 'Tahliliy yozuv', module: 'analysis', description: 'Xulosani dalil bilan aniq ifodalang.' }
  ];
  const ls = [
    ['c-obs','Ko‘rish va payqash','Ko‘z ko‘p narsani ko‘radi, lekin ong faqat e’tibor qaratilganini saqlaydi. Xonani chapdan o‘ngga, so‘ng yuqoridan pastga tartib bilan ko‘zdan kechiring.\n\nTartibli nigoh tasodifiy nigohdan ko‘proq tafsilot topadi.'],
    ['c-obs','Besh savol usuli','Har bir manzara uchun so‘rang: nima bor, qancha, qanday rangda, qayerda, nima o‘zgargan?\n\nSanash va joylashuvni ovozsiz takrorlash xotirani mustahkamlaydi.'],
    ['c-obs','Kuzatuv va talqin','“Stakan yarim bo‘sh” — kuzatuv. “Kimdir shoshib ketgan” — talqin. Avval ko‘rganingizni yozing, keyin ehtimoliy izohlarni alohida yozing.'],
    ['c-log','Qonuniyatni topish','Sonlar orasidagi farq va nisbatni tekshiring. Farq o‘zgarsa, farqlarning farqiga qarang.'],
    ['c-log','Deduktiv xulosa','Agar asoslar rost va shakl to‘g‘ri bo‘lsa, xulosa albatta rost. “Barcha talabalar kitob oladi. Aziz — talaba. Demak, Aziz kitob oladi.”'],
    ['c-log','Shartli mulohaza','“Agar yomg‘ir yog‘sa, yer ho‘l bo‘ladi.” Yer ho‘lligidan yomg‘ir yog‘gani kelib chiqmaydi — boshqa sabab bo‘lishi mumkin. Ammo yer quruq bo‘lsa, yomg‘ir yog‘magan.'],
    ['c-cri','Fakt, fikr, taxmin','Fakt tekshiriladi. Fikr baho bildiradi. Taxmin tekshirilmagan holda rost deb olinadi. Xulosa esa dalildan keltirib chiqariladi.'],
    ['c-cri','Manba ishonchliligi','Kim aytdi? Qayerdan biladi? Qachon yozilgan? Boshqa mustaqil manba tasdiqlaydimi?'],
    ['c-cri','Mantiqiy xatolar','Shaxsga hujum, ko‘pchilikka tayanish, soxta ikkilik va “keyin bo‘ldi, demak shu sababli” — eng ko‘p uchraydigan xatolar.'],
    ['c-mem','Guruhlash','7 4 1 9 2 6 raqamlarini 741 va 926 deb eslang. Kichik guruhlar eslashni yengillashtiradi.'],
    ['c-mem','Joylar usuli','Tanish uyni tasavvur qiling va har xonaga bitta narsani “qo‘ying”. Eslashda xayolan xonalarni aylanib chiqing.'],
    ['c-mem','Faol eslash','Matnni qayta o‘qishdan ko‘ra, yopib qo‘yib eslashga urinish samaraliroq.'],
    ['c-ana','Dalildan xulosaga','Tuzilma: xulosa → dalillar → dalil nega xulosani qo‘llashi → nima hali noma’lum.'],
    ['c-ana','Muqobil izohlar','Birinchi izohga bog‘lanib qolmang. Kamida ikkita muqobil tuzing va har biriga qarshi dalil izlang.'],
    ['c-ana','Axloqiy tahlil','Tahlilchi odamlarning shaxsiy hayotini hurmat qiladi, qonunga amal qiladi va dalilsiz hech kimni ayblamaydi.']
  ];
  const lessons = ls.map((x, i) => ({ id: 'l' + (i + 1), courseId: x[0], title: x[1], body: x[2] }));

  /* [savol, [javoblar; birinchisi to‘g‘ri], izoh] */
  const mk = (bank, module, level, category, arr) => arr.map(x => ({ bank, module, level, category, q: x[0], options: x[1].join('\n'), answer: x[1][0], explanation: x[2] }));
  const questions = [].concat(
    mk('logic','logic',1,'Sonli ketma-ketlik',[['2, 4, 8, 16, ?',['32'],'Har bir son 2 ga ko‘paytiriladi.'],['3, 7, 11, 15, ?',['19'],'Har safar 4 qo‘shiladi.']]),
    mk('logic','logic',2,'Sonli ketma-ketlik',[['1, 4, 9, 16, 25, ?',['36'],'Ketma-ket sonlarning kvadratlari: 6² = 36.'],['2, 3, 5, 8, 12, ?',['17'],'Farqlar 1, 2, 3, 4, keyingisi 5.']]),
    mk('logic','logic',1,'Qonuniyatni aniqlash',[['▲ ● ▲ ● ▲ ?',['●','▲','■','◆'],'Ikki shakl navbatlashadi.']]),
    mk('logic','logic',2,'Qonuniyatni aniqlash',[['AB, DE, GH, ?',['JK','IJ','HI','KL'],'Har juftlikdan keyin bitta harf tashlab ketiladi.']]),
    mk('logic','logic',1,'Deduktiv fikrlash',[['Barcha arxivchilar ehtiyotkor. Lola — arxivchi. Xulosa?',['Lola ehtiyotkor','Barcha ehtiyotkorlar arxivchi','Lola ehtiyotkor emas','Aniqlab bo‘lmaydi'],'Umumiy qoidadan xususiy xulosa kelib chiqadi.']]),
    mk('logic','logic',2,'Shartli mantiq',[['Agar chiroq yoniq bo‘lsa, xonada kimdir bor. Xonada hech kim yo‘q. Demak?',['Chiroq yoniq emas','Chiroq yoniq','Kimdir hozir ketgan','Hech narsa deb bo‘lmaydi'],'Modus tollens: natija yolg‘on bo‘lsa, shart ham yolg‘on.']]),
    mk('logic','logic',3,'Shartli mantiq',[['Agar muhr buzilgan bo‘lsa, xat ochilgan. Xat ochilgan. Demak?',['Muhr buzilgani aniq emas','Muhr buzilgan','Muhr butun','Xat yo‘qolgan'],'Natijani tasdiqlash xatosi: xat boshqa yo‘l bilan ham ochilishi mumkin.']]),
    mk('logic','logic',2,'Mantiqiy boshqotirma',[['Ali Validan baland, Vali Soliddan baland. Eng pasti kim?',['Solid','Ali','Vali','Aniqlab bo‘lmaydi'],'Ali > Vali > Solid.']]),
    mk('logic','logic',3,'Mantiqiy boshqotirma',[['Uch qutidan birida kalit bor, faqat bitta yozuv rost. A: “Kalit shu yerda”. B: “Kalit bu yerda emas”. C: “Kalit A da emas”. Kalit qayerda?',['B qutida','A qutida','C qutida','Hech qayerda'],'Kalit B da bo‘lsa, faqat C yozuvi rost bo‘ladi.']]),
    mk('logic','analysis',3,'Tahliliy topshiriq',[['Ketma-ket 3 kun kutubxonaga 40, 55, 70 kishi keldi. Qaysi xulosa asosli?',['Shu 3 kunda tashrif har kuni 15 taga oshgan','Ertaga aniq 85 kishi keladi','Kutubxona mashhur bo‘ldi','Yangi kitoblar sabab bo‘lgan'],'Faqat kuzatilgan ma’lumot haqida xulosa qilish mumkin.']]),
    mk('critical','critical',1,'Fakt yoki fikr',[['“Bu muzey shahardagi eng chiroyli bino.”',['Fikr','Fakt','Dalil','Taxmin'],'“Eng chiroyli” — shaxsiy baho.'],['“Suv dengiz sathida taxminan 100 °C da qaynaydi.”',['Fakt','Fikr','Asossiz xulosa','Taxmin'],'O‘lchab tekshirish mumkin.']]),
    mk('critical','critical',2,'Taxmin, xulosa, dalil',[['Stol ustida ikki iliq choy bor. “Bu yerda yaqinda ikki kishi bo‘lgan bo‘lsa kerak.”',['Xulosa (ehtimoliy)','Fakt','Fikr','Isbotlangan dalil'],'Kuzatuvdan chiqarilgan, lekin boshqa izoh ham mumkin.'],['“Nodir kechikdi — demak, u uxlab qolgan.”',['Asossiz xulosa','Fakt','Dalil','Kuzatuv'],'Kechikishning sabablari ko‘p.'],['Kirish daftaridagi “14:05, Aziza” yozuvi nima?',['Dalil','Fikr','Taxmin','Xulosa'],'U da’voni tekshirishga xizmat qiladigan ma’lumot; baribir ishonchliligi tekshiriladi.'],['“U xafa ko‘rinmadi, chunki hammasini oldindan bilgan” gapidagi “oldindan bilgan” qismi?',['Taxmin','Fakt','Dalil','Kuzatuv'],'Tekshirilmagan holda qabul qilingan.']]),
    mk('critical','critical',2,'Mantiqiy xatoni toping',[['“Uning fikri noto‘g‘ri, chunki u hali yosh.”',['Shaxsga hujum','Soxta ikkilik','Ko‘pchilikka tayanish','Sirpanchiq qiyalik'],'Dalil emas, shaxs muhokama qilinmoqda.'],['“Yo biz bilan, yo bizga qarshisan.”',['Soxta ikkilik','Shaxsga hujum','Aylanma dalil','Shoshma umumlashtirish'],'Boshqa variantlar e’tibordan chetda.'],['“Qora mushuk o‘tdi, keyin imtihondan yiqildim. Mushuk sababchi.”',['Ketma-ketlikni sabab deb olish','Soxta ikkilik','Shaxsga hujum','Obro‘ga tayanish'],'Vaqtda oldin bo‘lish sababni isbotlamaydi.']]),
    mk('critical','critical',3,'Argument tahlili',[['“Kutubxona uzoqroq ishlashi kerak, chunki so‘rovdagi 200 talabaning 160 nafari kechqurun joy yo‘qligini aytdi.” Argumentni nima zaiflashtiradi?',['So‘rov faqat kechki kurs talabalari orasida o‘tkazilgan','Kutubxona binosi eski','Ba’zilar uyda o‘qiydi','Kutubxonachi charchagan'],'Tanlanma vakillik qilmasa, umumlashtirish zaiflashadi.']]),
    mk('critical','critical',1,'Manba ishonchliligi',[['Tarixiy sana uchun eng ishonchli manba?',['O‘sha davr hujjati va mustaqil tadqiqot mosligi','Muallifsiz post','Do‘stning eslashi','Reklama varaqasi'],'Birlamchi manba va mustaqil tasdiq.']]),
    mk('critical','critical',2,'Ziddiyatni aniqlash',[['Guvoh: “Kun bo‘yi uydan chiqmadim.” Chek: uning nomidagi soat 13:00 dagi do‘kon xaridi. To‘g‘ri yondashuv?',['Ziddiyatni qayd etib, chek kimga tegishli ekanini aniqlash','Guvoh yolg‘onchi deb e’lon qilish','Chekni e’tiborsiz qoldirish','Ishni yopish'],'Ziddiyat — savol, hali javob emas.']]),
    mk('critical','analysis',3,'Vaziyatli fikrlash',[['Xonadan kitob yo‘qoldi, kecha u yerda faqat Sevara ko‘rilgan. Eng to‘g‘ri gap?',['Sevara u yerda ko‘rilgan, ammo kitobni olgani isbotlanmagan','Kitobni Sevara olgan','Sevara aybsiz ekani isbotlangan','Kitob hech qachon bo‘lmagan'],'Mavjudlik harakatni isbotlamaydi.']])
  );
  const T = {
    observation: [
      [['“Stolda uchta qalam bor” gapi nima?','Kuzatuv','Talqin','Fikr','Taxmin','Bevosita sanaladi.'],['Manzarani ko‘zdan kechirishning yaxshi usuli?','Tartib bilan qismma-qism','Faqat markazga qarash','Tez bir nazar','Ko‘zni yumish','Tartib tafsilot o‘tkazib yuborishni kamaytiradi.'],['O‘zgarishni topish uchun nima kerak?','Oldingi holatni bilish','Faqat rangni bilish','Taxmin','Ovoz','Taqqoslash uchun boshlang‘ich holat kerak.']],
      [['“Poyabzali loy — u bog‘dan kelgan”. Muammo?','Loy boshqa joydan ham bo‘lishi mumkin','Loy rangi yo‘q','Poyabzal eski','Muammo yo‘q','Bitta belgi bir nechta izohga ega.'],['E’tibor bir narsaga qaratilganda boshqasini ko‘rmaslik?','E’tibor ko‘rligi','Deduksiya','Guruhlash','Analogiya','Diqqat cheklangan resurs.'],['Kuzatuv yozuvini qachon qilish yaxshiroq?','Imkon qadar tezroq','Bir haftadan keyin','Boshqalar fikrini eshitgach','Hech qachon','Xotira vaqt o‘tishi bilan o‘zgaradi.']],
      [['Boshqaning hikoyasi xotirangizni o‘zgartirishi mumkinmi?','Ha, keyingi ma’lumot xotiraga aralashadi','Yo‘q, xotira video kabi','Faqat bolalarda','Faqat tunda','Shuning uchun mustaqil yozib olinadi.'],['Kutgan narsangizni “ko‘rib qolish” — bu?','Kutish ta’siri','Induksiya','Sanash','Tasnif','Kutilma idrokka ta’sir qiladi.'],['Ikki guvoh bir xil so‘zlarni aytsa?','Avval gaplashgan-gaplashmaganini tekshirish kerak','Bu aniq isbot','Ikkalasi yolg‘on','Ahamiyati yo‘q','Mustaqillik muhim.']]],
    logic: [
      [['5, 10, 15, ?','20','25','18','30','Har safar 5 qo‘shiladi.'],['Barcha gullar o‘simlik. Atirgul gul. Demak?','Atirgul o‘simlik','Barcha o‘simlik gul','Atirgul daraxt','Aniqmas','Deduksiya.'],['Juftlikni toping: kalit — qulf, parol — ?','akkaunt','kitob','stol','soat','Kirish imkonini beradi.']],
      [['1, 1, 2, 3, 5, 8, ?','13','11','12','16','Oldingi ikki son yig‘indisi.'],['“Agar A bo‘lsa B.” B emas. Demak?','A emas','A','B','Aniqmas','Kontrapozitsiya.'],['Dushanbadan 10 kun keyin?','Payshanba','Chorshanba','Juma','Seshanba','10 = 7 + 3.']],
      [['2, 6, 12, 20, 30, ?','42','40','36','44','n(n+1): 6·7 = 42.'],['Hech bir A B emas. Ba’zi C — A. Demak?','Ba’zi C B emas','Hech bir C B emas','Barcha C B','Ba’zi B — A','A bo‘lgan C lar B bo‘la olmaydi.'],['Rostgo‘y doim rost, yolg‘onchi doim yolg‘on aytadi. “Ikkalamiz ham yolg‘onchimiz” degan kim?','Yolg‘onchi, sherigi rostgo‘y','Rostgo‘y','Ikkalasi yolg‘onchi','Aniqlab bo‘lmaydi','Rostgo‘y bunday deya olmaydi, demak gap yolg‘on.']]],
    critical: [
      [['Qaysi biri fakt?','Kitobda 200 bet bor','Kitob zerikarli','Kitob eng zo‘r','Muallif dahodir','Sanab tekshiriladi.'],['Da’voni qo‘llaydigan ma’lumot?','Dalil','Fikr','Shior','His','Dalil da’voni tekshiradi.'],['“Hamma shunday deyapti” — bu?','Ko‘pchilikka tayanish','Deduksiya','Dalil','Tajriba','Ommaviylik rostlik emas.']],
      [['Korrelyatsiya nimani isbotlamaydi?','Sababiyatni','Bog‘liqlikni','Sonlarni','Kuzatuvni','Uchinchi omil bo‘lishi mumkin.'],['Ikkita kuzatuvdan “hamma shunday” deyish?','Shoshma umumlashtirish','Modus ponens','Fakt','Ta’rif','Tanlanma juda kichik.'],['Faqat o‘z fikringizni tasdiqlovchi ma’lumot izlash?','Tasdiqlash og‘ishi','Skeptitsizm','Tahlil','Sintez','Qarshi dalil ham izlang.']],
      [['Test 99% aniq, hodisa juda kam uchraydi. Ijobiy natija?','Yolg‘on ijobiy ehtimoli yuqori bo‘lishi mumkin','99% aniq kasallik bor','Test yaroqsiz','Natija har doim yolg‘on','Bazaviy chastota hisobga olinadi.'],['Faqat omon qolgan misollarni o‘rganish?','Omon qolganlar og‘ishi','Induksiya','Nazorat guruhi','Randomizatsiya','Yo‘qolgan holatlar ko‘rinmaydi.'],['Da’voni ilmiy sinash uchun u…','rad etilishi mumkin bo‘lishi kerak','mashhur bo‘lishi kerak','uzun bo‘lishi kerak','eski bo‘lishi kerak','Sinovdan o‘tkazib bo‘lishi lozim.']]],
    memory: [
      [['Raqamlarni bo‘laklab eslash?','Guruhlash','Deduksiya','Sanash','Chizish','Guruhlar yukni kamaytiradi.'],['Eng samarali takrorlash?','Vaqt oralatib','Bir kechada hammasi','Faqat bir marta','Takrorlamaslik','Oraliqli takrorlash.'],['Qayta o‘qishdan samaraliroq?','Eslashga urinish','Chizib chiqish','Jim o‘tirish','Ko‘chirish','Faol eslash.']],
      [['Joylar usuli nimaga tayanadi?','Fazoviy tasavvurga','Tezlikka','Ovozga','Tasodifga','Tanish joylar langar bo‘ladi.'],['Ro‘yxat boshi va oxiri yaxshiroq eslanishi?','Ketma-ket o‘rin effekti','Halo effekti','Og‘ish','Deduksiya','Birinchi va so‘nggi elementlar ustun.'],['Yangi ma’lumotni mustahkamlaydi:','Ma’noli bog‘lanish','Shovqin','Shoshilish','Uyqusizlik','Ma’no eslashni kuchaytiradi.']],
      [['Ishchi xotira qanday?','Hajmi cheklangan','Cheksiz','Faqat rasm uchun','O‘zgarmas video','Bir vaqtda oz element ushlanadi.'],['Xotira eslanganda?','Qayta quriladi','Aynan qayta o‘ynaladi','O‘chadi','Muzlaydi','Shuning uchun xato kirishi mumkin.'],['O‘rganishdan keyin xotiraga yordam beradi:','Yaxshi uyqu','Tunab qolish','Ko‘p shovqin','Ko‘p vazifa','Uyqu mustahkamlaydi.']]],
    analysis: [
      [['Xulosa yozuvi nimadan boshlanishi ma’qul?','Asosiy xulosadan','Hazildan','Taxmindan','Kechirimdan','O‘quvchi nuqtani darhol ko‘radi.'],['Har bir xulosa nimaga tayanadi?','Dalilga','Kayfiyatga','Mish-mishga','Omadga','Dalilsiz xulosa — taxmin.'],['Noma’lum narsani nima qilish kerak?','Ochiq aytish','Yashirish','To‘qish','E’tiborsiz qoldirish','Halollik tahlil sifati.']],
      [['Ikki izoh dalilga teng mos. Nima qilinadi?','Farqlovchi dalil izlanadi','Yoqqanini tanlash','Tanga tashlash','Ikkalasini inkor etish','Farqlovchi ma’lumot kerak.'],['“Ehtimol” so‘zi qachon kerak?','Dalil to‘liq isbotlamaganda','Hech qachon','Doim','Fakt aytganda','Ishonch darajasi aniq ko‘rsatiladi.'],['Vaqt chizig‘i nima beradi?','Mumkin bo‘lmagan ketma-ketliklarni ko‘rsatadi','Aybdorni avtomatik topadi','Dalil o‘rnini bosadi','Hech narsa','Ziddiyatlar ko‘rinadi.']],
      [['Eng sodda izoh qachon afzal?','Barcha dalillarni tushuntirsa','Har doim','Qisqa bo‘lsa','Mashhur bo‘lsa','Soddalik dalilni almashtirmaydi.'],['Zanjirning kuchi?','Eng zaif bo‘g‘iniga bog‘liq','Uzunligiga','Birinchi bo‘g‘inga','Muallifga','Bitta zaif asos xulosani zaiflashtiradi.'],['Yangi dalil xulosangizga zid. Nima qilasiz?','Xulosani qayta ko‘rib chiqaman','Dalilni yashiraman','E’tibor bermayman','Manbani haqorat qilaman','Intellektual halollik.']]]
  };
  const quizzes = [];
  Object.keys(T).forEach(mod => T[mod].forEach((set, i) => {
    const level = i + 1;
    quizzes.push({ id: `t-${mod}-${level}`, title: `${M[mod]} — ${L[level]}`, module: mod, level, seconds: 90 - i * 15 });
    set.forEach(x => questions.push({ bank: 'test', module: mod, level, category: M[mod], q: x[0], options: x.slice(1, 5).join('\n'), answer: x[1], explanation: x[5] }));
  }));
  questions.forEach((q, i) => q.id = 'q' + (i + 1));

  const observation = [
    { id: 'o1', title: 'Professor xonasi', type: 'room', level: 1, seconds: 30, description: 'Xonani o‘rganing, so‘ng savollarga xotiradan javob bering.' },
    { id: 'o2', title: 'Farqlarni toping', type: 'diff', level: 1, seconds: 120, description: 'Ikki manzara orasidagi 5 ta farqni toping.' },
    { id: 'o3', title: 'Dalillar stoli', type: 'objects', level: 2, seconds: 12, description: 'Buyumlarni eslab qoling.' },
    { id: 'o4', title: 'Rasm tahlili', type: 'picture', level: 2, seconds: 0, description: 'Rasm ko‘rinib turadi — diqqat bilan javob bering.' },
    { id: 'o5', title: 'Tungi xona', type: 'room', level: 3, seconds: 14, description: 'Vaqt kamroq, savollar ko‘proq.' },
    { id: 'o6', title: 'Nozik farqlar', type: 'diff', level: 3, seconds: 60, description: '5 ta farq, atigi 60 soniya.' }
  ];
  const achievements = [
    ['a1','Birinchi qadam','Birinchi mashqni yakunlang.','results',1,'foot'],
    ['a2','Kuzatuv ustasi','3 ta kuzatuv mashqida 80% dan yuqori natija.','observation',3,'eye'],
    ['a3','Mantiqiy fikrlovchi','Mantiq bo‘limida 3 ta yaxshi natija.','logic',3,'logic'],
    ['a4','Tafsilotlar eksperti','Biror mashqni 100% bajaring.','perfect',1,'search'],
    ['a5','Xotira sinovchisi','3 ta xotira mashqini bajaring.','memoryAny',3,'brain'],
    ['a6','Tahlilchi','Birinchi ishni yeching.','cases',1,'file'],
    ['a7','Akademiya faxriysi','500 ball to‘plang.','xp',500,'trophy'],
    ['a8','Kitobxon','5 ta darsni yakunlang.','lessons',5,'book']
  ].map(x => ({ id: x[0], title: x[1], description: x[2], metric: x[3], goal: x[4], icon: x[5] }));
  const announcements = [{ id: 'n1', title: 'Akademiyaga xush kelibsiz!', body: 'Bugungi maqsad: bitta kuzatuv mashqi va bitta ish.', date: '2026-12-24' }];

  DA.seed = { courses, lessons, observation, questions, quizzes, achievements, announcements };
})();
