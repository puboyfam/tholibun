/**
 * Kamus & Mesin Penerjemah Offline Arab <-> Indonesia (0 ms fallback & kamus cepat)
 * Dirancang khusus untuk penggiat ilmu, pelajar, dan penggunaan harian.
 */
(function (global) {
  'use strict';

  // Normalisasi teks Arab untuk pencocokan kamus (menghapus harakat & menstandarkan alif)
  function stripHarakat(text) {
    if (!text) return '';
    return text
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .trim();
  }

  function normalizeArabic(text) {
    return stripHarakat(text)
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[،؛؟.!?,;:()«»"']/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeIndo(text) {
    return (text || '')
      .toLowerCase()
      .replace(/[.,!?;:()"'«»\-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Frasa & kalimat lengkap (dengan harakat lengkap untuk contoh & terjemahan akurat offline)
  const PHRASES = [
    { ar: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ', id: 'Semoga keselamatan, rahmat Allah, dan keberkahan-Nya tercurah kepada kalian' },
    { ar: 'وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ', id: 'Dan atas kalian keselamatan, rahmat Allah, dan keberkahan-Nya' },
    { ar: 'السَّلَامُ عَلَيْكُمْ', id: 'Semoga keselamatan tercurah atas kalian' },
    { ar: 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ', id: 'Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang' },
    { ar: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', id: 'Segala puji bagi Allah, Tuhan semesta alam' },
    { ar: 'طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ', id: 'Menuntut ilmu adalah kewajiban bagi setiap muslim' },
    { ar: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا', id: 'Barang siapa menempuh jalan untuk mencari ilmu' },
    { ar: 'رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا', id: 'Ya Tuhanku, tambahkanlah kepadaku ilmu dan karuniakanlah kepadaku pemahaman' },
    { ar: 'جَزَاكَ اللَّهُ خَيْرًا', id: 'Semoga Allah membalasmu dengan kebaikan' },
    { ar: 'جَزَاكُمُ اللَّهُ خَيْرًا', id: 'Semoga Allah membalas kalian dengan kebaikan' },
    { ar: 'بَارَكَ اللَّهُ فِيكَ', id: 'Semoga Allah memberkahimu' },
    { ar: 'شُكْرًا جَزِيلًا', id: 'Terima kasih banyak' },
    { ar: 'عَفْوًا', id: 'Sama-sama / Maaf' },
    { ar: 'صَبَاحُ الْخَيْرِ', id: 'Selamat pagi' },
    { ar: 'مَسَاءُ الْخَيْرِ', id: 'Selamat sore / malam' },
    { ar: 'كَيْفَ حَالُكَ؟', id: 'Bagaimana kabarmu?' },
    { ar: 'أَنَا بِخَيْرٍ وَالْحَمْدُ لِلَّهِ', id: 'Saya baik-baik saja, segala puji bagi Allah' },
    { ar: 'مَا اسْمُكَ؟', id: 'Siapa namamu?' },
    { ar: 'اِسْمِي', id: 'Nama saya' },
    { ar: 'أَنَا طَالِبُ عِلْمٍ', id: 'Saya seorang penuntut ilmu' },
    { ar: 'أَنَا أَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ', id: 'Saya sedang belajar bahasa Arab' },
    { ar: 'سُبْحَانَ اللَّهِ', id: 'Maha Suci Allah' },
    { ar: 'الْحَمْدُ لِلَّهِ', id: 'Segala puji bagi Allah' },
    { ar: 'اللَّهُ أَكْبَرُ', id: 'Allah Maha Besar' },
    { ar: 'إِنْ شَاءَ اللَّهُ', id: 'Jika Allah menghendaki' },
    { ar: 'مَا شَاءَ اللَّهُ', id: 'Atas kehendak Allah (sungguh menakjubkan)' },
    { ar: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ', id: 'Aku memohon ampun kepada Allah Yang Maha Agung' },
    { ar: 'أَيْنَ الْمَكْتَبَةُ؟', id: 'Di mana perpustakaan?' },
    { ar: 'أَيْنَ الْمَسْجِدُ؟', id: 'Di mana masjid?' },
    { ar: 'كَمِ السَّاعَةُ الْآنَ؟', id: 'Jam berapa sekarang?' },
    { ar: 'أُرِيدُ أَنْ أَقْرَأَ الْكِتَابَ', id: 'Saya ingin membaca buku' },
    { ar: 'هٰذَا الْكِتَابُ مُفِيدٌ جِدًّا', id: 'Buku ini sangat bermanfaat' },
    { ar: 'الْوَقْتُ كَالسَّيْفِ', id: 'Waktu itu bagaikan pedang' },
    { ar: 'الْعِلْمُ نُورٌ', id: 'Ilmu itu adalah cahaya' },
    { ar: 'مَعَ السَّلَامَةِ', id: 'Semoga selamat sampai tujuan / Selamat tinggal' },
    { ar: 'إِلَى اللِّقَاءِ', id: 'Sampai jumpa lagi' },
    { ar: 'مِنْ فَضْلِكَ', id: 'Tolong / Silakan' },
    { ar: 'لَا أَفْهَمُ', id: 'Saya tidak paham' },
    { ar: 'هَلْ يُمْكِنُكَ مُسَاعَدَتِي؟', id: 'Bisakah kamu membantuku?' },
    { ar: 'نَحْنُ نَبْحَثُ عَنِ الْحَقِّ', id: 'Kami sedang mencari kebenaran' },
    { ar: 'الْقِرَاءَةُ مِفْتَاحُ الْعِلْمِ', id: 'Membaca adalah kunci ilmu' }
  ];

  // Kosakata Arab -> Indonesia (bentuk dasar & umum)
  const AR_TO_ID = {
    'انا': 'saya',
    'نحن': 'kami / kita',
    'انت': 'kamu',
    'انتم': 'kalian',
    'هو': 'dia (lk)',
    'هي': 'dia (pr)',
    'هم': 'mereka',
    'هذا': 'ini',
    'هذه': 'ini',
    'ذلك': 'itu',
    'تلك': 'itu',
    'هنا': 'di sini',
    'هناك': 'di sana',
    'في': 'di / dalam',
    'من': 'dari / siapa',
    'الي': 'ke / kepada',
    'علي': 'di atas / atas',
    'عن': 'tentang / dari',
    'مع': 'bersama / dengan',
    'بين': 'di antara',
    'عند': 'di sisi / memiliki',
    'بعد': 'setelah',
    'قبل': 'sebelum',
    'تحت': 'di bawah',
    'فوق': 'di atas',
    'امام': 'di depan',
    'خلف': 'di belakang',
    'و': 'dan',
    'او': 'atau',
    'ثم': 'kemudian',
    'لكن': 'tetapi',
    'لان': 'karena',
    'اذا': 'jika / apabila',
    'ان': 'sesungguhnya / bahwa',
    'لا': 'tidak / jangan',
    'نعم': 'ya',
    'ما': 'apa / tidak',
    'ماذا': 'apa',
    'اين': 'di mana',
    'متي': 'kapan',
    'كيف': 'bagaimana',
    'لماذا': 'mengapa',
    'كم': 'berapa',
    'هل': 'apakah',
    'كل': 'setiap / semua',
    'بعض': 'sebagian',
    'جدا': 'sangat',
    'فقط': 'hanya',
    'ايضا': 'juga',
    'الان': 'sekarang',
    'اليوم': 'hari ini',
    'غدا': 'besok',
    'امس': 'kemarin',
    'صباح': 'pagi',
    'مساء': 'sore / malam',
    'ليل': 'malam',
    'نهار': 'siang',
    'وقت': 'waktu',
    'ساعة': 'jam',
    'يوم': 'hari',
    'اسبوع': 'minggu',
    'شهر': 'bulan',
    'سنة': 'tahun',
    'الله': 'Allah',
    'رب': 'Tuhan / Pemelihara',
    'رسول': 'utusan / rasul',
    'نبي': 'nabi',
    'قران': 'Al-Quran',
    'حديث': 'hadis / baru',
    'فقه': 'fikih / pemahaman',
    'تفسير': 'tafsir',
    'علم': 'ilmu / pengetahuan',
    'علماء': 'para ulama / ilmuwan',
    'عالم': 'ulama / ahli ilmu / dunia',
    'معرفة': 'pengetahuan',
    'حكمة': 'hikmah / kebijaksanaan',
    'فهم': 'pemahaman / memahami',
    'عقل': 'akal',
    'قلب': 'hati',
    'روح': 'ruh / jiwa',
    'نفس': 'diri / jiwa',
    'كتاب': 'buku / kitab',
    'كتب': 'buku-buku / menulis',
    'قلم': 'pena',
    'ورقة': 'kertas',
    'دفتر': 'buku catatan',
    'مكتبة': 'perpustakaan',
    'مدرسة': 'sekolah',
    'جامعة': 'universitas',
    'معهد': 'pondok / institut',
    'فصل': 'kelas / pasal',
    'درس': 'pelajaran / belajar',
    'استاذ': 'guru / ustadz',
    'معلم': 'pengajar / guru',
    'طالب': 'pelajar / mahasiswa',
    'طلاب': 'para pelajar',
    'تلميذ': 'murid',
    'سؤال': 'pertanyaan',
    'جواب': 'jawaban',
    'بحث': 'penelitian / membahas',
    'قراءة': 'bacaan / membaca',
    'كتابة': 'tulisan / menulis',
    'ترجمة': 'terjemahan',
    'لغة': 'bahasa',
    'عربي': 'Arab',
    'عربية': 'Arab',
    'اندونيسي': 'Indonesia',
    'اندونيسيا': 'Indonesia',
    'كلمة': 'kata',
    'جملة': 'kalimat',
    'معني': 'makna / arti',
    'اسم': 'nama / kata benda',
    'فعل': 'kata kerja / perbuatan',
    'حرف': 'huruf',
    'قرا': 'membaca',
    'يقرا': 'sedang membaca',
    'اقرا': 'bacalah / saya membaca',
    'كتب': 'menulis',
    'يكتب': 'sedang menulis',
    'فهم': 'memahami',
    'يفهم': 'sedang memahami',
    'افهم': 'saya memahami',
    'علم': 'mengetahui',
    'يعلم': 'mengetahui',
    'تعلم': 'belajar',
    'يتعلم': 'sedang belajar',
    'اتعلم': 'saya belajar',
    'ذهب': 'pergi',
    'يذهب': 'sedang pergi',
    'اذهب': 'saya pergi',
    'جاء': 'datang',
    'ياتي': 'datang',
    'رجع': 'pulang / kembali',
    'يرجع': 'kembali',
    'جلس': 'duduk',
    'يجلس': 'sedang duduk',
    'قال': 'berkata',
    'يقول': 'berkata',
    'سال': 'bertanya',
    'يسال': 'bertanya',
    'اجاب': 'menjawab',
    'يجيب': 'menjawab',
    'اراد': 'menginginkan',
    'يريد': 'ingin',
    'اريد': 'saya ingin',
    'احب': 'mencintai / menyukai',
    'يحب': 'mencintai',
    'عمل': 'bekerja / amal',
    'يعمل': 'bekerja',
    'نفع': 'bermanfaat',
    'مفيد': 'bermanfaat',
    'صحيح': 'benar / sahih',
    'خطا': 'salah',
    'كبير': 'besar',
    'صغير': 'kecil',
    'جديد': 'baru',
    'قديم': 'lama / klasik',
    'جميل': 'indah / bagus',
    'طيب': 'baik',
    'حسن': 'baik / indah',
    'خير': 'kebaikan / lebih baik',
    'شر': 'keburukan',
    'سهل': 'mudah',
    'صعب': 'sulit',
    'سريع': 'cepat',
    'بطيء': 'lambat',
    'كثير': 'banyak',
    'قليل': 'sedikit',
    'بيت': 'rumah',
    'مسجد': 'masjid',
    'مدينة': 'kota',
    'طريق': 'jalan',
    'باب': 'pintu / bab',
    'ماء': 'air',
    'طعام': 'makanan',
    'خبز': 'roti',
    'شخص': 'orang',
    'رجل': 'laki-laki',
    'امراة': 'perempuan',
    'اب': 'ayah',
    'ام': 'ibu',
    'اخ': 'saudara (lk)',
    'اخت': 'saudari (pr)',
    'صديق': 'teman',
    'حق': 'kebenaran / hak',
    'باطل': 'kebatilan',
    'نور': 'cahaya',
    'ظلام': 'kegelapan',
    'سلام': 'kedamaian / keselamatan',
    'رحمة': 'rahmat / kasih sayang',
    'بركة': 'keberkahan',
    'حياة': 'kehidupan',
    'موت': 'kematian',
    'دنيا': 'dunia',
    'اخرة': 'akhirat',
    'جنة': 'surga',
    'شكر': 'syukur / terima kasih',
    'صبر': 'sabar',
    'صدق': 'jujur / benar',
    'امانة': 'amanah',
    'عمل': 'amal / pekerjaan',
    'نية': 'niat',
    'دعاء': 'doa',
    'صلاة': 'salat',
    'صوم': 'puasa',
    'زكاة': 'zakat',
    'حج': 'haji',
    'مسلم': 'muslim',
    'مؤمن': 'mukmin',
    'انسان': 'manusia',
    'ناس': 'manusia / orang-orang'
  };

  // Kosakata Indonesia -> Arab (disertai harakat jelas!)
  const ID_TO_AR = {
    'saya': 'أَنَا',
    'aku': 'أَنَا',
    'kami': 'نَحْنُ',
    'kita': 'نَحْنُ',
    'kamu': 'أَنْتَ',
    'anda': 'أَنْتَ',
    'kalian': 'أَنْتُمْ',
    'dia': 'هُوَ',
    'mereka': 'هُمْ',
    'ini': 'هٰذَا',
    'itu': 'ذٰلِكَ',
    'di sini': 'هُنَا',
    'di sana': 'هُنَاكَ',
    'di': 'فِي',
    'dalam': 'فِي',
    'dari': 'مِنْ',
    'ke': 'إِلَى',
    'kepada': 'إِلَى',
    'di atas': 'عَلَى',
    'atas': 'عَلَى',
    'tentang': 'عَنْ',
    'dengan': 'مَعَ',
    'bersama': 'مَعَ',
    'untuk': 'لِـ',
    'dan': 'وَ',
    'atau': 'أَوْ',
    'tetapi': 'لٰكِنَّ',
    'tapi': 'لٰكِنَّ',
    'karena': 'لِأَنَّ',
    'jika': 'إِذَا',
    'kalau': 'إِذَا',
    'tidak': 'لَا',
    'bukan': 'لَيْسَ',
    'ya': 'نَعَمْ',
    'iya': 'نَعَمْ',
    'apa': 'مَاذَا',
    'siapa': 'مَنْ',
    'di mana': 'أَيْنَ',
    'dimana': 'أَيْنَ',
    'kapan': 'مَتَى',
    'bagaimana': 'كَيْفَ',
    'mengapa': 'لِمَاذَا',
    'kenapa': 'لِمَاذَا',
    'berapa': 'كَمْ',
    'apakah': 'هَلْ',
    'semua': 'كُلُّ',
    'setiap': 'كُلُّ',
    'sangat': 'جِدًّا',
    'juga': 'أَيْضًا',
    'hanya': 'فَقَطْ',
    'sekarang': 'الْآنَ',
    'hari ini': 'الْيَوْمَ',
    'besok': 'غَدًا',
    'kemarin': 'أَمْسِ',
    'pagi': 'صَبَاحٌ',
    'sore': 'مَسَاءٌ',
    'malam': 'لَيْلٌ',
    'waktu': 'وَقْتٌ',
    'hari': 'يَوْمٌ',
    'ilmu': 'الْعِلْمُ',
    'pengetahuan': 'الْمَعْرِفَةُ',
    'belajar': 'أَتَعَلَّمُ',
    'mengajar': 'يُعَلِّمُ',
    'membaca': 'يَقْرَأُ',
    'baca': 'اِقْرَأْ',
    'menulis': 'يَكْتُبُ',
    'tulis': 'اُكْتُبْ',
    'memahami': 'يَفْهَمُ',
    'paham': 'فَهِمَ',
    'ingin': 'أُرِيدُ',
    'mau': 'أُرِيدُ',
    'pergi': 'يَذْهَبُ',
    'datang': 'جَاءَ',
    'pulang': 'رَجَعَ',
    'duduk': 'يَجْلِسُ',
    'berkata': 'قَالَ',
    'bertanya': 'يَسْأَلُ',
    'menjawab': 'يُجِيبُ',
    'mencari': 'يَبْحَثُ',
    'buku': 'كِتَابٌ',
    'kitab': 'كِتَابٌ',
    'pena': 'قَلَمٌ',
    'kertas': 'وَرَقَةٌ',
    'perpustakaan': 'مَكْتَبَةٌ',
    'sekolah': 'مَدْرَسَةٌ',
    'universitas': 'جَامِعَةٌ',
    'guru': 'أُسْتَاذٌ',
    'ustadz': 'أُسْتَاذٌ',
    'murid': 'طَالِبٌ',
    'pelajar': 'طَالِبٌ',
    'mahasiswa': 'طَالِبٌ',
    'pelajaran': 'دَرْسٌ',
    'pertanyaan': 'سُؤَالٌ',
    'jawaban': 'جَوَابٌ',
    'bahasa': 'لُغَةٌ',
    'arab': 'الْعَرَبِيَّةُ',
    'indonesia': 'إِنْدُونِيسِيَا',
    'kata': 'كَلِمَةٌ',
    'kalimat': 'جُمْلَةٌ',
    'arti': 'مَعْنًى',
    'makna': 'مَعْنًى',
    'terjemahan': 'تَرْجَمَةٌ',
    'nama': 'اِسْمٌ',
    'rumah': 'بَيْتٌ',
    'masjid': 'مَسْجِدٌ',
    'jalan': 'طَرِيقٌ',
    'air': 'مَاءٌ',
    'makanan': 'طَعَامٌ',
    'teman': 'صَدِيقٌ',
    'ayah': 'أَبٌ',
    'ibu': 'أُمٌّ',
    'saudara': 'أَخٌ',
    'baik': 'طَيِّبٌ',
    'bagus': 'جَمِيلٌ',
    'indah': 'جَمِيلٌ',
    'besar': 'كَبِيرٌ',
    'kecil': 'صَغِيرٌ',
    'baru': 'جَدِيدٌ',
    'lama': 'قَدِيمٌ',
    'mudah': 'سَهْلٌ',
    'sulit': 'صَعْبٌ',
    'cepat': 'سَرِيعٌ',
    'lambat': 'بَطِيءٌ',
    'banyak': 'كَثِيرٌ',
    'sedikit': 'قَلِيلٌ',
    'benar': 'صَحِيحٌ',
    'salah': 'خَطَأٌ',
    'bermanfaat': 'مُفِيدٌ',
    'kebenaran': 'الْحَقُّ',
    'cahaya': 'نُورٌ',
    'kebaikan': 'خَيْرٌ',
    'doa': 'دُعَاءٌ',
    'salat': 'صَلَاةٌ',
    'sabar': 'صَبْرٌ',
    'syukur': 'شُكْرٌ',
    'sedang': '',
    'akan': 'سَـ',
    'sudah': 'قَدْ',
    'telah': 'قَدْ'
  };

  // Bangun index frasa ternormalisasi untuk pencocokan cepat O(1)
  var PHRASE_AR_MAP = {};
  var PHRASE_ID_MAP = {};
  PHRASES.forEach(function (p) {
    PHRASE_AR_MAP[normalizeArabic(p.ar)] = p.id;
    PHRASE_ID_MAP[normalizeIndo(p.id)] = p.ar;
  });

  function startsWithStr(str, prefix) {
    return str.indexOf(prefix) === 0;
  }

  function lookupArabicWord(word) {
    var norm = normalizeArabic(word);
    if (!norm) return '';
    if (Object.prototype.hasOwnProperty.call(AR_TO_ID, norm)) return AR_TO_ID[norm];

    // Coba lepas awalan umum Arab: ال، و، ف، ب، ل، ك
    var prefixes = ['وال', 'بال', 'فال', 'كال', 'لل', 'ال', 'و', 'ف', 'ب', 'ل', 'ك'];
    for (var i = 0; i < prefixes.length; i++) {
      var p = prefixes[i];
      if (startsWithStr(norm, p) && norm.length - p.length >= 2) {
        var stem = norm.slice(p.length);
        if (Object.prototype.hasOwnProperty.call(AR_TO_ID, stem)) {
          var prefixMeaning =
            startsWithStr(p, 'و') ? 'dan ' :
            startsWithStr(p, 'ب') ? 'dengan ' :
            startsWithStr(p, 'ل') ? 'untuk ' :
            startsWithStr(p, 'ك') ? 'seperti ' : '';
          return prefixMeaning + AR_TO_ID[stem];
        }
      }
    }
    return null;
  }

  function translateOffline(text, fromLang, toLang) {
    var trimmed = (text || '').trim();
    if (!trimmed) return { text: '', mode: 'empty', matched: 0, total: 0 };

    if (fromLang === 'ar' && toLang === 'id') {
      var normFull = normalizeArabic(trimmed);
      if (Object.prototype.hasOwnProperty.call(PHRASE_AR_MAP, normFull)) {
        return { text: PHRASE_AR_MAP[normFull], mode: 'offline-phrase', matched: 1, total: 1 };
      }
      var tokens = trimmed.split(/\s+/);
      var matched = 0;
      var out = tokens.map(function (tok) {
        var clean = tok.replace(/[،؛؟.!?,;:()«»"']/g, '');
        var found = lookupArabicWord(clean);
        if (found) {
          matched++;
          return found.split(' / ')[0];
        }
        return tok;
      });
      return {
        text: out.join(' '),
        mode: matched > 0 ? 'offline-word' : 'offline-unmatched',
        matched: matched,
        total: tokens.length
      };
    }

    if (fromLang === 'id' && toLang === 'ar') {
      var normFullId = normalizeIndo(trimmed);
      if (Object.prototype.hasOwnProperty.call(PHRASE_ID_MAP, normFullId)) {
        return { text: PHRASE_ID_MAP[normFullId], mode: 'offline-phrase', matched: 1, total: 1 };
      }

      // Cek frasa dua kata (bigram) terlebih dahulu, lalu kata tunggal
      var words = normFullId.split(/\s+/).filter(Boolean);
      var outAr = [];
      var matchedId = 0;
      for (var i = 0; i < words.length; i++) {
        if (i + 1 < words.length) {
          var bi = words[i] + ' ' + words[i + 1];
          if (Object.prototype.hasOwnProperty.call(ID_TO_AR, bi)) {
            if (ID_TO_AR[bi]) outAr.push(ID_TO_AR[bi]);
            matchedId += 2;
            i++;
            continue;
          }
        }
        var w = words[i];
        if (Object.prototype.hasOwnProperty.call(ID_TO_AR, w)) {
          if (ID_TO_AR[w]) outAr.push(ID_TO_AR[w]);
          matchedId++;
        } else {
          outAr.push(w);
        }
      }
      return {
        text: outAr.join(' '),
        mode: matchedId > 0 ? 'offline-word' : 'offline-unmatched',
        matched: matchedId,
        total: words.length
      };
    }

    return { text: trimmed, mode: 'offline-unmatched', matched: 0, total: 1 };
  }

  // Contoh kalimat siap pakai untuk penggiat ilmu
  var SAMPLE_PHRASES = [
    {
      label: 'Keutamaan Ilmu',
      ar: 'طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ',
      id: 'Menuntut ilmu adalah kewajiban bagi setiap muslim'
    },
    {
      label: 'Doa Tambah Ilmu',
      ar: 'رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا',
      id: 'Ya Tuhanku, tambahkanlah kepadaku ilmu dan karuniakanlah kepadaku pemahaman'
    },
    {
      label: 'Salam Lengkap',
      ar: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
      id: 'Semoga keselamatan, rahmat Allah, dan keberkahan-Nya tercurah kepada kalian'
    },
    {
      label: 'Belajar Bahasa',
      ar: 'أَنَا أَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ بِحَمَاسٍ',
      id: 'Saya sedang belajar bahasa Arab dengan penuh semangat'
    },
    {
      label: 'Kalimat Indonesia',
      ar: 'أُرِيدُ أَنْ أَقْرَأَ كِتَابَ الْفِقْهِ فِي الْمَكْتَبَةِ الْيَوْمَ',
      id: 'Saya ingin membaca kitab fikih di perpustakaan hari ini'
    }
  ];

  global.IlmuDict = {
    stripHarakat: stripHarakat,
    normalizeArabic: normalizeArabic,
    translateOffline: translateOffline,
    SAMPLE_PHRASES: SAMPLE_PHRASES
  };
})(window);
