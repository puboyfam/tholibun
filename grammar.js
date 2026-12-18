/**
 * Mesin Penyempurna Tata Bahasa Arab (Nahwu & Sharaf) & Pemberi Rekomendasi Kalimat
 * Untuk Mutarjim Ilmu (Web1)
 */
(function (global) {
  'use strict';

  var HARAKAT_STRIP_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  function stripHarakat(s) {
    return (s || '').replace(HARAKAT_STRIP_RE, '').trim();
  }

  function normAr(s) {
    return stripHarakat(s)
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .trim();
  }

  function normId(s) {
    return (s || '')
      .toLowerCase()
      .replace(/[.,!?;:()"'«»\-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Tabel konjugasi Fi'il Mudhari' berdasarkan dhomir (Saya, Kami, Kamu lk, Kamu pr, Dia lk, Dia pr, Kalian, Mereka)
  var VERB_CONJ = {
    'membaca': {
      ana: 'أَقْرَأُ', nahnu: 'نَقْرَأُ', anta: 'تَقْرَأُ', anti: 'تَقْرَئِينَ',
      huwa: 'يَقْرَأُ', hiya: 'تَقْرَأُ', antum: 'تَقْرَؤُونَ', hum: 'يَقْرَؤُونَ',
      madhiHuwa: 'قَرَأَ', madhiAna: 'قَرَأْتُ', amr: 'اِقْرَأْ'
    },
    'baca': {
      ana: 'أَقْرَأُ', nahnu: 'نَقْرَأُ', anta: 'تَقْرَأُ', anti: 'تَقْرَئِينَ',
      huwa: 'يَقْرَأُ', hiya: 'تَقْرَأُ', antum: 'تَقْرَؤُونَ', hum: 'يَقْرَؤُونَ',
      madhiHuwa: 'قَرَأَ', madhiAna: 'قَرَأْتُ', amr: 'اِقْرَأْ'
    },
    'menulis': {
      ana: 'أَكْتُبُ', nahnu: 'نَكْتُبُ', anta: 'تَكْتُبُ', anti: 'تَكْتُبِينَ',
      huwa: 'يَكْتُبُ', hiya: 'تَكْتُبُ', antum: 'تَكْتُبُونَ', hum: 'يَكْتُبُونَ',
      madhiHuwa: 'كَتَبَ', madhiAna: 'كَتَبْتُ', amr: 'اُكْتُبْ'
    },
    'tulis': {
      ana: 'أَكْتُبُ', nahnu: 'نَكْتُبُ', anta: 'تَكْتُبُ', anti: 'تَكْتُبِينَ',
      huwa: 'يَكْتُبُ', hiya: 'تَكْتُبُ', antum: 'تَكْتُبُونَ', hum: 'يَكْتُبُونَ',
      madhiHuwa: 'كَتَبَ', madhiAna: 'كَتَبْتُ', amr: 'اُكْتُبْ'
    },
    'belajar': {
      ana: 'أَتَعَلَّمُ', nahnu: 'نَتَعَلَّمُ', anta: 'تَتَعَلَّمُ', anti: 'تَتَعَلَّمِينَ',
      huwa: 'يَتَعَلَّمُ', hiya: 'تَتَعَلَّمُ', antum: 'تَتَعَلَّمُونَ', hum: 'يَتَعَلَّمُونَ',
      madhiHuwa: 'تَعَلَّمَ', madhiAna: 'تَعَلَّمْتُ', amr: 'تَعَلَّمْ'
    },
    'memahami': {
      ana: 'أَفْهَمُ', nahnu: 'نَفْهَمُ', anta: 'تَفْهَمُ', anti: 'تَفْهَمِينَ',
      huwa: 'يَفْهَمُ', hiya: 'تَفْهَمُ', antum: 'تَفْهَمُونَ', hum: 'يَفْهَمُونَ',
      madhiHuwa: 'فَهِمَ', madhiAna: 'فَهِمْتُ', amr: 'اِفْهَمْ'
    },
    'paham': {
      ana: 'أَفْهَمُ', nahnu: 'نَفْهَمُ', anta: 'تَفْهَمُ', anti: 'تَفْهَمِينَ',
      huwa: 'يَفْهَمُ', hiya: 'تَفْهَمُ', antum: 'تَفْهَمُونَ', hum: 'يَفْهَمُونَ',
      madhiHuwa: 'فَهِمَ', madhiAna: 'فَهِمْتُ', amr: 'اِفْهَمْ'
    },
    'pergi': {
      ana: 'أَذْهَبُ', nahnu: 'نَذْهَبُ', anta: 'تَذْهَبُ', anti: 'تَذْهَبِينَ',
      huwa: 'يَذْهَبُ', hiya: 'تَذْهَبُ', antum: 'تَذْهَبُونَ', hum: 'يَذْهَبُونَ',
      madhiHuwa: 'ذَهَبَ', madhiAna: 'ذَهَبْتُ', amr: 'اِذْهَبْ'
    },
    'datang': {
      ana: 'آتِي', nahnu: 'نَأْتِي', anta: 'تَأْتِي', anti: 'تَأْتِينَ',
      huwa: 'يَأْتِي', hiya: 'تَأْتِي', antum: 'تَأْتُونَ', hum: 'يَأْتُونَ',
      madhiHuwa: 'جَاءَ', madhiAna: 'جِئْتُ', amr: 'تَعَالَ'
    },
    'pulang': {
      ana: 'أَرْجِعُ', nahnu: 'نَرْجِعُ', anta: 'تَرْجِعُ', anti: 'تَرْجِعِينَ',
      huwa: 'يَرْجِعُ', hiya: 'تَرْجِعُ', antum: 'تَرْجِعُونَ', hum: 'يَرْجِعُونَ',
      madhiHuwa: 'رَجَعَ', madhiAna: 'رَجَعْتُ', amr: 'اِرْجِعْ'
    },
    'duduk': {
      ana: 'أَجْلِسُ', nahnu: 'نَجْلِسُ', anta: 'تَجْلِسُ', anti: 'تَجْلِسِينَ',
      huwa: 'يَجْلِسُ', hiya: 'تَجْلِسُ', antum: 'تَجْلِسُونَ', hum: 'يَجْلِسُونَ',
      madhiHuwa: 'جَلَسَ', madhiAna: 'جَلَسْتُ', amr: 'اِجْلِسْ'
    },
    'mencari': {
      ana: 'أَبْحَثُ عَنْ', nahnu: 'نَبْحَثُ عَنْ', anta: 'تَبْحَثُ عَنْ', anti: 'تَبْحَثِينَ عَنْ',
      huwa: 'يَبْحَثُ عَنْ', hiya: 'تَبْحَثُ عَنْ', antum: 'تَبْحَثُونَ عَنْ', hum: 'يَبْحَثُونَ عَنْ',
      madhiHuwa: 'بَحَثَ عَنْ', madhiAna: 'بَحَثْتُ عَنْ', amr: 'اِبْحَثْ عَنْ'
    },
    'ingin': {
      ana: 'أُرِيدُ', nahnu: 'نُرِيدُ', anta: 'تُرِيدُ', anti: 'تُرِيدِينَ',
      huwa: 'يُرِيدُ', hiya: 'تُرِيدُ', antum: 'تُرِيدُونَ', hum: 'يُرِيدُونَ',
      madhiHuwa: 'أَرَادَ', madhiAna: 'أَرَدْتُ', amr: ''
    },
    'mau': {
      ana: 'أُرِيدُ', nahnu: 'نُرِيدُ', anta: 'تُرِيدُ', anti: 'تُرِيدِينَ',
      huwa: 'يُرِيدُ', hiya: 'تُرِيدُ', antum: 'تُرِيدُونَ', hum: 'يُرِيدُونَ',
      madhiHuwa: 'أَرَادَ', madhiAna: 'أَرَدْتُ', amr: ''
    },
    'bekerja': {
      ana: 'أَعْمَلُ', nahnu: 'نَعْمَلُ', anta: 'تَعْمَلُ', anti: 'تَعْمَلِينَ',
      huwa: 'يَعْمَلُ', hiya: 'تَعْمَلُ', antum: 'تَعْمَلُونَ', hum: 'يَعْمَلُونَ',
      madhiHuwa: 'عَمِلَ', madhiAna: 'عَمِلْتُ', amr: 'اِعْمَلْ'
    },
    'mengajar': {
      ana: 'أُعَلِّمُ', nahnu: 'نُعَلِّمُ', anta: 'تُعَلِّمُ', anti: 'تُعَلِّمِينَ',
      huwa: 'يُعَلِّمُ', hiya: 'تُعَلِّمُ', antum: 'تُعَلِّمُونَ', hum: 'يُعَلِّمُونَ',
      madhiHuwa: 'عَلَّمَ', madhiAna: 'عَلَّمْتُ', amr: 'عَلِّمْ'
    },
    'bertanya': {
      ana: 'أَسْأَلُ', nahnu: 'نَسْأَلُ', anta: 'تَسْأَلُ', anti: 'تَسْأَلِينَ',
      huwa: 'يَسْأَلُ', hiya: 'تَسْأَلُ', antum: 'تَسْأَلُونَ', hum: 'يَسْأَلُونَ',
      madhiHuwa: 'سَأَلَ', madhiAna: 'سَأَلْتُ', amr: 'اِسْأَلْ'
    },
    'menjawab': {
      ana: 'أُجِيبُ', nahnu: 'نُجِيبُ', anta: 'تُجِيبُ', anti: 'تُجِيبِينَ',
      huwa: 'يُجِيبُ', hiya: 'تُجِيبُ', antum: 'تُجِيبُونَ', hum: 'يُجِيبُونَ',
      madhiHuwa: 'أَجَابَ', madhiAna: 'أَجَبْتُ', amr: 'أَجِبْ'
    }
  };

  var SUBJECT_KEYS = {
    'saya': 'ana', 'aku': 'ana',
    'kami': 'nahnu', 'kita': 'nahnu',
    'kamu': 'anta', 'anda': 'anta',
    'kalian': 'antum',
    'dia': 'huwa',
    'mereka': 'hum'
  };

  var SUBJECT_AR = {
    ana: 'أَنَا', nahnu: 'نَحْنُ', anta: 'أَنْتَ', anti: 'أَنْتِ',
    huwa: 'هُوَ', hiya: 'هِيَ', antum: 'أَنْتُمْ', hum: 'هُمْ'
  };

  var HARF_JAR_MAP = {
    'di': 'فِي', 'dalam': 'فِي', 'di dalam': 'فِي',
    'ke': 'إِلَى', 'kepada': 'إِلَى',
    'dari': 'مِنْ',
    'di atas': 'عَلَى', 'atas': 'عَلَى',
    'tentang': 'عَنْ',
    'dengan': 'بِـ', 'bersama': 'مَعَ'
  };

  var NOUN_VOCAB = {
    'buku': { ar: 'كِتَاب', gender: 'm' },
    'kitab': { ar: 'كِتَاب', gender: 'm' },
    'ilmu': { ar: 'عِلْم', gender: 'm', defDefault: true },
    'pengetahuan': { ar: 'مَعْرِفَة', gender: 'f', defDefault: true },
    'perpustakaan': { ar: 'مَكْتَبَة', gender: 'f', defDefault: true },
    'sekolah': { ar: 'مَدْرَسَة', gender: 'f', defDefault: true },
    'universitas': { ar: 'جَامِعَة', gender: 'f', defDefault: true },
    'masjid': { ar: 'مَسْجِد', gender: 'm', defDefault: true },
    'rumah': { ar: 'بَيْت', gender: 'm' },
    'kelas': { ar: 'فَصْل', gender: 'm', defDefault: true },
    'pelajaran': { ar: 'دَرْس', gender: 'm' },
    'bahasa arab': { ar: 'اللُّغَةُ الْعَرَبِيَّةُ', fixed: true, gender: 'f' },
    'bahasa': { ar: 'لُغَة', gender: 'f' },
    'arab': { ar: 'عَرَبِيَّة', gender: 'f', defDefault: true },
    'guru': { ar: 'أُسْتَاذ', gender: 'm' },
    'ustadz': { ar: 'أُسْتَاذ', gender: 'm' },
    'pelajar': { ar: 'طَالِب', gender: 'm' },
    'murid': { ar: 'تِلْمِيذ', gender: 'm' },
    'mahasiswa': { ar: 'طَالِب', gender: 'm' },
    'teman': { ar: 'صَدِيق', gender: 'm' },
    'pena': { ar: 'قَلَم', gender: 'm' },
    'kertas': { ar: 'وَرَقَة', gender: 'f' },
    'pertanyaan': { ar: 'سُؤَال', gender: 'm' },
    'jawaban': { ar: 'جَوَاب', gender: 'm' },
    'kebenaran': { ar: 'حَقّ', gender: 'm', defDefault: true },
    'cahaya': { ar: 'نُور', gender: 'm' },
    'fikih': { ar: 'فِقْه', gender: 'm', defDefault: true },
    'hadis': { ar: 'حَدِيث', gender: 'm', defDefault: true },
    'quran': { ar: 'قُرْآن', gender: 'm', defDefault: true },
    'air': { ar: 'مَاء', gender: 'm' },
    'makanan': { ar: 'طَعَام', gender: 'm' }
  };

  var ADJ_VOCAB = {
    'bermanfaat': { m: 'مُفِيد', f: 'مُفِيدَة' },
    'bagus': { m: 'جَمِيل', f: 'جَمِيلَة' },
    'indah': { m: 'جَمِيل', f: 'جَمِيلَة' },
    'baik': { m: 'طَيِّب', f: 'طَيِّبَة' },
    'besar': { m: 'كَبِير', f: 'كَبِيرَة' },
    'kecil': { m: 'صَغِير', f: 'صَغِيرَة' },
    'baru': { m: 'جَدِيد', f: 'جَدِيدَة' },
    'lama': { m: 'قَدِيم', f: 'قَدِيمَة' },
    'mudah': { m: 'سَهْل', f: 'سَهْلَة' },
    'sulit': { m: 'صَعْب', f: 'صَعْبَة' },
    'benar': { m: 'صَحِيح', f: 'صَحِيحَة' },
    'banyak': { m: 'كَثِير', f: 'كَثِيرَة' }
  };

  var HARF_JAR_AR_SET = {
    'في': 1, 'من': 1, 'الي': 1, 'علي': 1, 'عن': 1
  };

  function inflectNoun(stemAr, isDefinite, iRabCase) {
    // iRabCase: 'marfu' | 'manshub' | 'majrur'
    if (isDefinite) {
      var prefix = 'الْ';
      var ending = iRabCase === 'majrur' ? '\u0650' : (iRabCase === 'manshub' ? '\u064E' : '\u064F');
      return prefix + stemAr + ending;
    }
    if (iRabCase === 'majrur') return stemAr + '\u064D';
    if (iRabCase === 'manshub') {
      // Kata berakhiran ة tidak ditambah Alif setelah fathatain
      return stemAr.slice(-1) === 'ة' ? (stemAr + '\u064B') : (stemAr + '\u064B\u0627');
    }
    return stemAr + '\u064C';
  }

  function applyAlifLamCase(word, iRabCase) {
    // Menghilangkan tanwin jika ada الـ dan menyesuaikan harakat akhir
    var clean = (word || '').trim();
    if (!clean) return clean;
    var bare = stripHarakat(clean);
    var hasAl = bare.indexOf('ال') === 0 || bare.indexOf('بال') === 0 || bare.indexOf('وال') === 0 || bare.indexOf('لل') === 0;
    var strippedEnd = clean.replace(/[\u064B-\u0650\u0652]+$/g, '');
    if (hasAl) {
      var chEnd = iRabCase === 'majrur' ? '\u0650' : (iRabCase === 'manshub' ? '\u064E' : '\u064F');
      return strippedEnd + chEnd;
    }
    return clean;
  }

  /**
   * Susun kalimat Arab sesuai kaidah Nahwu (Indonesia -> Arab) saat mode offline atau sebagai alternatif fushah
   */
  function composeGrammaticalArabic(indoText) {
    var norm = normId(indoText);
    if (!norm) return null;

    var tokens = norm.split(/\s+/);
    var idx = 0;
    var hasNegation = false;
    var isPast = false;
    var isFuture = false;
    var isQuestion = (indoText || '').indexOf('?') !== -1;

    // Deteksi kata tanya awal
    var qPrefix = '';
    if (tokens[0] === 'apakah') { qPrefix = 'هَلْ'; idx++; isQuestion = true; }
    else if (tokens[0] === 'dimana' || (tokens[0] === 'di' && tokens[1] === 'mana')) {
      qPrefix = 'أَيْنَ';
      idx += (tokens[0] === 'dimana' ? 1 : 2);
      isQuestion = true;
    } else if (tokens[0] === 'mengapa' || tokens[0] === 'kenapa') {
      qPrefix = 'لِمَاذَا'; idx++; isQuestion = true;
    } else if (tokens[0] === 'bagaimana') {
      qPrefix = 'كَيْفَ'; idx++; isQuestion = true;
    } else if (tokens[0] === 'kapan') {
      qPrefix = 'مَتَى'; idx++; isQuestion = true;
    }

    // Deteksi subjek awal
    var subjKey = null;
    var subjWord = null;
    if (idx < tokens.length && SUBJECT_KEYS[tokens[idx]]) {
      subjKey = SUBJECT_KEYS[tokens[idx]];
      subjWord = tokens[idx];
      idx++;
    } else if (idx < tokens.length && NOUN_VOCAB[tokens[idx]]) {
      subjWord = tokens[idx];
      subjKey = 'huwa';
      idx++;
    }

    // Deteksi penanda waktu / negasi
    while (idx < tokens.length) {
      var tk = tokens[idx];
      if (tk === 'sedang') { idx++; continue; }
      if (tk === 'tidak' || tk === 'bukan') { hasNegation = true; idx++; continue; }
      if (tk === 'sudah' || tk === 'telah') { isPast = true; idx++; continue; }
      if (tk === 'akan') { isFuture = true; idx++; continue; }
      break;
    }

    // Deteksi kata kerja utama
    var verbKey = null;
    var verb2Key = null;
    if (idx < tokens.length && VERB_CONJ[tokens[idx]]) {
      verbKey = tokens[idx];
      idx++;
      // Cek kata kerja berangkai (misal: "ingin membaca")
      if (idx < tokens.length && VERB_CONJ[tokens[idx]]) {
        verb2Key = tokens[idx];
        idx++;
      }
    }

    if (!verbKey && !subjWord && !qPrefix) return null;

    var outParts = [];
    if (qPrefix) outParts.push(qPrefix);

    var subjAr = subjKey
      ? (SUBJECT_AR[subjKey] || inflectNoun(NOUN_VOCAB[subjWord].ar, true, 'marfu'))
      : '';

    var builtVerb = '';
    if (verbKey) {
      var vc = VERB_CONJ[verbKey];
      var dhomir = subjKey || 'ana';
      if (isPast && dhomir === 'ana') builtVerb = vc.madhiAna;
      else if (isPast && dhomir === 'huwa') builtVerb = vc.madhiHuwa;
      else builtVerb = vc[dhomir] || vc.ana;

      if (hasNegation) builtVerb = 'لَا ' + builtVerb;
      else if (isFuture) builtVerb = 'سَـ' + builtVerb;
    }

    if (builtVerb) {
      // Pada kalimat Indonesia "saya ...", Fi'il Mudhari' sudah mengandung makna subjek, atau dapat memakai Jumlah Ismiyah
      if (subjKey && SUBJECT_AR[subjKey]) {
        outParts.push(SUBJECT_AR[subjKey]);
      } else if (subjAr) {
        outParts.push(subjAr);
      }
      outParts.push(builtVerb);
    } else if (subjAr) {
      outParts.push(subjAr);
      if (hasNegation) outParts.push('لَيْسَ');
    }

    if (verb2Key) {
      var vc2 = VERB_CONJ[verb2Key];
      var dhomir2 = subjKey || 'ana';
      // Setelah أَنْ, Fi'il Mudhari' menjadi Manshub (berharakat fathah di akhir untuk mufrad)
      var v2Form = (vc2[dhomir2] || vc2.ana).replace(/\u064F$/, '\u064E');
      outParts.push('أَنْ ' + v2Form);
    }

    // Sisa kalimat: Objek (Manshub) atau Keterangan (Harf Jar + Majrur) atau Khabar/Sifat
    var currentCase = builtVerb ? 'manshub' : 'marfu';
    var lastNounGender = 'm';
    var lastNounDef = false;

    for (var i = idx; i < tokens.length; i++) {
      var w = tokens[i];
      var nextW = i + 1 < tokens.length ? tokens[i + 1] : '';
      var bi = w + ' ' + nextW;

      if (HARF_JAR_MAP[bi]) {
        outParts.push(HARF_JAR_MAP[bi]);
        currentCase = 'majrur';
        i++;
        continue;
      }
      if (HARF_JAR_MAP[w]) {
        outParts.push(HARF_JAR_MAP[w]);
        currentCase = 'majrur';
        continue;
      }
      if (NOUN_VOCAB[bi]) {
        var nb = NOUN_VOCAB[bi];
        if (nb.fixed) {
          outParts.push(nb.ar);
        } else {
          outParts.push(inflectNoun(nb.ar, !!nb.defDefault || currentCase === 'majrur', currentCase));
        }
        lastNounGender = nb.gender;
        lastNounDef = !!nb.defDefault || currentCase === 'majrur';
        i++;
        continue;
      }
      if (NOUN_VOCAB[w]) {
        var n = NOUN_VOCAB[w];
        // Cek apakah diikuti kata tunjuk "ini/itu" -> jadikan Ma'rifah (ber-الـ)
        var followedByDem = (nextW === 'ini' || nextW === 'itu');
        var isDef = !!n.defDefault || followedByDem || (currentCase === 'majrur');
        var nounAr = inflectNoun(n.ar, isDef, currentCase);
        if (followedByDem) {
          var dem = nextW === 'ini' ? (n.gender === 'f' ? 'هٰذِهِ' : 'هٰذَا') : (n.gender === 'f' ? 'تِلْكَ' : 'ذٰلِكَ');
          outParts.push(dem + ' ' + nounAr);
          i++;
        } else {
          outParts.push(nounAr);
        }
        lastNounGender = n.gender;
        lastNounDef = isDef;
        continue;
      }
      if (ADJ_VOCAB[w]) {
        var adj = ADJ_VOCAB[w][lastNounGender === 'f' ? 'f' : 'm'];
        outParts.push(inflectNoun(adj, lastNounDef && builtVerb !== '', builtVerb ? currentCase : 'marfu'));
        continue;
      }
      if (w === 'hari' && nextW === 'ini') {
        outParts.push('الْيَوْمَ');
        i++;
        continue;
      }
      if (w === 'sekarang') { outParts.push('الْآنَ'); continue; }
      if (w === 'besok') { outParts.push('غَدًا'); continue; }
      if (w === 'kemarin') { outParts.push('أَمْسِ'); continue; }
      if (w === 'sangat') { outParts.push('جِدًّا'); continue; }
      if (w === 'dan') { outParts.push('وَ'); continue; }

      // Fallback kata dari IlmuDict
      if (global.IlmuDict && global.IlmuDict.translateOffline) {
        var single = global.IlmuDict.translateOffline(w, 'id', 'ar');
        if (single && single.matched > 0 && single.text) {
          outParts.push(currentCase === 'majrur' ? applyAlifLamCase(single.text, 'majrur') : single.text);
          continue;
        }
      }
      outParts.push(w);
    }

    var sentence = outParts.join(' ').replace(/\s+/g, ' ').trim();
    if (isQuestion && sentence.slice(-1) !== '؟') sentence += '؟';

    // Buat alternatif Jumlah Fi'liyah jika kalimat punya subjek kata benda + kata kerja
    var altFiliyah = '';
    if (subjWord && NOUN_VOCAB[subjWord] && builtVerb) {
      var restAfterVerb = outParts.slice(qPrefix ? 3 : 2).join(' ');
      altFiliyah = (qPrefix ? qPrefix + ' ' : '') + builtVerb + ' ' + subjAr + (restAfterVerb ? ' ' + restAfterVerb : '');
      if (isQuestion && altFiliyah.slice(-1) !== '؟') altFiliyah += '؟';
    }

    return {
      text: sentence,
      altFiliyah: altFiliyah
    };
  }

  /**
   * Periksa kualitas tata bahasa Arab (Nahwu & Imla') pada teks Arab dan hasilkan saran perbaikan + rekomendasi kalimat
   */
  function analyzeArabicGrammarAndSuggestions(arabicText, direction, sourceIndoText, onlineAlternatives) {
    var suggestions = [];
    var seenTexts = {};

    function pushSuggestion(type, title, text, note, actionType) {
      var clean = (text || '').trim();
      if (!clean || seenTexts[clean]) return;
      seenTexts[clean] = true;
      suggestions.push({
        type: type, // 'correction' | 'fushah' | 'gender' | 'alternative' | 'tip'
        title: title,
        text: clean,
        note: note || '',
        actionType: actionType || 'apply' // 'apply' | 'copy' | 'info'
      });
    }

    var ar = (arabicText || '').trim();
    if (!ar) return suggestions;

    // 1. Cek kesalahan klasik: الـ berkumpul dengan Tanwin (misal الْكِتَابٌ -> الْكِتَابُ)
    var fixedAlTanwin = ar.replace(/(ال[\u0621-\u064A\u064B-\u0652\u0670]+?)(\u064C|\u064D|\u064B\u0627?)(?=\s|$|[،؛؟.])/g, function (_, stem, tw) {
      var rep = tw === '\u064D' ? '\u0650' : (tw.indexOf('\u064B') === 0 ? '\u064E' : '\u064F');
      return stem + rep;
    });
    if (fixedAlTanwin !== ar) {
      pushSuggestion(
        'correction',
        'Perbaikan Kaidah الـ (Tanwin Dihapus)',
        fixedAlTanwin,
        'Dalam kaidah Nahwu, kata yang diawali الـ (Alif-Lam) tidak boleh memakai tanwin (ٌ ٍ ً).',
        direction === 'ar-id' ? 'apply-source' : 'apply-target'
      );
    }

    // 2. Cek kesesuaian Harf Jar + Isim sesudahnya (harus Majrur/Kasrah)
    var tokens = ar.split(/\s+/);
    var jarFixedTokens = tokens.slice();
    var hasJarFix = false;
    for (var i = 0; i < tokens.length - 1; i++) {
      var currNorm = normAr(tokens[i]);
      if (HARF_JAR_AR_SET[currNorm]) {
        var nextTok = tokens[i + 1];
        var nextBare = stripHarakat(nextTok);
        if (nextBare.indexOf('ال') === 0 && /[\u064E\u064F\u064B\u064C]$/.test(nextTok)) {
          jarFixedTokens[i + 1] = applyAlifLamCase(nextTok, 'majrur');
          hasJarFix = true;
        }
      }
    }
    if (hasJarFix) {
      pushSuggestion(
        'correction',
        'Perbaikan Harf Jar (Majrur Kasrah)',
        jarFixedTokens.join(' '),
        'Kata benda setelah huruf Jar (فِي، مِنْ، إِلَى، عَلَى، عَنْ) wajib berharakat Kasrah (Majrur).',
        direction === 'ar-id' ? 'apply-source' : 'apply-target'
      );
    }

    // 3. Cek kesesuaian Dhomir + Fi'il Mudhari' (misal: أَنَا يَقْرَأُ -> أَنَا أَقْرَأُ)
    var dhomirFix = ar;
    dhomirFix = dhomirFix.replace(/أَنَا\s+ي([\u0621-\u064A])/g, 'أَنَا أ$1');
    dhomirFix = dhomirFix.replace(/نَحْنُ\s+ي([\u0621-\u064A])/g, 'نَحْنُ ن$1');
    if (dhomirFix !== ar) {
      pushSuggestion(
        'correction',
        'Kesesuaian Dhomir & Fi\'il Mudhari\'',
        dhomirFix,
        'Untuk subjek أَنَا (saya) kata kerja diawali أَ, dan untuk نَحْنُ (kami) diawali نَ.',
        direction === 'ar-id' ? 'apply-source' : 'apply-target'
      );
    }

    // 4. Cek kalimat tanya berbahasa Arab (ganti ? dengan ؟)
    if (ar.indexOf('?') !== -1) {
      pushSuggestion(
        'correction',
        'Tanda Tanya Arab Baku (؟)',
        ar.replace(/\?/g, '؟'),
        'Penulisan Arab baku menggunakan tanda tanya menghadap kanan (؟).',
        direction === 'ar-id' ? 'apply-source' : 'apply-target'
      );
    }

    // 5. Jika mode Indonesia -> Arab, buat rekomendasi struktur Fushah & Gender (Mudzakkar/Mu'annats)
    if (direction === 'id-ar') {
      var composed = composeGrammaticalArabic(sourceIndoText);
      if (composed && composed.text && normAr(composed.text) !== normAr(ar)) {
        pushSuggestion(
          'fushah',
          'Rekomendasi Berharakat Lengkap (Fushah)',
          composed.text,
          'Disusun lengkap dengan harakat I\'rab (Subjek Marfu\', Objek Manshub, Jar Majrur).',
          'apply-target'
        );
      }
      if (composed && composed.altFiliyah && normAr(composed.altFiliyah) !== normAr(ar)) {
        pushSuggestion(
          'fushah',
          'Gaya Jumlah Fi\'liyah (Kata Kerja di Awal)',
          composed.altFiliyah,
          'Dalam bahasa Arab Fushah, memulai kalimat berita dengan kata kerja (Fi\'il) lebih fasih.',
          'apply-target'
        );
      }

      // Rekomendasi versi Mu'annats jika terdeteksi bentuk Mudzakkar untuk "kamu" atau sapaan
      if (/أَنْتَ|كَيْفَ حَالُكَ|مَا اسْمُكَ|جَزَاكَ|فِيكَ/.test(ar)) {
        var fem = ar
          .replace(/أَنْتَ/g, 'أَنْتِ')
          .replace(/حَالُكَ/g, 'حَالُكِ')
          .replace(/اسْمُكَ/g, 'اسْمُكِ')
          .replace(/جَزَاكَ/g, 'جَزَاكِ')
          .replace(/فِيكَ/g, 'فِيكِ')
          .replace(/مِنْ فَضْلِكَ/g, 'مِنْ فَضْلِكِ');
        if (fem !== ar) {
          pushSuggestion(
            'gender',
            'Opsi untuk Lawan Bicara Perempuan (Mu\'annats)',
            fem,
            'Gunakan harakat Kasrah pada akhiran ـكِ (anti / -ki) jika berbicara dengan perempuan.',
            'apply-target'
          );
        }
      }

      // Jika kalimat Arab hasil terjemahan belum diawali Jumlah Fi'liyah padahal mengandung subjek + fi'il mudhari'
      var mSubjVerb = ar.match(/^(أَنَا|نَحْنُ)\s+([\u0621-\u064A\u064B-\u0652]+)(.*)$/);
      if (mSubjVerb) {
        var concise = (mSubjVerb[2] + mSubjVerb[3]).trim();
        pushSuggestion(
          'fushah',
          'Bentuk Ringkas Fasih (Dhomir Mustatir)',
          concise,
          'Dalam bahasa Arab, subjek "' + mSubjVerb[1] + '" sudah tersirat pada awalan kata kerja sehingga lebih ringkas dan alami.',
          'apply-target'
        );
      }
    } else {
      // Mode Arab -> Indonesia: jika susunan Subjek + Fi'il, sarankan susunan Jumlah Fi'liyah
      var mArSubj = ar.match(/^([\u0621-\u064A\u064B-\u0652]+)\s+(ي[\u0621-\u064A\u064B-\u0652]+|ت[\u0621-\u064A\u064B-\u0652]+)(\s+.*)?$/);
      if (mArSubj && normAr(mArSubj[1]).indexOf('ال') === 0) {
        var filiyahVariant = (mArSubj[2] + ' ' + mArSubj[1] + (mArSubj[3] || '')).trim();
        pushSuggestion(
          'fushah',
          'Variasi Jumlah Fi\'liyah (Lebih Fasih)',
          filiyahVariant,
          'Memindahkan kata kerja (' + mArSubj[2] + ') ke depan subjek adalah struktur kalimat Arab Fushah yang umum dalam kitab & berita.',
          'apply-source'
        );
      }
    }

    // 6. Tambahkan variasi terjemahan alternatif dari layanan online (jika ada)
    if (Array.isArray(onlineAlternatives)) {
      for (var j = 0; j < onlineAlternatives.length; j++) {
        var alt = onlineAlternatives[j];
        if (alt && alt.trim()) {
          pushSuggestion(
            'alternative',
            'Alternatif Terjemahan #' + (j + 1),
            alt.trim(),
            'Pilihan padanan kalimat lain yang sesuai konteks.',
            direction === 'id-ar' ? 'apply-target' : 'use-translation'
          );
        }
      }
    }

    return suggestions.slice(0, 5);
  }

  global.IlmuGrammar = {
    composeGrammaticalArabic: composeGrammaticalArabic,
    analyzeArabicGrammarAndSuggestions: analyzeArabicGrammarAndSuggestions
  };
})(window);
