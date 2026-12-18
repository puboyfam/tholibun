/**
 * Mesin Analisis Kata Dasar (Isim Mufrad), Isim Mutsanna, dan Isim Jama'
 * Untuk Mutarjim Ilmu (Versi Web1) — Penjelasan Nahwu & Sharaf Praktis
 */
(function (global) {
  'use strict';

  var ALL_HARAKAT = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  function stripHarakat(s) {
    return (s || '').replace(ALL_HARAKAT, '').trim();
  }

  function normKey(s) {
    return stripHarakat(s)
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .trim();
  }

  function removeTanwinForAl(arWithHarakat) {
    if (!arWithHarakat) return '';
    return arWithHarakat
      .replace(/\u064C/g, '\u064F') // ٌ -> ُ
      .replace(/\u064D/g, '\u0650') // ٍ -> ِ
      .replace(/\u064B\u0627?$/g, '\u064E'); // ً / ًا -> َ
  }

  // Kosakata Non-Isim (Harf & Fi'il umum) agar tidak salah dianalisis sebagai Isim
  var PARTICLES = {
    'في': { ar: 'فِي', meaning: 'di / di dalam', kind: 'Harf Jar (Kata Depan)' },
    'من': { ar: 'مِنْ', meaning: 'dari', kind: 'Harf Jar (Kata Depan)' },
    'الي': { ar: 'إِلَى', meaning: 'ke / kepada', kind: 'Harf Jar (Kata Depan)' },
    'علي': { ar: 'عَلَى', meaning: 'di atas / atas', kind: 'Harf Jar (Kata Depan)' },
    'عن': { ar: 'عَنْ', meaning: 'tentang / dari', kind: 'Harf Jar (Kata Depan)' },
    'مع': { ar: 'مَعَ', meaning: 'bersama / dengan', kind: 'Zharaf / Kata Penghubung' },
    'بين': { ar: 'بَيْنَ', meaning: 'di antara', kind: 'Zharaf (Kata Keterangan Tempat)' },
    'عند': { ar: 'عِنْدَ', meaning: 'di sisi / memiliki', kind: 'Zharaf' },
    'بعد': { ar: 'بَعْدَ', meaning: 'setelah', kind: 'Zharaf Zaman' },
    'قبل': { ar: 'قَبْلَ', meaning: 'sebelum', kind: 'Zharaf Zaman' },
    'تحت': { ar: 'تَحْتَ', meaning: 'di bawah', kind: 'Zharaf Makan' },
    'فوق': { ar: 'فَوْقَ', meaning: 'di atas', kind: 'Zharaf Makan' },
    'امام': { ar: 'أَمَامَ', meaning: 'di depan', kind: 'Zharaf Makan' },
    'خلف': { ar: 'خَلْفَ', meaning: 'di belakang', kind: 'Zharaf Makan' },
    'و': { ar: 'وَ', meaning: 'dan', kind: 'Harf Athaf (Kata Sambung)' },
    'او': { ar: 'أَوْ', meaning: 'atau', kind: 'Harf Athaf (Kata Sambung)' },
    'ثم': { ar: 'ثُمَّ', meaning: 'kemudian', kind: 'Harf Athaf (Kata Sambung)' },
    'لكن': { ar: 'لٰكِنَّ', meaning: 'tetapi', kind: 'Harf Istidrak' },
    'لان': { ar: 'لِأَنَّ', meaning: 'karena', kind: 'Harf Ta\'lil' },
    'اذا': { ar: 'إِذَا', meaning: 'apabila / jika', kind: 'Syarat' },
    'ان': { ar: 'إِنَّ / أَنْ', meaning: 'sesungguhnya / bahwa', kind: 'Harf Taukid / Mashdariyah' },
    'لا': { ar: 'لَا', meaning: 'tidak / jangan', kind: 'Harf Nafi / Nahi' },
    'نعم': { ar: 'نَعَمْ', meaning: 'ya', kind: 'Harf Jawab' },
    'ما': { ar: 'مَا', meaning: 'apa / tidak', kind: 'Istifham / Nafi' },
    'ماذا': { ar: 'مَاذَا', meaning: 'apa', kind: 'Isim Istifham (Kata Tanya)' },
    'اين': { ar: 'أَيْنَ', meaning: 'di mana', kind: 'Isim Istifham (Kata Tanya)' },
    'متي': { ar: 'مَتَى', meaning: 'kapan', kind: 'Isim Istifham (Kata Tanya)' },
    'كيف': { ar: 'كَيْفَ', meaning: 'bagaimana', kind: 'Isim Istifham (Kata Tanya)' },
    'لماذا': { ar: 'لِمَاذَا', meaning: 'mengapa', kind: 'Isim Istifham (Kata Tanya)' },
    'كم': { ar: 'كَمْ', meaning: 'berapa', kind: 'Isim Istifham (Kata Tanya)' },
    'هل': { ar: 'هَلْ', meaning: 'apakah', kind: 'Harf Istifham (Kata Tanya)' },
    'كل': { ar: 'كُلُّ', meaning: 'setiap / semua', kind: 'Isim (Kata Cakup Umum)' },
    'بعض': { ar: 'بَعْضُ', meaning: 'sebagian', kind: 'Isim' },
    'جدا': { ar: 'جِدًّا', meaning: 'sangat', kind: 'Keterangan Penguat' },
    'فقط': { ar: 'فَقَطْ', meaning: 'hanya', kind: 'Kata Keterangan' },
    'ايضا': { ar: 'أَيْضًا', meaning: 'juga', kind: 'Kata Keterangan' },
    'الان': { ar: 'الْآنَ', meaning: 'sekarang', kind: 'Zharaf Zaman' },
    'غدا': { ar: 'غَدًا', meaning: 'besok', kind: 'Zharaf Zaman' },
    'امس': { ar: 'أَمْسِ', meaning: 'kemarin', kind: 'Zharaf Zaman' },
    'انا': { ar: 'أَنَا', meaning: 'saya', kind: 'Dhomir (Kata Ganti Orang I)' },
    'نحن': { ar: 'نَحْنُ', meaning: 'kami / kita', kind: 'Dhomir (Kata Ganti Jamak)' },
    'انت': { ar: 'أَنْتَ / أَنْتِ', meaning: 'kamu', kind: 'Dhomir (Kata Ganti Orang II)' },
    'انتم': { ar: 'أَنْتُمْ', meaning: 'kalian', kind: 'Dhomir (Kata Ganti Jamak)' },
    'هو': { ar: 'هُوَ', meaning: 'dia (laki-laki)', kind: 'Dhomir (Kata Ganti Tunggal)' },
    'هي': { ar: 'هِيَ', meaning: 'dia (perempuan)', kind: 'Dhomir (Kata Ganti Tunggal)' },
    'هم': { ar: 'هُمْ', meaning: 'mereka', kind: 'Dhomir (Kata Ganti Jamak)' },
    'هذا': { ar: 'هٰذَا', meaning: 'ini (lk)', kind: 'Isim Isyarah (Kata Tunjuk)' },
    'هذه': { ar: 'هٰذِهِ', meaning: 'ini (pr)', kind: 'Isim Isyarah (Kata Tunjuk)' },
    'ذلك': { ar: 'ذٰلِكَ', meaning: 'itu (lk)', kind: 'Isim Isyarah (Kata Tunjuk)' },
    'تلك': { ar: 'تِلْكَ', meaning: 'itu (pr)', kind: 'Isim Isyarah (Kata Tunjuk)' }
  };

  var VERBS = {
    'قرا': { ar: 'قَرَأَ', meaning: 'telah membaca', kind: 'Fi\'il Madhi (Kata Kerja Lampau)' },
    'يقرا': { ar: 'يَقْرَأُ', meaning: 'sedang/akan membaca', kind: 'Fi\'il Mudhari\' (Kata Kerja Sekarang)' },
    'اقرا': { ar: 'اِقْرَأْ / أَقْرَأُ', meaning: 'bacalah / saya membaca', kind: 'Fi\'il Amr / Mudhari\'' },
    'كتب': { ar: 'كَتَبَ', meaning: 'telah menulis', kind: 'Fi\'il Madhi' },
    'يكتب': { ar: 'يَكْتُبُ', meaning: 'sedang/akan menulis', kind: 'Fi\'il Mudhari\'' },
    'فهم': { ar: 'فَهِمَ', meaning: 'telah memahami', kind: 'Fi\'il Madhi' },
    'يفهم': { ar: 'يَفْهَمُ', meaning: 'sedang/akan memahami', kind: 'Fi\'il Mudhari\'' },
    'افهم': { ar: 'أَفْهَمُ', meaning: 'saya memahami', kind: 'Fi\'il Mudhari\'' },
    'علم': { ar: 'عَلِمَ', meaning: 'telah mengetahui', kind: 'Fi\'il Madhi' },
    'يعلم': { ar: 'يَعْلَمُ', meaning: 'mengetahui', kind: 'Fi\'il Mudhari\'' },
    'تعلم': { ar: 'تَعَلَّمَ', meaning: 'telah belajar', kind: 'Fi\'il Madhi' },
    'يتعلم': { ar: 'يَتَعَلَّمُ', meaning: 'sedang belajar', kind: 'Fi\'il Mudhari\'' },
    'اتعلم': { ar: 'أَتَعَلَّمُ', meaning: 'saya sedang belajar', kind: 'Fi\'il Mudhari\'' },
    'ذهب': { ar: 'ذَهَبَ', meaning: 'telah pergi', kind: 'Fi\'il Madhi' },
    'يذهب': { ar: 'يَذْهَبُ', meaning: 'sedang/akan pergi', kind: 'Fi\'il Mudhari\'' },
    'اذهب': { ar: 'أَذْهَبُ', meaning: 'saya pergi', kind: 'Fi\'il Mudhari\'' },
    'جاء': { ar: 'جَاءَ', meaning: 'telah datang', kind: 'Fi\'il Madhi' },
    'ياتي': { ar: 'يَأْتِي', meaning: 'datang', kind: 'Fi\'il Mudhari\'' },
    'رجع': { ar: 'رَجَعَ', meaning: 'telah pulang/kembali', kind: 'Fi\'il Madhi' },
    'يرجع': { ar: 'يَرْجِعُ', meaning: 'kembali', kind: 'Fi\'il Mudhari\'' },
    'جلس': { ar: 'جَلَسَ', meaning: 'telah duduk', kind: 'Fi\'il Madhi' },
    'يجلس': { ar: 'يَجْلِسُ', meaning: 'sedang duduk', kind: 'Fi\'il Mudhari\'' },
    'قال': { ar: 'قَالَ', meaning: 'telah berkata', kind: 'Fi\'il Madhi' },
    'يقول': { ar: 'يَقُولُ', meaning: 'berkata', kind: 'Fi\'il Mudhari\'' },
    'سال': { ar: 'سَأَلَ', meaning: 'telah bertanya', kind: 'Fi\'il Madhi' },
    'يسال': { ar: 'يَسْأَلُ', meaning: 'bertanya', kind: 'Fi\'il Mudhari\'' },
    'اجاب': { ar: 'أَجَابَ', meaning: 'telah menjawab', kind: 'Fi\'il Madhi' },
    'يجيب': { ar: 'يُجِيبُ', meaning: 'menjawab', kind: 'Fi\'il Mudhari\'' },
    'اراد': { ar: 'أَرَادَ', meaning: 'menginginkan', kind: 'Fi\'il Madhi' },
    'يريد': { ar: 'يُرِيدُ', meaning: 'ingin', kind: 'Fi\'il Mudhari\'' },
    'اريد': { ar: 'أُرِيدُ', meaning: 'saya ingin', kind: 'Fi\'il Mudhari\'' },
    'احب': { ar: 'أَحَبَّ / أُحِبُّ', meaning: 'mencintai / menyukai', kind: 'Fi\'il' },
    'يحب': { ar: 'يُحِبُّ', meaning: 'mencintai / menyukai', kind: 'Fi\'il Mudhari\'' },
    'يعمل': { ar: 'يَعْمَلُ', meaning: 'bekerja / beramal', kind: 'Fi\'il Mudhari\'' },
    'يبحث': { ar: 'يَبْحَثُ', meaning: 'sedang mencari/meneliti', kind: 'Fi\'il Mudhari\'' },
    'نبحث': { ar: 'نَبْحَثُ', meaning: 'kami mencari/meneliti', kind: 'Fi\'il Mudhari\'' },
    'زدني': { ar: 'زِدْنِي', meaning: 'tambahkanlah kepadaku', kind: 'Fi\'il Amr + Dhomir' },
    'ارزقني': { ar: 'ارْزُقْنِي', meaning: 'karuniakanlah kepadaku', kind: 'Fi\'il Amr + Dhomir' },
    'سلك': { ar: 'سَلَكَ', meaning: 'menempuh', kind: 'Fi\'il Madhi' },
    'يلتمس': { ar: 'يَلْتَمِسُ', meaning: 'mencari dengan sungguh-sungguh', kind: 'Fi\'il Mudhari\'' },
    'بارك': { ar: 'بَارَكَ', meaning: 'memberkahi', kind: 'Fi\'il Madhi' },
    'جزاك': { ar: 'جَزَاكَ', meaning: 'membalasmu', kind: 'Fi\'il Madhi + Dhomir' },
    'يجوز': { ar: 'يَجُوزُ', meaning: 'boleh', kind: 'Fi\'il Mudhari\'' }
  };

  /**
   * Leksikon Isim Lengkap: Mufrad, Mutsanna, dan Jama' (Taksir / Mudzakkar Salim / Mu'annats Salim)
   */
  var NOUNS = [
    { mufrad: 'كِتَابٌ', meaning: 'buku / kitab', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'كُتُبٌ', jamaManshub: 'كُتُبًا' },
    { mufrad: 'قَلَمٌ', meaning: 'pena / pulpen', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَقْلَامٌ', jamaManshub: 'أَقْلَامًا' },
    { mufrad: 'وَرَقَةٌ', meaning: 'kertas / lembar', gender: 'f', jamaType: 'Jama\' Taksir / Mu\'annats Salim', jamaMarfu: 'أَوْرَاقٌ', jamaManshub: 'أَوْرَاقًا', altJama: 'وَرَقَاتٌ' },
    { mufrad: 'دَفْتَرٌ', meaning: 'buku catatan', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'دَفَاتِرُ', jamaManshub: 'دَفَاتِرَ' },
    { mufrad: 'مَكْتَبَةٌ', meaning: 'perpustakaan', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'مَكْتَبَاتٌ', jamaManshub: 'مَكْتَبَاتٍ' },
    { mufrad: 'مَدْرَسَةٌ', meaning: 'sekolah', gender: 'f', jamaType: 'Jama\' Taksir', jamaMarfu: 'مَدَارِسُ', jamaManshub: 'مَدَارِسَ' },
    { mufrad: 'جَامِعَةٌ', meaning: 'universitas', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'جَامِعَاتٌ', jamaManshub: 'جَامِعَاتٍ' },
    { mufrad: 'مَعْهَدٌ', meaning: 'pondok / institut', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'مَعَاهِدُ', jamaManshub: 'مَعَاهِدَ' },
    { mufrad: 'فَصْلٌ', meaning: 'kelas / pasal', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'فُصُولٌ', jamaManshub: 'فُصُولًا' },
    { mufrad: 'دَرْسٌ', meaning: 'pelajaran', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'دُرُوسٌ', jamaManshub: 'دُرُوسًا' },
    { mufrad: 'عِلْمٌ', meaning: 'ilmu / pengetahuan', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'عُلُومٌ', jamaManshub: 'عُلُومًا' },
    { mufrad: 'عَالِمٌ', meaning: 'ulama / ilmuwan', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'عُلَمَاءُ', jamaManshub: 'عُلَمَاءَ', altJama: 'عَالِمُونَ' },
    { mufrad: 'عَالَمٌ', meaning: 'alam / dunia', gender: 'm', jamaType: 'Jama\' Mudzakkar (Mulhaq)', jamaMarfu: 'عَالَمُونَ', jamaManshub: 'عَالَمِينَ', altJama: 'عَوَالِمُ' },
    { mufrad: 'طَالِبٌ', meaning: 'pelajar / mahasiswa', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'طُلَّابٌ', jamaManshub: 'طُلَّابًا', altJama: 'طَلَبَةٌ' },
    { mufrad: 'طَالِبَةٌ', meaning: 'pelajar / mahasiswi', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'طَالِبَاتٌ', jamaManshub: 'طَالِبَاتٍ' },
    { mufrad: 'أُسْتَاذٌ', meaning: 'guru / ustadz', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَسَاتِذَةٌ', jamaManshub: 'أَسَاتِذَةً' },
    { mufrad: 'أُسْتَاذَةٌ', meaning: 'guru / ustadzah', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'أُسْتَاذَاتٌ', jamaManshub: 'أُسْتَاذَاتٍ' },
    { mufrad: 'مُعَلِّمٌ', meaning: 'pengajar / guru (lk)', gender: 'm', jamaType: 'Jama\' Mudzakkar Salim', jamaMarfu: 'مُعَلِّمُونَ', jamaManshub: 'مُعَلِّمِينَ' },
    { mufrad: 'مُعَلِّمَةٌ', meaning: 'pengajar / guru (pr)', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'مُعَلِّمَاتٌ', jamaManshub: 'مُعَلِّمَاتٍ' },
    { mufrad: 'تِلْمِيذٌ', meaning: 'murid (lk)', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'تَلَامِيذُ', jamaManshub: 'تَلَامِيذَ' },
    { mufrad: 'مُسْلِمٌ', meaning: 'orang Islam (lk)', gender: 'm', jamaType: 'Jama\' Mudzakkar Salim', jamaMarfu: 'مُسْلِمُونَ', jamaManshub: 'مُسْلِمِينَ' },
    { mufrad: 'مُسْلِمَةٌ', meaning: 'orang Islam (pr)', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'مُسْلِمَاتٌ', jamaManshub: 'مُسْلِمَاتٍ' },
    { mufrad: 'مُؤْمِنٌ', meaning: 'orang beriman (lk)', gender: 'm', jamaType: 'Jama\' Mudzakkar Salim', jamaMarfu: 'مُؤْمِنُونَ', jamaManshub: 'مُؤْمِنِينَ' },
    { mufrad: 'مُؤْمِنَةٌ', meaning: 'orang beriman (pr)', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'مُؤْمِنَاتٌ', jamaManshub: 'مُؤْمِنَاتٍ' },
    { mufrad: 'صَالِحٌ', meaning: 'orang saleh', gender: 'm', jamaType: 'Jama\' Mudzakkar Salim', jamaMarfu: 'صَالِحُونَ', jamaManshub: 'صَالِحِينَ' },
    { mufrad: 'مُتَعَلِّمٌ', meaning: 'orang yang belajar', gender: 'm', jamaType: 'Jama\' Mudzakkar Salim', jamaMarfu: 'مُتَعَلِّمُونَ', jamaManshub: 'مُتَعَلِّمِينَ' },
    { mufrad: 'حَدِيثٌ', meaning: 'hadis / perkataan', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَحَادِيثُ', jamaManshub: 'أَحَادِيثَ' },
    { mufrad: 'آيَةٌ', meaning: 'ayat / tanda', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'آيَاتٌ', jamaManshub: 'آيَاتٍ' },
    { mufrad: 'سُورَةٌ', meaning: 'surah Al-Quran', gender: 'f', jamaType: 'Jama\' Taksir', jamaMarfu: 'سُوَرٌ', jamaManshub: 'سُوَرًا' },
    { mufrad: 'فَقِيهٌ', meaning: 'ahli fikih', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'فُقَهَاءُ', jamaManshub: 'فُقَهَاءَ' },
    { mufrad: 'حِكْمَةٌ', meaning: 'hikmah / kebijaksanaan', gender: 'f', jamaType: 'Jama\' Taksir', jamaMarfu: 'حِكَمٌ', jamaManshub: 'حِكَمًا' },
    { mufrad: 'حَكِيمٌ', meaning: 'orang bijaksana', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'حُكَمَاءُ', jamaManshub: 'حُكَمَاءَ' },
    { mufrad: 'نَبِيٌّ', meaning: 'nabi', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَنْبِيَاءُ', jamaManshub: 'أَنْبِيَاءَ' },
    { mufrad: 'رَسُولٌ', meaning: 'rasul / utusan', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'رُسُلٌ', jamaManshub: 'رُسُلًا' },
    { mufrad: 'سُؤَالٌ', meaning: 'pertanyaan', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَسْئِلَةٌ', jamaManshub: 'أَسْئِلَةً' },
    { mufrad: 'جَوَابٌ', meaning: 'jawaban', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَجْوِبَةٌ', jamaManshub: 'أَجْوِبَةً' },
    { mufrad: 'بَحْثٌ', meaning: 'penelitian / kajian', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَبْحَاثٌ', jamaManshub: 'أَبْحَاثًا', altJama: 'بُحُوثٌ' },
    { mufrad: 'لُغَةٌ', meaning: 'bahasa', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'لُغَاتٌ', jamaManshub: 'لُغَاتٍ' },
    { mufrad: 'كَلِمَةٌ', meaning: 'kata', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'كَلِمَاتٌ', jamaManshub: 'كَلِمَاتٍ', altJama: 'كَلِمٌ' },
    { mufrad: 'جُمْلَةٌ', meaning: 'kalimat', gender: 'f', jamaType: 'Jama\' Taksir', jamaMarfu: 'جُمَلٌ', jamaManshub: 'جُمَلًا' },
    { mufrad: 'حَرْفٌ', meaning: 'huruf', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'حُرُوفٌ', jamaManshub: 'حُرُوفًا', altJama: 'أَحْرُفٌ' },
    { mufrad: 'اِسْمٌ', meaning: 'nama / kata benda', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَسْمَاءٌ', jamaManshub: 'أَسْمَاءً' },
    { mufrad: 'فِعْلٌ', meaning: 'perbuatan / kata kerja', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَفْعَالٌ', jamaManshub: 'أَفْعَالًا' },
    { mufrad: 'مَعْنًى', meaning: 'makna / arti', gender: 'm', jamaType: 'Jama\' Taksir (Manqush)', jamaMarfu: 'مَعَانٍ', jamaManshub: 'مَعَانِيَ' },
    { mufrad: 'مَسْجِدٌ', meaning: 'masjid', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'مَسَاجِدُ', jamaManshub: 'مَسَاجِدَ' },
    { mufrad: 'بَيْتٌ', meaning: 'rumah', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'بُيُوتٌ', jamaManshub: 'بُيُوتًا' },
    { mufrad: 'مَدِينَةٌ', meaning: 'kota', gender: 'f', jamaType: 'Jama\' Taksir', jamaMarfu: 'مُدُنٌ', jamaManshub: 'مُدُنًا' },
    { mufrad: 'طَرِيقٌ', meaning: 'jalan', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'طُرُقٌ', jamaManshub: 'طُرُقًا' },
    { mufrad: 'بَابٌ', meaning: 'pintu / bab', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَبْوَابٌ', jamaManshub: 'أَبْوَابًا' },
    { mufrad: 'قَلْبٌ', meaning: 'hati', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'قُلُوبٌ', jamaManshub: 'قُلُوبًا' },
    { mufrad: 'عَقْلٌ', meaning: 'akal', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'عُقُولٌ', jamaManshub: 'عُقُولًا' },
    { mufrad: 'رُوحٌ', meaning: 'ruh / jiwa', gender: 'f', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَرْوَاحٌ', jamaManshub: 'أَرْوَاحًا' },
    { mufrad: 'نَفْسٌ', meaning: 'diri / jiwa', gender: 'f', jamaType: 'Jama\' Taksir', jamaMarfu: 'نُفُوسٌ', jamaManshub: 'نُفُوسًا', altJama: 'أَنْفُسٌ' },
    { mufrad: 'نُورٌ', meaning: 'cahaya', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَنْوَارٌ', jamaManshub: 'أَنْوَارًا' },
    { mufrad: 'حَقٌّ', meaning: 'kebenaran / hak', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'حُقُوقٌ', jamaManshub: 'حُقُوقًا' },
    { mufrad: 'عَمَلٌ', meaning: 'amal / pekerjaan', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَعْمَالٌ', jamaManshub: 'أَعْمَالًا' },
    { mufrad: 'نِيَّةٌ', meaning: 'niat', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'نِيَّاتٌ', jamaManshub: 'نِيَّاتٍ', altJama: 'نَوَايَا' },
    { mufrad: 'دُعَاءٌ', meaning: 'doa', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَدْعِيَةٌ', jamaManshub: 'أَدْعِيَةً' },
    { mufrad: 'صَلَاةٌ', meaning: 'salat', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'صَلَوَاتٌ', jamaManshub: 'صَلَوَاتٍ' },
    { mufrad: 'رَجُلٌ', meaning: 'laki-laki', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'رِجَالٌ', jamaManshub: 'رِجَالًا' },
    { mufrad: 'اِمْرَأَةٌ', meaning: 'perempuan / wanita', gender: 'f', jamaType: 'Jama\' Taksir (dari akar lain)', jamaMarfu: 'نِسَاءٌ', jamaManshub: 'نِسَاءً', mutsannaMarfu: 'اِمْرَأَتَانِ', mutsannaManshub: 'اِمْرَأَتَيْنِ' },
    { mufrad: 'وَلَدٌ', meaning: 'anak', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَوْلَادٌ', jamaManshub: 'أَوْلَادًا' },
    { mufrad: 'أَبٌ', meaning: 'ayah', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'آبَاءٌ', jamaManshub: 'آبَاءً', mutsannaMarfu: 'أَبَوَانِ', mutsannaManshub: 'أَبَوَيْنِ' },
    { mufrad: 'أُمٌّ', meaning: 'ibu', gender: 'f', jamaType: 'Jama\' Mu\'annats', jamaMarfu: 'أُمَّهَاتٌ', jamaManshub: 'أُمَّهَاتٍ' },
    { mufrad: 'أَخٌ', meaning: 'saudara (lk)', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'إِخْوَانٌ', jamaManshub: 'إِخْوَانًا', altJama: 'إِخْوَةٌ', mutsannaMarfu: 'أَخَوَانِ', mutsannaManshub: 'أَخَوَيْنِ' },
    { mufrad: 'أُخْتٌ', meaning: 'saudari (pr)', gender: 'f', jamaType: 'Jama\' Mu\'annats', jamaMarfu: 'أَخَوَاتٌ', jamaManshub: 'أَخَوَاتٍ' },
    { mufrad: 'صَدِيقٌ', meaning: 'teman / sahabat', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَصْدِقَاءُ', jamaManshub: 'أَصْدِقَاءَ' },
    { mufrad: 'شَخْصٌ', meaning: 'orang / individu', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَشْخَاصٌ', jamaManshub: 'أَشْخَاصًا' },
    { mufrad: 'إِنْسَانٌ', meaning: 'manusia', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أُنَاسٌ', jamaManshub: 'أُنَاسًا', altJama: 'النَّاسُ' },
    { mufrad: 'وَقْتٌ', meaning: 'waktu', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَوْقَاتٌ', jamaManshub: 'أَوْقَاتًا' },
    { mufrad: 'سَاعَةٌ', meaning: 'jam / waktu', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'سَاعَاتٌ', jamaManshub: 'سَاعَاتٍ' },
    { mufrad: 'يَوْمٌ', meaning: 'hari', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَيَّامٌ', jamaManshub: 'أَيَّامًا' },
    { mufrad: 'أُسْبُوعٌ', meaning: 'minggu / pekan', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَسَابِيعُ', jamaManshub: 'أَسَابِيعَ' },
    { mufrad: 'شَهْرٌ', meaning: 'bulan', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'شُهُورٌ', jamaManshub: 'شُهُورًا', altJama: 'أَشْهُرٌ' },
    { mufrad: 'سَنَةٌ', meaning: 'tahun', gender: 'f', jamaType: 'Jama\' Mu\'annats', jamaMarfu: 'سَنَوَاتٌ', jamaManshub: 'سَنَوَاتٍ' },
    { mufrad: 'صَبَاحٌ', meaning: 'pagi', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَصْبَاحٌ', jamaManshub: 'أَصْبَاحًا' },
    { mufrad: 'مَسَاءٌ', meaning: 'sore / malam', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَمْسِيَةٌ', jamaManshub: 'أَمْسِيَةً' },
    { mufrad: 'لَيْلٌ', meaning: 'malam', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'لَيَالٍ', jamaManshub: 'لَيَالِيَ' },
    { mufrad: 'طَعَامٌ', meaning: 'makanan', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَطْعِمَةٌ', jamaManshub: 'أَطْعِمَةً' },
    { mufrad: 'مَاءٌ', meaning: 'air', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'مِيَاهٌ', jamaManshub: 'مِيَاهًا' },
    { mufrad: 'خُبْزٌ', meaning: 'roti', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَخْبَازٌ', jamaManshub: 'أَخْبَازًا' },
    { mufrad: 'جَمِيلٌ', meaning: 'indah / bagus', gender: 'm', jamaType: 'Jama\' Mudzakkar Salim', jamaMarfu: 'جَمِيلُونَ', jamaManshub: 'جَمِيلِينَ' },
    { mufrad: 'جَمِيلَةٌ', meaning: 'indah / bagus (pr)', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'جَمِيلَاتٌ', jamaManshub: 'جَمِيلَاتٍ' },
    { mufrad: 'كَبِيرٌ', meaning: 'besar', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'كِبَارٌ', jamaManshub: 'كِبَارًا' },
    { mufrad: 'صَغِيرٌ', meaning: 'kecil', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'صِغَارٌ', jamaManshub: 'صِغَارًا' },
    { mufrad: 'جَدِيدٌ', meaning: 'baru', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'جُدُدٌ', jamaManshub: 'جُدُدًا' },
    { mufrad: 'قَدِيمٌ', meaning: 'lama / klasik', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'قُدَمَاءُ', jamaManshub: 'قُدَمَاءَ' },
    { mufrad: 'مُفِيدٌ', meaning: 'bermanfaat', gender: 'm', jamaType: 'Jama\' Mudzakkar Salim', jamaMarfu: 'مُفِيدُونَ', jamaManshub: 'مُفِيدِينَ' },
    { mufrad: 'مُفِيدَةٌ', meaning: 'bermanfaat (pr)', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'مُفِيدَاتٌ', jamaManshub: 'مُفِيدَاتٍ' },
    { mufrad: 'فَرِيضَةٌ', meaning: 'kewajiban', gender: 'f', jamaType: 'Jama\' Taksir', jamaMarfu: 'فَرَائِضُ', jamaManshub: 'فَرَائِضَ' },
    { mufrad: 'مِفْتَاحٌ', meaning: 'kunci', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'مَفَاتِيحُ', jamaManshub: 'مَفَاتِيحَ' },
    { mufrad: 'رَحْمَةٌ', meaning: 'rahmat / kasih sayang', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'رَحَمَاتٌ', jamaManshub: 'رَحَمَاتٍ' },
    { mufrad: 'بَرَكَةٌ', meaning: 'keberkahan', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'بَرَكَاتٌ', jamaManshub: 'بَرَكَاتٍ' },
    { mufrad: 'حَيَاةٌ', meaning: 'kehidupan', gender: 'f', jamaType: 'Jama\' Mu\'annats', jamaMarfu: 'حَيَوَاتٌ', jamaManshub: 'حَيَوَاتٍ' },
    { mufrad: 'سَلَامٌ', meaning: 'kedamaian / keselamatan', gender: 'm', jamaType: 'Jama\' Mu\'annats (untuk jamak tak berakal)', jamaMarfu: 'سَلَامَاتٌ', jamaManshub: 'سَلَامَاتٍ' },
    { mufrad: 'رَبٌّ', meaning: 'Tuhan / Pemelihara', gender: 'm', jamaType: 'Jama\' Taksir', jamaMarfu: 'أَرْبَابٌ', jamaManshub: 'أَرْبَابًا' },
    { mufrad: 'قِرَاءَةٌ', meaning: 'bacaan / membaca', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'قِرَاءَاتٌ', jamaManshub: 'قِرَاءَاتٍ' },
    { mufrad: 'كِتَابَةٌ', meaning: 'tulisan', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'كِتَابَاتٌ', jamaManshub: 'كِتَابَاتٍ' },
    { mufrad: 'تَرْجَمَةٌ', meaning: 'terjemahan', gender: 'f', jamaType: 'Jama\' Mu\'annats Salim', jamaMarfu: 'تَرْجَمَاتٌ', jamaManshub: 'تَرْجَمَاتٍ', altJama: 'تَرَاجِمُ' },
    { mufrad: 'صَبْرٌ', meaning: 'kesabaran', gender: 'm', jamaType: 'Mashdar (Umumnya tetap Mufrad)', jamaMarfu: 'صَبْرٌ', jamaManshub: 'صَبْرًا' },
    { mufrad: 'شُكْرٌ', meaning: 'syukur / terima kasih', gender: 'm', jamaType: 'Mashdar (Umumnya tetap Mufrad)', jamaMarfu: 'شُكْرٌ', jamaManshub: 'شُكْرًا' },
    { mufrad: 'حَمَاسٌ', meaning: 'semangat', gender: 'm', jamaType: 'Mashdar (Umumnya tetap Mufrad)', jamaMarfu: 'حَمَاسٌ', jamaManshub: 'حَمَاسًا' },
    { mufrad: 'فَهْمٌ', meaning: 'pemahaman', gender: 'm', jamaType: 'Jama\' Taksir / Mashdar', jamaMarfu: 'أَفْهَامٌ', jamaManshub: 'أَفْهَامًا' }
  ];

  // Pembentuk Mutsanna dari Mufrad sesuai kaidah Nahwu
  function buildMutsannaFromMufrad(mufradAr) {
    // Lepas tanwin/harakat akhir
    var clean = (mufradAr || '').trim();
    var bare = stripHarakat(clean);
    var withoutEndingVowels = clean.replace(/[\u064B-\u0650\u0652]+$/g, '');

    // Kasus berakhir dengan Ta Marbutah (ة) -> berubah menjadi ت
    if (bare.slice(-1) === 'ة') {
      var stemTa = withoutEndingVowels.slice(0, -1);
      return {
        marfu: stemTa + '\u062A\u064E\u0627\u0646\u0650',     // ـتَانِ
        manshub: stemTa + '\u062A\u064E\u064A\u0652\u0646\u0650', // ـتَيْنِ
        rule: 'Huruf ة (Ta Marbutah) berubah menjadi ت lalu ditambah ـَانِ (Marfu\') atau ـَيْنِ (Manshub/Majrur).'
      };
    }

    // Kasus berakhir Alif Maqsurah (ى) -> menjadi ي
    if (bare.slice(-1) === 'ى') {
      var stemYa = withoutEndingVowels.slice(0, -1);
      return {
        marfu: stemYa + '\u064A\u064E\u0627\u0646\u0650',
        manshub: stemYa + '\u064A\u064E\u064A\u0652\u0646\u0650',
        rule: 'Huruf ى (Alif Maqsurah) berubah menjadi ي lalu ditambah ـَانِ (Marfu\') atau ـَيْنِ (Manshub/Majrur).'
      };
    }

    // Kasus standar
    return {
      marfu: withoutEndingVowels + '\u064E\u0627\u0646\u0650',     // ـَانِ
      manshub: withoutEndingVowels + '\u064E\u064A\u0652\u0646\u0650', // ـَيْنِ
      rule: 'Akhir kata dasar (Isim Mufrad) ditambah ـَانِ untuk posisi Marfu\' (subjek) atau ـَيْنِ untuk Manshub/Majrur (objek/jar).'
    };
  }

  function buildSalimPlural(mufradAr, gender) {
    var clean = (mufradAr || '').trim();
    var bare = stripHarakat(clean);
    var withoutEndingVowels = clean.replace(/[\u064B-\u0650\u0652]+$/g, '');

    if (gender === 'f' || bare.slice(-1) === 'ة') {
      var stem = bare.slice(-1) === 'ة' ? withoutEndingVowels.slice(0, -1) : withoutEndingVowels;
      return {
        type: 'Jama\' Mu\'annats Salim (Perkiraan Kaidah)',
        marfu: stem + '\u064E\u0627\u062A\u064C',   // ـَاتٌ
        manshub: stem + '\u064E\u0627\u062A\u064D', // ـَاتٍ
        rule: 'Bentuk perempuan (Mu\'annats): ة dihapus lalu ditambah ـَاتٌ (Marfu\') atau ـَاتٍ (Manshub/Majrur).'
      };
    }

    return {
      type: 'Jama\' Mudzakkar Salim (Perkiraan Kaidah)',
      marfu: withoutEndingVowels + '\u064F\u0648\u0646\u064E',  // ـُونَ
      manshub: withoutEndingVowels + '\u0650\u064A\u0646\u064E', // ـِينَ
      rule: 'Bentuk laki-laki berakal (Mudzakkar Salim): ditambah ـُونَ (Marfu\') atau ـِينَ (Manshub/Majrur). (Catatan: sebagian kata benda tak berakal memakai Jama\' Taksir di kamus).'
    };
  }

  // Bangun peta indeks cepat untuk pencarian Mufrad, Mutsanna, dan Jama'
  var FORM_INDEX = {};

  function registerForm(keyStr, entry, numberType, caseType) {
    var k = normKey(keyStr);
    if (!k) return;
    if (!FORM_INDEX[k]) {
      FORM_INDEX[k] = { entry: entry, number: numberType, caseType: caseType };
    }
  }

  NOUNS.forEach(function (entry) {
    var mut = (entry.mutsannaMarfu && entry.mutsannaManshub)
      ? { marfu: entry.mutsannaMarfu, manshub: entry.mutsannaManshub, rule: 'Bentuk khusus sesuai kaidah Nahwu pada kata ini.' }
      : buildMutsannaFromMufrad(entry.mufrad);
    entry._mutsanna = mut;

    registerForm(entry.mufrad, entry, 'mufrad', 'umum');
    registerForm(mut.marfu, entry, 'mutsanna', 'marfu');
    registerForm(mut.manshub, entry, 'mutsanna', 'manshub-majrur');
    if (entry.jamaMarfu) registerForm(entry.jamaMarfu, entry, 'jama', 'marfu');
    if (entry.jamaManshub) registerForm(entry.jamaManshub, entry, 'jama', 'manshub-majrur');
    if (entry.altJama) registerForm(entry.altJama, entry, 'jama', 'umum');
  });

  // Lepas awalan (huruf sambung & ال) dan akhiran dhomir
  var PREFIX_DEFS = [
    { raw: 'وال', display: 'وَ + الـ', meaning: 'dan + itu (ma\'rifah)', hasAl: true },
    { raw: 'بال', display: 'بِـ + الـ', meaning: 'dengan + itu', hasAl: true },
    { raw: 'فال', display: 'فَـ + الـ', meaning: 'maka + itu', hasAl: true },
    { raw: 'كال', display: 'كَـ + الـ', meaning: 'seperti + itu', hasAl: true },
    { raw: 'لل', display: 'لِـ + الـ', meaning: 'untuk/milik + itu', hasAl: true },
    { raw: 'ال', display: 'الـ', meaning: 'kata sandang tentu (ma\'rifah)', hasAl: true },
    { raw: 'و', display: 'وَ', meaning: 'dan', hasAl: false },
    { raw: 'ف', display: 'فَـ', meaning: 'maka / lalu', hasAl: false },
    { raw: 'ب', display: 'بِـ', meaning: 'dengan / di', hasAl: false },
    { raw: 'ل', display: 'لِـ', meaning: 'untuk / bagi', hasAl: false },
    { raw: 'ك', display: 'كَـ', meaning: 'seperti', hasAl: false }
  ];

  var SUFFIX_DEFS = [
    { raw: 'هما', display: 'ـهُمَا', meaning: '-nya (mereka berdua)' },
    { raw: 'كما', display: 'ـكُمَا', meaning: 'kalian berdua' },
    { raw: 'هم', display: 'ـهُمْ', meaning: 'mereka (lk)' },
    { raw: 'هن', display: 'ـهُنَّ', meaning: 'mereka (pr)' },
    { raw: 'كم', display: 'ـكُمْ', meaning: 'kalian (lk)' },
    { raw: 'كن', display: 'ـكُنَّ', meaning: 'kalian (pr)' },
    { raw: 'ها', display: 'ـهَا', meaning: '-nya (pr)' },
    { raw: 'نا', display: 'ـنَا', meaning: 'kami / kita' },
    { raw: 'ه', display: 'ـهُ', meaning: '-nya (lk)' },
    { raw: 'ك', display: 'ـكَ / ـكِ', meaning: '-mu' },
    { raw: 'ي', display: 'ـي', meaning: '-ku (milik saya)' }
  ];

  function analyzeCandidateStem(stemNorm, originalTokenWithHarakat) {
    // 1. Cek langsung di indeks Isim (Mufrad / Mutsanna / Jama')
    if (FORM_INDEX[stemNorm]) {
      return { kind: 'noun-hit', hit: FORM_INDEX[stemNorm] };
    }
    // 2. Cek Partikel / Harf
    if (PARTICLES[stemNorm]) {
      return { kind: 'particle', info: PARTICLES[stemNorm] };
    }
    // 3. Cek Fi'il
    if (VERBS[stemNorm]) {
      return { kind: 'verb', info: VERBS[stemNorm] };
    }
    return null;
  }

  function formatNumberLabel(num, caseType, jamaType) {
    if (num === 'mutsanna') {
      return caseType === 'marfu'
        ? 'Isim Mutsanna (Ganda / 2 • Marfu\')'
        : 'Isim Mutsanna (Ganda / 2 • Manshub/Majrur)';
    }
    if (num === 'jama') {
      var jt = jamaType || 'Isim Jama\'';
      return jt + ' (Jamak / 3+)';
    }
    return 'Isim Mufrad (Tunggal / 1)';
  }

  function buildResultFromNounEntry(cleanOrig, prefixes, suffix, entry, detectedNum, detectedCase, isCurated) {
    var mut = entry._mutsanna || buildMutsannaFromMufrad(entry.mufrad);
    var genderLabel = entry.gender === 'f' ? 'Isim Mu\'annats (Perempuan)' : 'Isim Mudzakkar (Laki-laki)';
    var jamaRule = entry.jamaRule || (
      entry.jamaType.indexOf('Taksir') !== -1
        ? 'Mengikuti pola Jama\' Taksir baku (perubahan bentuk kata dari Mufrad-nya).'
        : entry.jamaType.indexOf('Mu\'annats') !== -1
          ? 'Bentuk Mu\'annats Salim: akhiran ة diganti ـَاتٌ (Marfu\') / ـَاتٍ (Manshub/Majrur).'
          : entry.jamaType.indexOf('Mudzakkar') !== -1
            ? 'Bentuk Mudzakkar Salim: ditambah ـُونَ (Marfu\') / ـِينَ (Manshub/Majrur).'
            : 'Kata ini umumnya tetap pada bentuk dasarnya.'
    );

    var prefixNote = prefixes.length > 0
      ? 'Memiliki awalan ' + prefixes.map(function (p) { return p.display + ' (' + p.meaning + ')'; }).join(' + ') + '. '
      : '';
    var suffixNote = suffix
      ? 'Memiliki akhiran dhomir ' + suffix.display + ' (' + suffix.meaning + '). '
      : '';

    var explanation = '';
    if (detectedNum === 'mufrad') {
      explanation = prefixNote + suffixNote + 'Kata ini berbentuk Isim Mufrad (tunggal/dasar): ' + entry.mufrad + ' yang berarti "' + entry.meaning + '".';
    } else if (detectedNum === 'mutsanna') {
      explanation = prefixNote + suffixNote + 'Kata ini berbentuk Isim Mutsanna (ganda/dua). Kata dasarnya (Isim Mufrad) adalah ' + entry.mufrad + ' ("' + entry.meaning + '").';
    } else {
      explanation = prefixNote + suffixNote + 'Kata ini berbentuk ' + entry.jamaType + ' (jamak). Kata dasarnya (Isim Mufrad) adalah ' + entry.mufrad + ' ("' + entry.meaning + '").';
    }

    return {
      original: cleanOrig,
      prefixes: prefixes,
      suffix: suffix,
      pos: 'isim',
      posLabel: genderLabel,
      currentNumber: detectedNum,
      currentNumberLabel: formatNumberLabel(detectedNum, detectedCase, entry.jamaType),
      currentCase: detectedCase,
      isCurated: isCurated,
      explanation: explanation,
      mufrad: {
        ar: entry.mufrad,
        meaning: entry.meaning + ' (1 / tunggal)',
        gender: entry.gender,
        genderLabel: genderLabel
      },
      mutsanna: {
        marfu: mut.marfu,
        manshub: mut.manshub,
        meaning: 'dua ' + entry.meaning,
        rule: mut.rule
      },
      jama: {
        type: entry.jamaType,
        marfu: entry.jamaMarfu,
        manshub: entry.jamaManshub || entry.jamaMarfu,
        alt: entry.altJama || '',
        meaning: 'banyak ' + entry.meaning + ' / para ' + entry.meaning,
        rule: jamaRule
      }
    };
  }

  function analyzeWord(rawToken) {
    var cleanOrig = (rawToken || '').replace(/[،؛؟.!?,;:()«»"'\[\]]/g, '').trim();
    if (!cleanOrig || !/[\u0621-\u064A]/.test(cleanOrig)) return null;

    var fullNorm = normKey(cleanOrig);
    var dictRef = (global.IlmuDict && global.IlmuDict.translateOffline) ? global.IlmuDict : null;

    // 0. Cek kecocokan langsung tanpa melepas imbuhan
    var direct = analyzeCandidateStem(fullNorm, cleanOrig);
    if (direct) {
      if (direct.kind === 'noun-hit') {
        return buildResultFromNounEntry(cleanOrig, [], null, direct.hit.entry, direct.hit.number, direct.hit.caseType, true);
      }
      if (direct.kind === 'particle' || direct.kind === 'verb') {
        return {
          original: cleanOrig,
          prefixes: [],
          suffix: null,
          pos: direct.kind === 'verb' ? 'fiil' : 'harf',
          posLabel: direct.info.kind,
          currentNumber: 'non-isim',
          currentNumberLabel: direct.info.kind,
          isCurated: true,
          explanation: 'Kata "' + direct.info.ar + '" adalah ' + direct.info.kind + ' yang berarti "' + direct.info.meaning + '". Perubahan Isim Mufrad → Mutsanna → Jama\' hanya berlaku pada kata benda/sifat (Isim).',
          mufrad: { ar: direct.info.ar, meaning: direct.info.meaning, gender: '-', genderLabel: direct.info.kind },
          mutsanna: null,
          jama: null
        };
      }
    }

    // 1. Coba lepas awalan (ال / و / ف / ب / ل / ك) dan akhiran dhomir
    var matchedPrefixes = [];
    var stemNorm = fullNorm;
    var stemRaw = cleanOrig;

    for (var pi = 0; pi < PREFIX_DEFS.length; pi++) {
      var p = PREFIX_DEFS[pi];
      if (fullNorm.indexOf(p.raw) === 0 && fullNorm.length - p.raw.length >= 2) {
        var subNorm = fullNorm.slice(p.raw.length);
        // Hitung jumlah huruf Arab dasar yang dilepas dari cleanOrig
        var subRaw = stripLeadingBaseLetters(cleanOrig, p.raw.length);
        var hitSub = analyzeCandidateStem(subNorm, subRaw);
        if (hitSub) {
          matchedPrefixes.push(p);
          if (hitSub.kind === 'noun-hit') {
            return buildResultFromNounEntry(cleanOrig, matchedPrefixes, null, hitSub.hit.entry, hitSub.hit.number, hitSub.hit.caseType, true);
          }
          if (hitSub.kind === 'particle' || hitSub.kind === 'verb') {
            return {
              original: cleanOrig,
              prefixes: matchedPrefixes,
              suffix: null,
              pos: hitSub.kind === 'verb' ? 'fiil' : 'harf',
              posLabel: hitSub.info.kind,
              currentNumber: 'non-isim',
              currentNumberLabel: hitSub.info.kind,
              isCurated: true,
              explanation: 'Setelah melepas awalan ' + p.display + ' (' + p.meaning + '), kata dasarnya "' + hitSub.info.ar + '" adalah ' + hitSub.info.kind + ' ("' + hitSub.info.meaning + '"), sehingga tidak memiliki bentuk Mutsanna/Jama\'.',
              mufrad: { ar: hitSub.info.ar, meaning: hitSub.info.meaning, gender: '-', genderLabel: hitSub.info.kind },
              mutsanna: null,
              jama: null
            };
          }
        }
        // Simpan kandidat pelepasan awalan terpanjang untuk analisis kaidah umum
        if (matchedPrefixes.length === 0) {
          matchedPrefixes = [p];
          stemNorm = subNorm;
          stemRaw = subRaw;
        }
      }
    }

    // 2. Coba lepas akhiran dhomir (seperti ـهُ، ـهَا، ـكُمْ) pada stem
    for (var si = 0; si < SUFFIX_DEFS.length; si++) {
      var sf = SUFFIX_DEFS[si];
      if (stemNorm.length - sf.raw.length >= 2 && stemNorm.slice(-sf.raw.length) === sf.raw) {
        var coreNorm = stemNorm.slice(0, -sf.raw.length);
        var hitCore = analyzeCandidateStem(coreNorm, stemRaw);
        if (hitCore && hitCore.kind === 'noun-hit') {
          return buildResultFromNounEntry(cleanOrig, matchedPrefixes, sf, hitCore.hit.entry, hitCore.hit.number, hitCore.hit.caseType, true);
        }
        // Coba akhiran ت yang asalnya ة sebelum dhomir (misal: مكتبته -> مكتبة + ه)
        if (coreNorm.slice(-1) === 'ت') {
          var taNorm = coreNorm.slice(0, -1) + 'ة';
          var hitTa = analyzeCandidateStem(taNorm, stemRaw);
          if (hitTa && hitTa.kind === 'noun-hit') {
            return buildResultFromNounEntry(cleanOrig, matchedPrefixes, sf, hitTa.hit.entry, hitTa.hit.number, hitTa.hit.caseType, true);
          }
        }
      }
    }

    // 3. Analisis morfologi umum (untuk kata Arab apa pun di luar kamus tetap)
    var detectedNum = 'mufrad';
    var detectedCase = 'umum';
    var mufradGuess = stemRaw;
    var guessNorm = stemNorm;
    var gender = 'm';

    // Deteksi Mutsanna / Jama' Salim dari akhiran pada stemNorm
    if (guessNorm.length >= 4 && (guessNorm.slice(-2) === 'ان' || guessNorm.slice(-2) === 'ين')) {
      // Cek apakah berakhir تان / تين (asalnya ة)
      var baseWithout2 = stripTrailingBaseLetters(stemRaw, 2);
      if (guessNorm.slice(-3) === 'تان' || guessNorm.slice(-3) === 'تين') {
        mufradGuess = stripTrailingBaseLetters(stemRaw, 3) + 'ة';
        gender = 'f';
        detectedNum = 'mutsanna';
        detectedCase = guessNorm.slice(-2) === 'ان' ? 'marfu' : 'manshub-majrur';
      } else if (guessNorm.slice(-2) === 'ان') {
        mufradGuess = baseWithout2;
        detectedNum = 'mutsanna';
        detectedCase = 'marfu';
      } else {
        // ـين bisa Mutsanna (ـَيْنِ) atau Jama' Mudzakkar Salim (ـِينَ)
        mufradGuess = baseWithout2;
        var hasFathaBeforeYa = /\u064E\u064A[\u064B-\u0652]*\u0646[\u064B-\u0652]*$/.test(stemRaw);
        detectedNum = hasFathaBeforeYa ? 'mutsanna' : 'jama';
        detectedCase = 'manshub-majrur';
      }
    } else if (guessNorm.length >= 4 && guessNorm.slice(-2) === 'ون') {
      mufradGuess = stripTrailingBaseLetters(stemRaw, 2);
      detectedNum = 'jama';
      detectedCase = 'marfu';
    } else if (guessNorm.length >= 4 && guessNorm.slice(-2) === 'ات') {
      mufradGuess = stripTrailingBaseLetters(stemRaw, 2) + 'ة';
      gender = 'f';
      detectedNum = 'jama';
      detectedCase = 'umum';
    } else if (guessNorm.slice(-1) === 'ة') {
      gender = 'f';
    }

    // Jika hasil tebakan mufrad ternyata ada di kamus NOUNS, gunakan data akuratnya!
    var resolvedNorm = normKey(mufradGuess);
    if (FORM_INDEX[resolvedNorm]) {
      return buildResultFromNounEntry(cleanOrig, matchedPrefixes, null, FORM_INDEX[resolvedNorm].entry, detectedNum, detectedCase, true);
    }

    // Ambil arti kata dasar dari kamus offline jika tersedia
    var meaningGuess = 'kata benda/sifat ini';
    if (dictRef) {
      var off = dictRef.translateOffline(mufradGuess, 'ar', 'id');
      if (off && off.matched > 0 && off.text) {
        meaningGuess = off.text;
      }
    }

    // Rapikan tanwin pada perkiraan Mufrad
    var mufradClean = mufradGuess.replace(/[\u064B-\u0650\u0652]+$/g, '') + '\u064C';
    var mutProj = buildMutsannaFromMufrad(mufradClean);
    var jamProj = buildSalimPlural(mufradClean, gender);

    var syntheticEntry = {
      mufrad: mufradClean,
      meaning: meaningGuess,
      gender: gender,
      jamaType: jamProj.type,
      jamaMarfu: jamProj.marfu,
      jamaManshub: jamProj.manshub,
      jamaRule: jamProj.rule,
      _mutsanna: mutProj
    };

    var res = buildResultFromNounEntry(cleanOrig, matchedPrefixes, null, syntheticEntry, detectedNum, detectedCase, false);
    res.explanation = (matchedPrefixes.length > 0
      ? 'Awalan ' + matchedPrefixes.map(function (p) { return p.display; }).join(' ') + ' dilepas. '
      : '') +
      'Perkiraan kata dasar (Isim Mufrad) berdasarkan kaidah struktur kata adalah ' + mufradClean +
      (meaningGuess !== 'kata benda/sifat ini' ? ' ("' + meaningGuess + '")' : '') +
      '. Bentuk Mutsanna dan Jama\' di bawah disusun mengikuti kaidah baku Nahwu (perlu diperhatikan sebagian kata benda Arab memiliki Jama\' Taksir khusus).';
    return res;
  }

  function stripLeadingBaseLetters(str, count) {
    var seen = 0;
    var i = 0;
    while (i < str.length && seen < count) {
      var ch = str.charAt(i);
      i++;
      if (!ALL_HARAKAT.test(ch)) {
        seen++;
      }
      // Lewati harakat yang menempel tepat sesudah huruf ke-count
      while (i < str.length && seen === count && ALL_HARAKAT.test(str.charAt(i))) {
        i++;
      }
    }
    return str.slice(i);
  }

  function stripTrailingBaseLetters(str, count) {
    var chars = str.split('');
    var removed = 0;
    while (chars.length > 0 && removed < count) {
      var c = chars.pop();
      if (!ALL_HARAKAT.test(c)) {
        removed++;
      }
    }
    return chars.join('');
  }

  // Terapkan bentuk pilihan (mufrad / mutsanna / jama) kembali ke kata dengan menjaga awalan الـ / وَ / بِـ
  function applyFormToToken(analysis, targetForm, targetCase) {
    if (!analysis || analysis.pos !== 'isim') return analysis ? analysis.original : '';
    var baseWord = analysis.mufrad.ar;

    if (targetForm === 'mutsanna') {
      baseWord = targetCase === 'manshub' ? analysis.mutsanna.manshub : analysis.mutsanna.marfu;
    } else if (targetForm === 'jama') {
      baseWord = targetCase === 'manshub' ? analysis.jama.manshub : analysis.jama.marfu;
    }

    // Cek apakah kata asli memiliki awalan الـ atau huruf sambung
    var hasAl = false;
    var prefixStr = '';
    if (analysis.prefixes && analysis.prefixes.length > 0) {
      var p = analysis.prefixes[0];
      hasAl = !!p.hasAl;
      if (p.raw === 'وال') prefixStr = 'وَالْ';
      else if (p.raw === 'بال') prefixStr = 'بِالْ';
      else if (p.raw === 'فال') prefixStr = 'فَالْ';
      else if (p.raw === 'كال') prefixStr = 'كَالْ';
      else if (p.raw === 'لل') prefixStr = 'لِلْ';
      else if (p.raw === 'ال') prefixStr = 'الْ';
      else if (p.raw === 'و') prefixStr = 'وَ';
      else if (p.raw === 'ف') prefixStr = 'فَ';
      else if (p.raw === 'ب') prefixStr = 'بِ';
      else if (p.raw === 'ل') prefixStr = 'لِ';
      else if (p.raw === 'ك') prefixStr = 'كَ';
    }

    if (hasAl) {
      baseWord = removeTanwinForAl(baseWord);
      // Jika kata berawalan اِ (hamzah washal), rapikan agar tidak dobel الْاِ
      if (stripHarakat(baseWord).indexOf('ا') === 0 && baseWord.charAt(0) === 'ا') {
        // Biarkan apa adanya kecuali untuk ال + ال
      }
    }

    return prefixStr + baseWord;
  }

  function extractArabicTokens(text) {
    if (!text) return [];
    var parts = text.split(/(\s+)/);
    var tokens = [];
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      if (!part || /^\s+$/.test(part)) continue;
      var clean = part.replace(/[،؛؟.!?,;:()«»"'\[\]]/g, '').trim();
      if (clean && /[\u0621-\u064A]/.test(clean)) {
        tokens.push({
          raw: part,
          clean: clean,
          partIndex: i
        });
      }
    }
    return tokens;
  }

  global.IlmuMorphology = {
    extractArabicTokens: extractArabicTokens,
    analyzeWord: analyzeWord,
    applyFormToToken: applyFormToToken
  };
})(window);
