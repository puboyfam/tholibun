(function () {
  'use strict';

  // ---- Konstanta Keyboard Arab & Harakat ----
  var SHADDA = '\u0651';
  var VOWELS_AND_SUKUN = {
    '\u064E': true, '\u0650': true, '\u064F': true, '\u0652': true,
    '\u064B': true, '\u064D': true, '\u064C': true, '\u0670': true, '\u0653': true
  };
  var ALL_HARAKAT_REGEX = /[\u064B-\u065F\u0670\u06D6-\u06ED]/;

  var HARAKAT_KEYS = [
    { ch: '\u064E', display: '\u0640\u064E', name: 'Fathah' },
    { ch: '\u0650', display: '\u0640\u0650', name: 'Kasrah' },
    { ch: '\u064F', display: '\u0640\u064F', name: 'Dhammah' },
    { ch: '\u0652', display: '\u0640\u0652', name: 'Sukun' },
    { ch: '\u0651', display: '\u0640\u0651', name: 'Syaddah' },
    { ch: '\u064B', display: '\u0640\u064B', name: 'Fathatain' },
    { ch: '\u064D', display: '\u0640\u064D', name: 'Kasratain' },
    { ch: '\u064C', display: '\u0640\u064C', name: 'Dhammatain' },
    { ch: '\u0670', display: '\u0640\u0670', name: 'Alif Tegak' },
    { ch: '\u0653', display: '\u0627\u0653', name: 'Maddah' }
  ];

  var LAYOUTS = {
    standard: [
      ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
      ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط'],
      ['ذ', 'ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ'],
      ['أ', 'إ', 'آ', 'ٱ', 'ـ', '،', '؛', '؟']
    ],
    hijaiyah: [
      ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر'],
      ['ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف'],
      ['ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', 'ة', 'ى'],
      ['أ', 'إ', 'آ', 'ؤ', 'ئ', 'ء', 'لا', '،', '؟']
    ],
    symbols: [
      ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '٠'],
      ['،', '؛', '؟', '!', '.', ':', '-', 'ـ', '٪'],
      ['«', '»', '(', ')', '[', ']', '"', "'", '/']
    ]
  };

  var HAMZAH_SET = { 'أ': 1, 'إ': 1, 'آ': 1, 'ٱ': 1, 'ؤ': 1, 'ئ': 1, 'ء': 1, 'لا': 1 };

  // ---- State Aplikasi ----
  var state = {
    direction: 'ar-id',
    kbLayout: 'standard',
    kbVisible: true,
    allowSystemKb: false,
    fontSizeIndex: 1,
    fontClasses: ['font-size-medium', 'font-size-large', 'font-size-xlarge'],
    voiceRate: 1.0,
    dark: false,
    showHarakat: true,
    showHarakatNames: true,
    sourceHarakatBackup: '',
    activeDrawerTab: 'history',
    lastResult: null,
    reqSeq: 0,
    debounceTimer: null,
    speakingAudio: null,
    // State Input Audio
    recognition: null,
    isRecording: false,
    selectedAudioFile: null,
    selectedAudioObjectUrl: null,
    // State Analisis Kata Dasar (Isim Mufrad / Mutsanna / Jama')
    morphExpanded: false,
    morphSourceText: '',
    morphTokens: [],
    selectedTokenIdx: 0,
    selectedAnalysis: null,
    selectedForm: 'mufrad',
    selectedPreviewCase: 'marfu'
  };

  var STORAGE_KEYS = {
    PREFS: 'mutarjim_prefs_v1',
    CACHE: 'mutarjim_cache_v2',
    HISTORY: 'mutarjim_history_v1',
    FAVS: 'mutarjim_favs_v1',
    GEMINI_KEY: 'mutarjim_gemini_key_v1'
  };

  var pendingNativeCallbacks = {};
  var translationCache = loadJson(STORAGE_KEYS.CACHE, {});

  function $(id) { return document.getElementById(id); }
  var el = {
    netStatus: $('netStatus'),
    netStatusText: $('netStatusText'),
    btnFontDown: $('btnFontDown'),
    btnFontUp: $('btnFontUp'),
    btnSpeed: $('btnSpeed'),
    speedLabel: $('speedLabel'),
    btnHistory: $('btnHistory'),
    btnTheme: $('btnTheme'),
    btnFromLang: $('btnFromLang'),
    btnToLang: $('btnToLang'),
    fromLangName: $('fromLangName'),
    toLangName: $('toLangName'),
    btnSwap: $('btnSwap'),
    sourceLangLabel: $('sourceLangLabel'),
    targetLangLabel: $('targetLangLabel'),
    charCount: $('charCount'),
    engineBadge: $('engineBadge'),
    btnMicAudio: $('btnMicAudio'),
    micBtnLabel: $('micBtnLabel'),
    btnFileAudio: $('btnFileAudio'),
    audioFileInput: $('audioFileInput'),
    audioLiveBar: $('audioLiveBar'),
    audioLiveText: $('audioLiveText'),
    audioLangSelect: $('audioLangSelect'),
    btnStopMic: $('btnStopMic'),
    audioFileBar: $('audioFileBar'),
    audioFileName: $('audioFileName'),
    btnAudioKeyToggle: $('btnAudioKeyToggle'),
    btnCloseAudioFile: $('btnCloseAudioFile'),
    uploadedAudioPlayer: $('uploadedAudioPlayer'),
    audioKeyBox: $('audioKeyBox'),
    geminiKeyInput: $('geminiKeyInput'),
    btnSaveAudioKey: $('btnSaveAudioKey'),
    btnTranscribeAudioFile: $('btnTranscribeAudioFile'),
    btnPlayAndMic: $('btnPlayAndMic'),
    btnStripHarakat: $('btnStripHarakat'),
    btnSpeakSource: $('btnSpeakSource'),
    btnCopySource: $('btnCopySource'),
    btnClear: $('btnClear'),
    sourceInput: $('sourceInput'),
    btnToggleKb: $('btnToggleKb'),
    kbToggleLabel: $('kbToggleLabel'),
    btnSysKb: $('btnSysKb'),
    sysKbLabel: $('sysKbLabel'),
    btnTranslate: $('btnTranslate'),
    btnToggleHarakat: $('btnToggleHarakat'),
    harakatToggleLabel: $('harakatToggleLabel'),
    btnSaveFav: $('btnSaveFav'),
    btnSpeakTarget: $('btnSpeakTarget'),
    btnCopyTarget: $('btnCopyTarget'),
    targetOutput: $('targetOutput'),
    translitOutput: $('translitOutput'),
    suggestionsBox: $('suggestionsBox'),
    suggestionsList: $('suggestionsList'),
    latencyInfo: $('latencyInfo'),
    btnStopVoice: $('btnStopVoice'),
    // Morph Panel
    btnToggleMorph: $('btnToggleMorph'),
    morphToggleLabel: $('morphToggleLabel'),
    morphSubInfo: $('morphSubInfo'),
    morphTokensBar: $('morphTokensBar'),
    morphDetail: $('morphDetail'),
    morphCurrentNumber: $('morphCurrentNumber'),
    morphPosLabel: $('morphPosLabel'),
    morphCuratedBadge: $('morphCuratedBadge'),
    morphMufradAr: $('morphMufradAr'),
    morphMufradMeaning: $('morphMufradMeaning'),
    btnSpeakMufrad: $('btnSpeakMufrad'),
    btnCopyMufrad: $('btnCopyMufrad'),
    morphExplanation: $('morphExplanation'),
    morphOptionsWrap: $('morphOptionsWrap'),
    morphFormsGrid: $('morphFormsGrid'),
    morphRuleNote: $('morphRuleNote'),
    morphSentencePreview: $('morphSentencePreview'),
    previewCaseToggle: $('previewCaseToggle'),
    morphPreviewAr: $('morphPreviewAr'),
    btnSpeakPreview: $('btnSpeakPreview'),
    btnApplyToSentence: $('btnApplyToSentence'),
    // Keyboard & Drawer
    arabicKeyboard: $('arabicKeyboard'),
    harakatStrip: $('harakatStrip'),
    keysContainer: $('keysContainer'),
    chkShowHarakat: $('chkShowHarakat'),
    chkHarakatNames: $('chkHarakatNames'),
    keyNewline: $('keyNewline'),
    keySpace: $('keySpace'),
    keyClearHarakatChar: $('keyClearHarakatChar'),
    keyBackspace: $('keyBackspace'),
    drawerBackdrop: $('drawerBackdrop'),
    historyDrawer: $('historyDrawer'),
    btnCloseDrawer: $('btnCloseDrawer'),
    drawerList: $('drawerList'),
    btnClearHistory: $('btnClearHistory'),
    toast: $('toast')
  };

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  var toastTimer = null;
  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.toast.classList.add('hidden');
    }, 2200);
  }

  function hapticTap() {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.vibrateTap === 'function') {
        window.AndroidBridge.vibrateTap();
      }
    } catch (_) {}
  }

  function getCaretRange(input) {
    var len = input.value.length;
    var s = typeof input.selectionStart === 'number' ? input.selectionStart : len;
    var e = typeof input.selectionEnd === 'number' ? input.selectionEnd : len;
    return { start: s, end: e };
  }

  function setCaretPos(input, pos) {
    try { input.setSelectionRange(pos, pos); } catch (_) {}
  }

  function formatArabicDisplay(text) {
    if (!text) return '';
    return state.showHarakat ? text : window.IlmuDict.stripHarakat(text);
  }

  function applyHarakatDisplayOption(withSourceToggle) {
    if (el.btnToggleHarakat) {
      el.btnToggleHarakat.classList.toggle('active-toggle', state.showHarakat);
    }
    if (el.harakatToggleLabel) {
      el.harakatToggleLabel.textContent = state.showHarakat ? 'Harakat: ON' : 'Harakat: OFF';
    }
    if (el.chkShowHarakat) {
      el.chkShowHarakat.checked = state.showHarakat;
    }
    if (el.harakatStrip && el.harakatStrip.parentElement) {
      el.harakatStrip.parentElement.classList.toggle('hidden', !state.showHarakat);
    }
    if (el.chkHarakatNames && el.chkHarakatNames.parentElement) {
      el.chkHarakatNames.parentElement.classList.toggle('hidden', !state.showHarakat);
    }

    if (withSourceToggle && el.sourceInput) {
      var cur = el.sourceInput.value;
      if (!state.showHarakat) {
        if (ALL_HARAKAT_REGEX.test(cur)) {
          state.sourceHarakatBackup = cur;
          el.sourceInput.value = window.IlmuDict.stripHarakat(cur);
          updateCharCount();
        }
      } else if (state.sourceHarakatBackup) {
        if (window.IlmuDict.stripHarakat(state.sourceHarakatBackup) === window.IlmuDict.stripHarakat(cur)) {
          el.sourceInput.value = state.sourceHarakatBackup;
          updateCharCount();
        }
      }
    }

    if (state.lastResult && state.lastResult.rawResObj) {
      renderTranslationResult(
        state.lastResult.src,
        state.lastResult.rawResObj,
        state.lastResult.sl,
        state.lastResult.tl,
        state.lastResult.ms,
        state.lastResult.fromCache
      );
    } else if (state.morphSourceText) {
      refreshMorphologyPanel(state.morphSourceText);
    }
  }

  function transliterateArabic(text) {
    if (!text || !/[\u0600-\u06FF]/.test(text)) return '';
    if (!ALL_HARAKAT_REGEX.test(text)) return '';

    var map = {
      'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'ā', 'ٱ': '',
      'ب': 'b', 'ت': 't', 'ث': 'ts', 'ج': 'j', 'ح': 'ḥ', 'خ': 'kh',
      'د': 'd', 'ذ': 'dz', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sy',
      'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': "'", 'غ': 'gh',
      'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n',
      'ه': 'h', 'و': 'w', 'ي': 'y', 'ى': 'ā', 'ة': 'h', 'ء': "'",
      'ؤ': "'", 'ئ': "'"
    };
    var vowels = {
      '\u064E': 'a', '\u0650': 'i', '\u064F': 'u',
      '\u064B': 'an', '\u064D': 'in', '\u064C': 'un',
      '\u0652': '', '\u0670': 'ā', '\u0653': 'ā'
    };

    var res = '';
    var chars = text.split('');
    for (var i = 0; i < chars.length; i++) {
      var c = chars[i];
      if (c === '\u0651') {
        var prev = res.slice(-1);
        if (prev && /[a-zḥṣḍṭẓ]/i.test(prev)) res += prev;
      } else if (vowels[c] !== undefined) {
        res += vowels[c];
      } else if (map[c] !== undefined) {
        res += map[c];
      } else if (c === '،') {
        res += ',';
      } else if (c === '؟') {
        res += '?';
      } else if (c === '؛') {
        res += ';';
      } else if (!ALL_HARAKAT_REGEX.test(c)) {
        res += c;
      }
    }
    return res.replace(/\s+/g, ' ').trim();
  }

  function escapeHtml(str) {
    return (str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---- Keyboard Arab & Harakat ----
  function renderKeyboard() {
    el.harakatStrip.innerHTML = '';
    HARAKAT_KEYS.forEach(function (hk) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'harakat-key';
      btn.setAttribute('aria-label', hk.name);
      btn.innerHTML = '<span class="hk-glyph" dir="rtl">' + hk.display + '</span><span class="hk-name">' + hk.name + '</span>';
      btn.addEventListener('click', function () {
        hapticTap();
        insertHarakat(hk.ch);
      });
      el.harakatStrip.appendChild(btn);
    });

    var rows = LAYOUTS[state.kbLayout] || LAYOUTS.standard;
    el.keysContainer.innerHTML = '';
    rows.forEach(function (row) {
      var rowDiv = document.createElement('div');
      rowDiv.className = 'key-row';
      rowDiv.style.gridTemplateColumns = 'repeat(' + row.length + ', minmax(0, 1fr))';
      row.forEach(function (ch) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ar-key' + (HAMZAH_SET[ch] ? ' hamzah-variant' : '');
        btn.textContent = ch;
        btn.addEventListener('click', function () {
          hapticTap();
          insertTextAtCursor(ch);
        });
        rowDiv.appendChild(btn);
      });
      el.keysContainer.appendChild(rowDiv);
    });
  }

  function insertTextAtCursor(str) {
    var input = el.sourceInput;
    var range = getCaretRange(input);
    input.value = input.value.slice(0, range.start) + str + input.value.slice(range.end);
    setCaretPos(input, range.start + str.length);
    focusInputWithoutSystemKbIfNeeded();
    onInputChanged();
  }

  function insertHarakat(mark) {
    var input = el.sourceInput;
    var range = getCaretRange(input);
    var start = range.start;
    var end = range.end;
    var val = input.value;

    if (start !== end) { insertTextAtCursor(mark); return; }
    if (start === 0) { showToast('Ketik huruf Arab dahulu sebelum memberi tanda baca'); return; }

    var clusterStart = start - 1;
    while (clusterStart > 0 && ALL_HARAKAT_REGEX.test(val.charAt(clusterStart))) {
      clusterStart--;
    }
    var baseChar = val.charAt(clusterStart);
    if (!/[\u0621-\u064A\u0671-\u06D3]/.test(baseChar)) {
      insertTextAtCursor(mark);
      return;
    }

    var existingMarks = val.slice(clusterStart + 1, start);
    var hasShadda = existingMarks.indexOf(SHADDA) !== -1;
    var vowel = '';
    for (var i = 0; i < existingMarks.length; i++) {
      var m = existingMarks.charAt(i);
      if (VOWELS_AND_SUKUN[m]) vowel = m;
    }
    if (mark === SHADDA) hasShadda = !hasShadda;
    else vowel = (vowel === mark) ? '' : mark;

    var newCluster = baseChar + (hasShadda ? SHADDA : '') + vowel;
    input.value = val.slice(0, clusterStart) + newCluster + val.slice(start);
    setCaretPos(input, clusterStart + newCluster.length);
    focusInputWithoutSystemKbIfNeeded();
    onInputChanged();
  }

  function clearHarakatBeforeCursor() {
    var input = el.sourceInput;
    var pos = getCaretRange(input).start;
    if (pos === 0) return;
    var val = input.value;
    var i = pos - 1;
    while (i >= 0 && ALL_HARAKAT_REGEX.test(val.charAt(i))) i--;
    if (i < pos - 1) {
      input.value = val.slice(0, i + 1) + val.slice(pos);
      setCaretPos(input, i + 1);
      onInputChanged();
    }
  }

  function backspaceAtCursor() {
    var input = el.sourceInput;
    var range = getCaretRange(input);
    var start = range.start;
    var end = range.end;
    var val = input.value;

    if (start !== end) {
      input.value = val.slice(0, start) + val.slice(end);
      setCaretPos(input, start);
    } else if (start > 0) {
      input.value = val.slice(0, start - 1) + val.slice(start);
      setCaretPos(input, start - 1);
    }
    focusInputWithoutSystemKbIfNeeded();
    onInputChanged();
  }

  function focusInputWithoutSystemKbIfNeeded() {
    if (state.direction === 'ar-id' && state.kbVisible && !state.allowSystemKb) {
      el.sourceInput.setAttribute('inputmode', 'none');
    } else {
      el.sourceInput.removeAttribute('inputmode');
    }
    try { el.sourceInput.focus(); } catch (_) {}
  }

  // ---- Mesin Terjemahan (Cache -> Native AndroidBridge / Web -> Nahwu Offline) ----
  function getSourceAndTargetLang() {
    return state.direction === 'ar-id' ? { sl: 'ar', tl: 'id' } : { sl: 'id', tl: 'ar' };
  }

  function makeCacheKey(sl, tl, text) {
    return sl + '>' + tl + ':' + text.trim();
  }

  function saveCacheEntry(key, result) {
    translationCache[key] = result;
    var keys = Object.keys(translationCache);
    if (keys.length > 260) delete translationCache[keys[0]];
    saveJson(STORAGE_KEYS.CACHE, translationCache);
  }

  window.__onNativeTranslateResult = function (reqId, payloadJson) {
    var cb = pendingNativeCallbacks[reqId];
    if (!cb) return;
    delete pendingNativeCallbacks[reqId];
    try {
      var parsed = JSON.parse(payloadJson);
      if (parsed && parsed.error) cb.reject(new Error(parsed.message || 'Offline'));
      else cb.resolve(parsed);
    } catch (e) {
      cb.reject(e);
    }
  };

  function translateViaAndroidBridge(text, sl, tl) {
    return new Promise(function (resolve, reject) {
      var id = 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      var timer = setTimeout(function () {
        delete pendingNativeCallbacks[id];
        reject(new Error('Native timeout'));
      }, 4500);

      pendingNativeCallbacks[id] = {
        resolve: function (data) { clearTimeout(timer); resolve(data); },
        reject: function (err) { clearTimeout(timer); reject(err); }
      };
      window.AndroidBridge.translate(id, text, sl, tl);
    });
  }

  function httpGetJson(url, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', url, true);
      xhr.timeout = timeoutMs || 3500;
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        if (xhr.status >= 200 && xhr.status < 300) {
          try { resolve(JSON.parse(xhr.responseText)); } catch (e) { reject(e); }
        } else {
          reject(new Error('HTTP ' + xhr.status));
        }
      };
      xhr.ontimeout = function () { reject(new Error('Timeout')); };
      xhr.onerror = function () { reject(new Error('Network error')); };
      xhr.send();
    });
  }

  function translateViaGoogleWeb(text, sl, tl) {
    var url =
      'https://translate.googleapis.com/translate_a/single?client=gtx' +
      '&sl=' + encodeURIComponent(sl) +
      '&tl=' + encodeURIComponent(tl) +
      '&dt=t&dt=at&dt=bd&dt=rm&q=' + encodeURIComponent(text);

    return httpGetJson(url, 3400).then(function (data) {
      if (!Array.isArray(data) || !Array.isArray(data[0])) throw new Error('Format tidak valid');
      var translated = '';
      var roman = '';
      for (var i = 0; i < data[0].length; i++) {
        var seg = data[0][i];
        if (Array.isArray(seg)) {
          if (seg[0]) translated += seg[0];
          if (seg[2]) roman += (roman ? ' ' : '') + seg[2];
          else if (seg[3]) roman += (roman ? ' ' : '') + seg[3];
        }
      }

      var alts = [];
      if (Array.isArray(data[5])) {
        for (var j = 0; j < data[5].length; j++) {
          var block = data[5][j];
          if (Array.isArray(block) && Array.isArray(block[2])) {
            for (var k = 0; k < block[2].length; k++) {
              var cand = block[2][k] && block[2][k][0];
              if (cand && cand.trim() && cand.trim() !== translated.trim() && alts.indexOf(cand.trim()) === -1) {
                alts.push(cand.trim());
              }
            }
          }
        }
      }

      return {
        text: translated.trim(),
        translit: roman.trim(),
        alternatives: alts.slice(0, 3),
        engine: 'Online Cepat'
      };
    });
  }

  function translateViaMyMemory(text, sl, tl) {
    var url =
      'https://api.mymemory.translated.net/get?q=' +
      encodeURIComponent(text) +
      '&langpair=' + sl + '|' + tl;

    return httpGetJson(url, 3200).then(function (data) {
      var t = data && data.responseData && data.responseData.translatedText;
      if (!t) throw new Error('Kosong');
      return { text: t.trim(), translit: '', alternatives: [], engine: 'Online Cadangan' };
    });
  }

  function performTranslate(immediate) {
    var raw = el.sourceInput.value.trim();
    var seq = ++state.reqSeq;

    if (!raw) {
      state.lastResult = null;
      el.targetOutput.innerHTML = '<span class="placeholder-text">Hasil terjemahan akan muncul secara cepat di sini...</span>';
      el.translitOutput.classList.add('hidden');
      el.suggestionsBox.classList.add('hidden');
      el.suggestionsList.innerHTML = '';
      el.engineBadge.textContent = 'Siap';
      el.engineBadge.className = 'engine-badge';
      el.latencyInfo.textContent = 'Ketik kalimat atau rekam suara untuk menerjemahkan';
      refreshMorphologyPanel('');
      return;
    }

    var langs = getSourceAndTargetLang();
    var sl = langs.sl;
    var tl = langs.tl;
    var cacheKey = makeCacheKey(sl, tl, raw);
    var t0 = Date.now();

    if (sl === 'ar') {
      refreshMorphologyPanel(raw);
    }

    if (translationCache[cacheKey]) {
      renderTranslationResult(raw, translationCache[cacheKey], sl, tl, Date.now() - t0, true);
      return;
    }

    var offlinePre = window.IlmuDict.translateOffline(raw, sl, tl);
    if (offlinePre.mode === 'offline-phrase') {
      var resObj = {
        text: offlinePre.text,
        translit: transliterateArabic(sl === 'ar' ? raw : offlinePre.text),
        alternatives: [],
        engine: 'Kamus Instan'
      };
      renderTranslationResult(raw, resObj, sl, tl, Date.now() - t0, false);
      if (immediate) addToHistory(raw, resObj.text, sl, tl);
      return;
    }

    el.engineBadge.textContent = 'Menerjemahkan...';
    el.engineBadge.className = 'engine-badge';

    var txPromise;
    if (window.AndroidBridge && typeof window.AndroidBridge.translate === 'function') {
      txPromise = translateViaAndroidBridge(raw, sl, tl);
    } else {
      txPromise = translateViaGoogleWeb(raw, sl, tl).catch(function () {
        return translateViaMyMemory(raw, sl, tl);
      });
    }

    txPromise
      .then(function (res) {
        if (res && res.text) saveCacheEntry(cacheKey, res);
        return res;
      })
      .catch(function () {
        if (sl === 'id' && tl === 'ar' && window.IlmuGrammar) {
          var gram = window.IlmuGrammar.composeGrammaticalArabic(raw);
          if (gram && gram.text) {
            return {
              text: gram.text,
              translit: transliterateArabic(gram.text),
              alternatives: gram.altFiliyah ? [gram.altFiliyah] : [],
              engine: 'Nahwu Offline'
            };
          }
        }
        return {
          text: offlinePre.text,
          translit: transliterateArabic(sl === 'ar' ? raw : offlinePre.text),
          alternatives: [],
          engine: offlinePre.matched > 0 ? 'Kamus Offline' : 'Offline (Sambungkan Internet)'
        };
      })
      .then(function (finalResult) {
        if (seq !== state.reqSeq) return;
        var elapsed = Math.max(1, Date.now() - t0);
        renderTranslationResult(raw, finalResult, sl, tl, elapsed, false);
        if (immediate) addToHistory(raw, finalResult.text, sl, tl);
      });
  }

  function renderSuggestions(src, resObj, sl, tl) {
    if (!window.IlmuGrammar) return;
    var arabicSubject = sl === 'ar' ? src : resObj.text;
    var suggestions = window.IlmuGrammar.analyzeArabicGrammarAndSuggestions(
      arabicSubject,
      state.direction,
      sl === 'id' ? src : '',
      resObj.alternatives || []
    );

    if (!suggestions.length) {
      el.suggestionsBox.classList.add('hidden');
      el.suggestionsList.innerHTML = '';
      return;
    }

    el.suggestionsList.innerHTML = '';
    el.suggestionsBox.classList.remove('hidden');

    suggestions.forEach(function (sug) {
      var isArabicText = /[\u0600-\u06FF]/.test(sug.text);
      var displaySugText = isArabicText ? formatArabicDisplay(sug.text) : sug.text;
      var card = document.createElement('div');
      card.className = 'suggestion-card ' + sug.type;

      card.innerHTML =
        '<div class="suggestion-top">' +
          '<span class="suggestion-tag">' + escapeHtml(sug.title) + '</span>' +
        '</div>' +
        '<div class="suggestion-text' + (isArabicText ? ' ar' : '') + '">' + escapeHtml(displaySugText) + '</div>' +
        (sug.note ? '<div class="suggestion-note">' + escapeHtml(sug.note) + '</div>' : '') +
        '<div class="suggestion-actions">' +
          '<button type="button" class="tool-btn sug-apply">Gunakan Saran</button>' +
          '<button type="button" class="tool-btn voice-btn sug-speak">🔊 Suara</button>' +
          '<button type="button" class="tool-btn sug-copy">Salin</button>' +
        '</div>';

      card.querySelector('.sug-apply').addEventListener('click', function () {
        if (sug.actionType === 'apply-source') {
          el.sourceInput.value = formatArabicDisplay(sug.text);
          state.sourceHarakatBackup = sug.text;
          updateCharCount();
          performTranslate(true);
          showToast('Saran diterapkan ke teks sumber ✓');
        } else {
          var nextRes = { text: sug.text, translit: isArabicText ? transliterateArabic(sug.text) : '', engine: 'Saran Nahwu', alternatives: resObj.alternatives || [] };
          state.lastResult = {
            src: src, dst: sug.text, sl: sl, tl: tl,
            translit: nextRes.translit, rawResObj: nextRes, ms: 0, fromCache: false
          };
          el.targetOutput.textContent = isArabicText ? formatArabicDisplay(sug.text) : sug.text;
          if (isArabicText) {
            var cb = transliterateArabic(sug.text);
            if (cb) {
              el.translitOutput.textContent = 'Cara baca: ' + cb;
              el.translitOutput.classList.remove('hidden');
            }
            refreshMorphologyPanel(sug.text);
          }
          showToast('Saran kalimat digunakan ✓');
        }
      });

      card.querySelector('.sug-speak').addEventListener('click', function (ev) {
        speakText(sug.text, isArabicText ? 'ar' : 'id', ev.currentTarget);
      });

      card.querySelector('.sug-copy').addEventListener('click', function () {
        copyText(displaySugText, 'Saran kalimat');
      });

      el.suggestionsList.appendChild(card);
    });
  }

  function renderTranslationResult(src, resObj, sl, tl, ms, fromCache) {
    state.lastResult = {
      src: src, dst: resObj.text, sl: sl, tl: tl,
      translit: resObj.translit || '', rawResObj: resObj, ms: ms, fromCache: fromCache
    };

    el.targetOutput.className = 'result-text' + (tl === 'ar' ? ' arabic-text' : '');
    el.targetOutput.dir = tl === 'ar' ? 'rtl' : 'ltr';
    el.targetOutput.lang = tl;
    el.targetOutput.textContent = tl === 'ar' ? formatArabicDisplay(resObj.text) : resObj.text;

    var caraBaca = resObj.translit || transliterateArabic(sl === 'ar' ? src : resObj.text);
    if (caraBaca) {
      el.translitOutput.textContent = 'Cara baca: ' + caraBaca;
      el.translitOutput.classList.remove('hidden');
    } else {
      el.translitOutput.classList.add('hidden');
    }

    var eng = resObj.engine || 'Siap';
    var isOffline = eng.toLowerCase().indexOf('offline') !== -1;
    el.engineBadge.textContent = fromCache ? (eng + ' (Cache)') : eng;
    el.engineBadge.className = 'engine-badge ' + (isOffline ? 'offline' : 'online');
    el.latencyInfo.textContent = 'Selesai dalam ' + ms + ' ms';

    renderSuggestions(src, resObj, sl, tl);

    if (tl === 'ar') {
      refreshMorphologyPanel(resObj.text);
    }
  }

  // ---- Panel Analisis Kata Dasar (Isim Mufrad), Mutsanna & Jama' ----
  function toggleMorphExpanded(forceState) {
    state.morphExpanded = typeof forceState === 'boolean' ? forceState : !state.morphExpanded;
    document.body.classList.toggle('morph-expanded', state.morphExpanded);
    if (el.morphToggleLabel) {
      el.morphToggleLabel.textContent = state.morphExpanded ? 'Tutup' : 'Buka';
    }
    if (el.btnToggleMorph) {
      el.btnToggleMorph.setAttribute('aria-expanded', state.morphExpanded ? 'true' : 'false');
    }
  }

  function refreshMorphologyPanel(arabicText) {
    if (!window.IlmuMorphology) return;
    var text = (arabicText || '').trim();
    var tokens = window.IlmuMorphology.extractArabicTokens(text);

    if (!tokens.length) {
      state.morphSourceText = '';
      state.morphTokens = [];
      state.selectedAnalysis = null;
      el.morphTokensBar.classList.add('hidden');
      el.morphDetail.classList.add('hidden');
      el.morphSubInfo.textContent = 'Ketik atau terjemahkan kalimat Arab, lalu ketuk kata untuk melihat kata dasar (Isim Mufrad) serta bentuk Mutsanna & Jama\'-nya.';
      return;
    }

    state.morphSourceText = text;
    state.morphTokens = tokens;

    var defaultIdx = 0;
    for (var i = 0; i < tokens.length; i++) {
      var probe = window.IlmuMorphology.analyzeWord(tokens[i].clean);
      if (probe && probe.pos === 'isim') {
        defaultIdx = i;
        break;
      }
    }
    state.selectedTokenIdx = defaultIdx;

    el.morphSubInfo.textContent = 'Ketuk kata untuk melihat Isim Mufrad, Mutsanna & Jama\':';
    el.morphTokensBar.innerHTML = '';
    el.morphTokensBar.classList.remove('hidden');

    tokens.forEach(function (tok, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'morph-token-chip' + (idx === defaultIdx ? ' active' : '');
      btn.textContent = formatArabicDisplay(tok.clean);
      btn.addEventListener('click', function () {
        state.selectedTokenIdx = idx;
        var chips = el.morphTokensBar.querySelectorAll('.morph-token-chip');
        Array.prototype.forEach.call(chips, function (c, ci) {
          c.classList.toggle('active', ci === idx);
        });
        renderSelectedWordAnalysis();
      });
      el.morphTokensBar.appendChild(btn);
    });

    renderSelectedWordAnalysis();
  }

  function renderSelectedWordAnalysis() {
    var tok = state.morphTokens[state.selectedTokenIdx];
    if (!tok) return;

    var info = window.IlmuMorphology.analyzeWord(tok.clean);
    state.selectedAnalysis = info;
    if (!info) {
      el.morphDetail.classList.add('hidden');
      return;
    }

    el.morphDetail.classList.remove('hidden');
    el.morphCurrentNumber.textContent = info.currentNumberLabel;
    el.morphPosLabel.textContent = info.posLabel;
    el.morphCuratedBadge.textContent = info.isCurated ? 'Kamus Ilmu' : 'Analisis Kaidah';

    el.morphMufradAr.textContent = formatArabicDisplay(info.mufrad.ar);
    var lat = transliterateArabic(info.mufrad.ar);
    el.morphMufradMeaning.textContent = '"' + info.mufrad.meaning + '"' + (lat ? '  •  (' + lat + ')' : '');
    el.morphExplanation.textContent = info.explanation;

    if (info.pos !== 'isim') {
      el.morphOptionsWrap.classList.add('hidden');
      return;
    }

    el.morphOptionsWrap.classList.remove('hidden');
    var formTabs = document.querySelectorAll('.form-tab');
    Array.prototype.forEach.call(formTabs, function (t) {
      t.classList.toggle('active', t.getAttribute('data-form') === state.selectedForm);
    });

    renderMorphFormResult();
  }

  function buildCaseBoxHtml(label, arText, meaningText) {
    var lat = transliterateArabic(arText);
    var displayAr = formatArabicDisplay(arText);
    return (
      '<div class="form-case-box">' +
        '<span class="form-case-label">' + escapeHtml(label) + '</span>' +
        '<div class="form-case-ar" dir="rtl" lang="ar">' + escapeHtml(displayAr) + '</div>' +
        '<div class="form-case-meaning">' + escapeHtml(meaningText) + (lat ? ' • (' + escapeHtml(lat) + ')' : '') + '</div>' +
        '<div class="form-case-actions">' +
          '<button type="button" class="tool-btn voice-btn morph-speak-btn" data-ar="' + escapeHtml(arText) + '">🔊 Suara</button>' +
          '<button type="button" class="tool-btn morph-copy-btn" data-ar="' + escapeHtml(displayAr) + '">Salin</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderMorphFormResult() {
    var info = state.selectedAnalysis;
    if (!info || info.pos !== 'isim') return;

    var form = state.selectedForm;
    var html = '';
    var rule = '';

    if (form === 'mufrad') {
      html += buildCaseBoxHtml('Bentuk Tunggal (Isim Mufrad • 1)', info.mufrad.ar, info.mufrad.meaning);
      rule = 'Isim Mufrad menunjukkan makna tunggal (satu) dan menjadi kata dasar sebelum ditambah akhiran Mutsanna atau Jama\'.';
    } else if (form === 'mutsanna') {
      html += buildCaseBoxHtml('Mutsanna Marfu\' (Posisi Subjek / Mubtada)', info.mutsanna.marfu, info.mutsanna.meaning);
      html += buildCaseBoxHtml('Mutsanna Manshub / Majrur (Posisi Objek / Setelah Jar)', info.mutsanna.manshub, info.mutsanna.meaning);
      rule = 'Kaidah Mutsanna: ' + info.mutsanna.rule;
    } else {
      html += buildCaseBoxHtml(info.jama.type + ' — Marfu\' (Subjek)', info.jama.marfu, info.jama.meaning);
      if (info.jama.manshub && info.jama.manshub !== info.jama.marfu) {
        html += buildCaseBoxHtml(info.jama.type + ' — Manshub / Majrur (Objek / Jar)', info.jama.manshub, info.jama.meaning);
      }
      if (info.jama.alt) {
        html += buildCaseBoxHtml('Bentuk Jama\' Alternatif', info.jama.alt, info.jama.meaning);
      }
      rule = 'Kaidah Jama\': ' + info.jama.rule;
    }

    el.morphFormsGrid.innerHTML = html;
    el.morphRuleNote.textContent = rule;

    var speakBtns = el.morphFormsGrid.querySelectorAll('.morph-speak-btn');
    Array.prototype.forEach.call(speakBtns, function (b) {
      b.addEventListener('click', function () { speakText(b.getAttribute('data-ar'), 'ar', b); });
    });
    var copyBtns = el.morphFormsGrid.querySelectorAll('.morph-copy-btn');
    Array.prototype.forEach.call(copyBtns, function (b) {
      b.addEventListener('click', function () { copyText(b.getAttribute('data-ar'), 'Bentuk Arab'); });
    });

    renderSentencePreview();
  }

  function buildModifiedSentence() {
    var info = state.selectedAnalysis;
    var tok = state.morphTokens[state.selectedTokenIdx];
    if (!info || !tok || !state.morphSourceText) return '';

    var replacement = window.IlmuMorphology.applyFormToToken(info, state.selectedForm, state.selectedPreviewCase);
    var parts = state.morphSourceText.split(/(\s+)/);
    var origRaw = parts[tok.partIndex] || tok.clean;
    parts[tok.partIndex] = origRaw.replace(tok.clean, replacement);
    return parts.join('');
  }

  function renderSentencePreview() {
    var info = state.selectedAnalysis;
    if (!info || info.pos !== 'isim' || !state.morphSourceText) {
      el.morphSentencePreview.classList.add('hidden');
      return;
    }

    el.morphSentencePreview.classList.remove('hidden');
    var caseBtns = el.previewCaseToggle.querySelectorAll('.case-pill');
    Array.prototype.forEach.call(caseBtns, function (b) {
      b.classList.toggle('active', b.getAttribute('data-case') === state.selectedPreviewCase);
    });

    el.morphPreviewAr.textContent = formatArabicDisplay(buildModifiedSentence());
  }

  // ---- Suara / TTS (Web + GitHub Pages + Native Android) ----
  var sharedAudio = null;
  var audioUnlocked = false;
  var ttsWatchdog = null;
  var SILENT_WAV_DATA_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  function getSharedAudio() {
    if (!sharedAudio) {
      sharedAudio = new Audio();
      sharedAudio.preload = 'auto';
    }
    return sharedAudio;
  }

  // Buka kunci izin audio secara sinkron di dalam gestur klik pengguna
  function unlockBrowserAudioSync() {
    if (audioUnlocked) return;
    try {
      var a = getSharedAudio();
      a.muted = true;
      a.src = SILENT_WAV_DATA_URI;
      var p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(function () {
          audioUnlocked = true;
          if (a.src === SILENT_WAV_DATA_URI) {
            a.pause();
          }
          a.muted = false;
        }).catch(function () {
          a.muted = false;
        });
      } else {
        audioUnlocked = true;
        a.muted = false;
      }
    } catch (_) {}
  }

  function setSpeakingUi(isSpeaking, activeBtn) {
    el.btnSpeakSource.classList.remove('speaking');
    el.btnSpeakTarget.classList.remove('speaking');
    el.btnSpeakMufrad.classList.remove('speaking');
    el.btnSpeakPreview.classList.remove('speaking');
    if (isSpeaking) {
      if (activeBtn) activeBtn.classList.add('speaking');
      el.btnStopVoice.classList.remove('hidden');
    } else {
      el.btnStopVoice.classList.add('hidden');
    }
  }

  function stopVoice() {
    clearTimeout(ttsWatchdog);
    ttsWatchdog = null;
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.stopSpeaking === 'function') {
        window.AndroidBridge.stopSpeaking();
      }
    } catch (_) {}
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    if (state.speakingAudio) {
      try {
        state.speakingAudio.onended = null;
        state.speakingAudio.onerror = null;
        state.speakingAudio.pause();
      } catch (_) {}
      state.speakingAudio = null;
    }
    setSpeakingUi(false, null);
  }

  window.__onNativeTtsDone = function () {
    setSpeakingUi(false, null);
  };

  function splitSpeechChunks(text, maxLen) {
    var words = (text || '').trim().split(/\s+/);
    var chunks = [];
    var cur = '';
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if ((cur + ' ' + w).trim().length <= maxLen) {
        cur = (cur ? cur + ' ' : '') + w;
      } else {
        if (cur) chunks.push(cur);
        cur = w.length > maxLen ? w.slice(0, maxLen) : w;
      }
    }
    if (cur) chunks.push(cur);
    return chunks;
  }

  function speakText(text, lang, btnEl) {
    var clean = (text || '').trim();
    if (!clean) { showToast('Belum ada teks untuk dibacakan'); return; }
    stopVoice();
    setSpeakingUi(true, btnEl);

    // 1. Jalur Native Android APK
    if (window.AndroidBridge && typeof window.AndroidBridge.speak === 'function') {
      window.AndroidBridge.speak(clean, lang, state.voiceRate);
      return;
    }

    // 2. Cek suara bawaan browser (Web Speech API)
    if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function') {
      var voices = [];
      try { voices = window.speechSynthesis.getVoices() || []; } catch (_) { voices = []; }
      var targetPrefix = lang === 'ar' ? 'ar' : 'id';
      var matchedVoice = null;
      for (var i = 0; i < voices.length; i++) {
        if (((voices[i].lang || '').toLowerCase()).indexOf(targetPrefix) === 0) {
          matchedVoice = voices[i];
          break;
        }
      }

      if (matchedVoice || voices.length === 0) {
        // Buka kunci audio cadangan selagi masih di dalam klik pengguna
        unlockBrowserAudioSync();

        var utter = new SpeechSynthesisUtterance(clean);
        utter.lang = lang === 'ar' ? 'ar-SA' : 'id-ID';
        if (matchedVoice) utter.voice = matchedVoice;
        utter.rate = state.voiceRate;

        var started = false;
        var fellBack = false;
        function fallbackOnce() {
          if (fellBack) return;
          fellBack = true;
          clearTimeout(ttsWatchdog);
          try { window.speechSynthesis.cancel(); } catch (_) {}
          playWebAudioTtsFallback(clean, lang);
        }

        utter.onstart = function () {
          started = true;
          clearTimeout(ttsWatchdog);
        };
        utter.onend = function () {
          clearTimeout(ttsWatchdog);
          if (!fellBack) setSpeakingUi(false, null);
        };
        utter.onerror = fallbackOnce;

        try {
          window.speechSynthesis.resume();
        } catch (_) {}
        window.speechSynthesis.speak(utter);

        // Jika browser diam > 1.1 detik (umum terjadi di mobile tanpa paket suara Arab), pindah ke audio TTS online
        if (!matchedVoice) {
          ttsWatchdog = setTimeout(function () {
            if (!started) fallbackOnce();
          }, 1100);
        }
        return;
      }
    }

    // 3. Langsung putar audio TTS online di dalam gestur klik pengguna
    playWebAudioTtsFallback(clean, lang);
  }

  function playWebAudioTtsFallback(text, lang) {
    var tl = lang === 'ar' ? 'ar' : 'id';
    var chunks = splitSpeechChunks(text, 160);
    if (!chunks.length) {
      setSpeakingUi(false, null);
      return;
    }

    var audio = getSharedAudio();
    state.speakingAudio = audio;
    var chunkIndex = 0;

    function buildUrls(q) {
      var enc = encodeURIComponent(q);
      return [
        'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=' + tl + '&q=' + enc,
        'https://translate.google.com/translate_tts?ie=UTF-8&client=gtx&tl=' + tl + '&q=' + enc
      ];
    }

    function playNextChunk() {
      if (chunkIndex >= chunks.length) {
        setSpeakingUi(false, null);
        return;
      }
      var urls = buildUrls(chunks[chunkIndex]);
      var urlIdx = 0;

      function tryUrl() {
        if (urlIdx >= urls.length) {
          // Upaya terakhir: SpeechSynthesis dengan suara default browser jika tersedia
          if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function') {
            try {
              var u = new SpeechSynthesisUtterance(chunks.slice(chunkIndex).join(' '));
              u.lang = lang === 'ar' ? 'ar-SA' : 'id-ID';
              u.rate = state.voiceRate;
              u.onend = function () { setSpeakingUi(false, null); };
              u.onerror = function () {
                setSpeakingUi(false, null);
                showToast('Suara tidak tersedia saat offline atau diblokir browser');
              };
              window.speechSynthesis.speak(u);
              return;
            } catch (_) {}
          }
          setSpeakingUi(false, null);
          showToast('Gagal memuat audio suara. Periksa koneksi internet Anda.');
          return;
        }

        audio.muted = false;
        audio.src = urls[urlIdx];
        try { audio.playbackRate = state.voiceRate; } catch (_) {}

        audio.onended = function () {
          chunkIndex++;
          playNextChunk();
        };

        audio.onerror = function () {
          urlIdx++;
          tryUrl();
        };

        try {
          var p = audio.play();
          if (p && typeof p.catch === 'function') {
            p.catch(function (err) {
              var name = err && err.name ? err.name : '';
              if (name === 'NotAllowedError') {
                setSpeakingUi(false, null);
                showToast('Ketuk tombol Suara sekali lagi untuk memutar audio');
              } else {
                urlIdx++;
                tryUrl();
              }
            });
          }
        } catch (_) {
          urlIdx++;
          tryUrl();
        }
      }

      tryUrl();
    }

    playNextChunk();
  }

  // ---- Input Audio -> Terjemah (Mikrofon Langsung & File Audio) ----
  function getSpeechLangCode() {
    var sel = el.audioLangSelect ? el.audioLangSelect.value : 'auto';
    if (sel && sel !== 'auto') return sel;
    return state.direction === 'ar-id' ? 'ar-SA' : 'id-ID';
  }

  function stopAudioRecording() {
    state.isRecording = false;
    el.btnMicAudio.classList.remove('recording');
    el.micBtnLabel.textContent = 'Rekam';
    el.audioLiveBar.classList.add('hidden');
    if (state.recognition) {
      try { state.recognition.stop(); } catch (_) {}
      state.recognition = null;
    }
  }

  function startAudioRecording() {
    if (state.isRecording) {
      stopAudioRecording();
      return;
    }
    var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Browser/WebView ini belum mendukung mikrofon langsung. Gunakan Chrome/Edge atau unggah File Audio.');
      return;
    }

    stopVoice();
    var rec = new SpeechRec();
    rec.lang = getSpeechLangCode();
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    state.recognition = rec;
    state.isRecording = true;
    el.btnMicAudio.classList.add('recording');
    el.micBtnLabel.textContent = 'Merekam...';
    el.audioLiveBar.classList.remove('hidden');
    el.audioLiveText.textContent = 'Mendengarkan (' + rec.lang + ')... Silakan bicara.';

    var finalTranscript = '';

    rec.onresult = function (event) {
      var interim = '';
      for (var i = event.resultIndex; i < event.results.length; i++) {
        var tr = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += (finalTranscript ? ' ' : '') + tr;
        } else {
          interim += tr;
        }
      }
      var combined = (finalTranscript + (interim ? ' ' + interim : '')).trim();
      if (combined) {
        el.audioLiveText.textContent = combined;
        el.sourceInput.value = combined;
        updateCharCount();
        if (finalTranscript) performTranslate(true);
      }
    };

    rec.onerror = function (event) {
      var err = event && event.error ? event.error : 'unknown';
      if (err === 'not-allowed' || err === 'service-not-allowed') {
        showToast('Izin mikrofon ditolak. Aktifkan izin mikrofon browser.');
      } else if (err === 'no-speech') {
        showToast('Tidak ada suara terdeteksi. Coba bicara lebih dekat ke mikrofon.');
      } else {
        showToast('Rekaman audio terhenti (' + err + ')');
      }
      stopAudioRecording();
    };

    rec.onend = function () {
      var hadText = el.sourceInput.value.trim().length > 0;
      stopAudioRecording();
      if (hadText) performTranslate(true);
    };

    try {
      rec.start();
    } catch (e) {
      stopAudioRecording();
      showToast('Gagal memulai mikrofon: ' + e.message);
    }
  }

  function handleAudioFileSelection(file) {
    if (!file) return;
    if (state.selectedAudioObjectUrl) {
      try { URL.revokeObjectURL(state.selectedAudioObjectUrl); } catch (_) {}
    }
    state.selectedAudioFile = file;
    state.selectedAudioObjectUrl = URL.createObjectURL(file);
    el.audioFileName.textContent = file.name + ' (' + Math.max(1, Math.round(file.size / 1024)) + ' KB)';
    el.uploadedAudioPlayer.src = state.selectedAudioObjectUrl;
    el.audioFileBar.classList.remove('hidden');

    var savedKey = '';
    try { savedKey = localStorage.getItem(STORAGE_KEYS.GEMINI_KEY) || ''; } catch (_) {}
    if (savedKey && el.geminiKeyInput) el.geminiKeyInput.value = savedKey;
  }

  function closeAudioFileBar() {
    el.audioFileBar.classList.add('hidden');
    try { el.uploadedAudioPlayer.pause(); } catch (_) {}
    if (state.selectedAudioObjectUrl) {
      try { URL.revokeObjectURL(state.selectedAudioObjectUrl); } catch (_) {}
      state.selectedAudioObjectUrl = null;
    }
    state.selectedAudioFile = null;
    el.audioFileInput.value = '';
  }

  function arrayBufferToBase64(buffer) {
    var bytes = new Uint8Array(buffer);
    var binary = '';
    var chunkSize = 0x8000;
    for (var i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  function transcribeAudioFileWithGemini() {
    var file = state.selectedAudioFile;
    if (!file) { showToast('Pilih file audio terlebih dahulu'); return; }
    if (file.size > 15 * 1024 * 1024) { showToast('Ukuran file audio maksimal 15 MB'); return; }

    var apiKey = '';
    try { apiKey = (el.geminiKeyInput.value || localStorage.getItem(STORAGE_KEYS.GEMINI_KEY) || '').trim(); } catch (_) {}
    if (!apiKey) {
      el.audioKeyBox.classList.remove('hidden');
      showToast('Masukkan Gemini API Key untuk transkrip file audio langsung, atau pakai tombol Tangkap via Mikrofon.');
      return;
    }

    el.btnTranscribeAudioFile.disabled = true;
    el.btnTranscribeAudioFile.textContent = 'Memproses Audio...';

    file.arrayBuffer().then(function (buf) {
      var b64 = arrayBufferToBase64(buf);
      var mime = file.type || 'audio/mp3';
      var isArToId = state.direction === 'ar-id';
      var promptText = isArToId
        ? 'Transkripsikan audio berbahasa Arab ini dengan harakat yang jelas, lalu terjemahkan ke bahasa Indonesia yang baik, dan berikan 1 saran kalimat alternatif atau perbaikan nahwu jika perlu. Balas HANYA JSON valid dengan format: {"transcript":"...","translation":"...","alternatives":["..."]}.'
        : 'Transkripsikan audio berbahasa Indonesia ini, lalu terjemahkan ke bahasa Arab Fushah berharakat lengkap sesuai kaidah Nahwu & Sharaf yang benar, dan berikan 1 alternatif kalimat (misal Jumlah Fi\'liyah / versi lain). Balas HANYA JSON valid dengan format: {"transcript":"...","translation":"...","alternatives":["..."]}.';

      var url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(apiKey);
      return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: promptText },
              { inline_data: { mime_type: mime, data: b64 } }
            ]
          }]
        })
      });
    }).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return resp.json();
    }).then(function (json) {
      var rawText = json && json.candidates && json.candidates[0] &&
        json.candidates[0].content && json.candidates[0].content.parts &&
        json.candidates[0].content.parts[0] && json.candidates[0].content.parts[0].text;
      if (!rawText) throw new Error('Respons audio kosong');

      var cleaned = rawText.replace(/```json|```/gi, '').trim();
      var parsed = JSON.parse(cleaned);
      var langs = getSourceAndTargetLang();

      if (parsed.transcript) {
        el.sourceInput.value = parsed.transcript;
        updateCharCount();
      }
      if (parsed.translation) {
        var resObj = {
          text: parsed.translation,
          translit: transliterateArabic(langs.sl === 'ar' ? (parsed.transcript || '') : parsed.translation),
          alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives : [],
          engine: 'Audio AI + Nahwu'
        };
        renderTranslationResult(el.sourceInput.value.trim(), resObj, langs.sl, langs.tl, 1, false);
        addToHistory(el.sourceInput.value.trim(), resObj.text, langs.sl, langs.tl);
        if (langs.sl === 'ar') refreshMorphologyPanel(el.sourceInput.value.trim());
        showToast('Audio berhasil ditranskrip & diterjemahkan ✓');
      } else {
        performTranslate(true);
      }
    }).catch(function (err) {
      showToast('Gagal memproses file audio: ' + (err && err.message ? err.message : 'Cek koneksi/API Key'));
    }).then(function () {
      el.btnTranscribeAudioFile.disabled = false;
      el.btnTranscribeAudioFile.textContent = 'Transkrip & Terjemahkan Audio ⚡';
    });
  }

  // ---- Arah & Preferensi ----
  function applyDirectionUI() {
    var isArToId = state.direction === 'ar-id';

    if (isArToId) {
      el.fromLangName.textContent = 'Arab (العربية)';
      el.toLangName.textContent = 'Indonesia';
      el.sourceLangLabel.textContent = 'Arab (عربي)';
      el.targetLangLabel.textContent = 'Indonesia';
      el.sourceInput.classList.add('arabic-text');
      el.sourceInput.dir = 'rtl';
      el.sourceInput.lang = 'ar';
      el.sourceInput.placeholder = 'Ketik teks Arab di sini...';
      el.btnStripHarakat.classList.remove('hidden');
      el.btnSysKb.classList.remove('hidden');
      state.kbVisible = true;
    } else {
      el.fromLangName.textContent = 'Indonesia';
      el.toLangName.textContent = 'Arab (العربية)';
      el.sourceLangLabel.textContent = 'Indonesia';
      el.targetLangLabel.textContent = 'Arab (عربي)';
      el.sourceInput.classList.remove('arabic-text');
      el.sourceInput.dir = 'ltr';
      el.sourceInput.lang = 'id';
      el.sourceInput.placeholder = 'Ketik kalimat Indonesia di sini...';
      el.btnStripHarakat.classList.add('hidden');
      el.btnSysKb.classList.add('hidden');
      state.kbVisible = false;
    }
    syncKeyboardVisibility();
  }

  function syncKeyboardVisibility() {
    el.arabicKeyboard.classList.toggle('hidden', !state.kbVisible);
    document.body.classList.toggle('kb-open', state.kbVisible);
    el.kbToggleLabel.textContent = state.kbVisible ? 'Sembunyikan' : 'Keyboard Arab';
    focusInputWithoutSystemKbIfNeeded();
  }

  function swapDirection() {
    var prevResultText = (state.lastResult && state.lastResult.dst) ? state.lastResult.dst.trim() : '';
    state.direction = state.direction === 'ar-id' ? 'id-ar' : 'ar-id';
    state.lastResult = null;
    state.sourceHarakatBackup = '';
    applyDirectionUI();
    showToast(state.direction === 'ar-id' ? 'Arah: Arab → Indonesia' : 'Arah: Indonesia → Arab');

    if (prevResultText) {
      el.sourceInput.value = state.direction === 'ar-id' ? formatArabicDisplay(prevResultText) : prevResultText;
      if (state.direction === 'ar-id') state.sourceHarakatBackup = prevResultText;
      updateCharCount();
      performTranslate(true);
    } else if (el.sourceInput.value.trim()) {
      updateCharCount();
      performTranslate(true);
    } else {
      updateCharCount();
      performTranslate(false);
    }
  }

  function applyFontSize() {
    document.body.classList.remove('font-size-medium', 'font-size-large', 'font-size-xlarge');
    document.body.classList.add(state.fontClasses[state.fontSizeIndex]);
  }

  function applyTheme() {
    document.body.classList.toggle('dark', state.dark);
    el.btnTheme.textContent = state.dark ? '☀️' : '🌙';
  }

  function savePrefs() {
    saveJson(STORAGE_KEYS.PREFS, {
      fontSizeIndex: state.fontSizeIndex,
      voiceRate: state.voiceRate,
      dark: state.dark,
      showHarakat: state.showHarakat,
      showHarakatNames: state.showHarakatNames,
      kbLayout: state.kbLayout
    });
  }

  // ---- Riwayat & Favorit ----
  function addToHistory(src, dst, sl, tl) {
    if (!src || !dst) return;
    var list = loadJson(STORAGE_KEYS.HISTORY, []);
    var filtered = list.filter(function (item) { return !(item.src === src && item.sl === sl); });
    filtered.unshift({ src: src, dst: dst, sl: sl, tl: tl, at: Date.now() });
    saveJson(STORAGE_KEYS.HISTORY, filtered.slice(0, 40));
  }

  function saveCurrentFavorite() {
    if (!state.lastResult || !state.lastResult.dst) {
      showToast('Terjemahkan kalimat terlebih dahulu');
      return;
    }
    var favs = loadJson(STORAGE_KEYS.FAVS, []);
    var exists = favs.some(function (f) { return f.src === state.lastResult.src && f.sl === state.lastResult.sl; });
    if (!exists) {
      favs.unshift({
        src: state.lastResult.src, dst: state.lastResult.dst,
        sl: state.lastResult.sl, tl: state.lastResult.tl,
        translit: state.lastResult.translit || '', at: Date.now()
      });
      saveJson(STORAGE_KEYS.FAVS, favs.slice(0, 80));
    }
    showToast('Tersimpan ke Favorit ★');
  }

  function renderDrawer() {
    var key = state.activeDrawerTab === 'favorites' ? STORAGE_KEYS.FAVS : STORAGE_KEYS.HISTORY;
    var items = loadJson(key, []);
    el.drawerList.innerHTML = '';

    if (items.length === 0) {
      el.drawerList.innerHTML = '<p style="color:var(--text-muted);text-align:center;margin-top:24px;">Belum ada catatan tersimpan.</p>';
      return;
    }

    items.forEach(function (item) {
      var div = document.createElement('div');
      div.className = 'history-item';
      div.innerHTML =
        '<div class="history-src ' + (item.sl === 'ar' ? 'ar' : '') + '">' + escapeHtml(item.src) + '</div>' +
        '<div class="history-dst ' + (item.tl === 'ar' ? 'ar' : '') + '">' + escapeHtml(item.dst) + '</div>';
      div.addEventListener('click', function () {
        state.direction = item.sl === 'ar' ? 'ar-id' : 'id-ar';
        applyDirectionUI();
        el.sourceInput.value = item.src;
        updateCharCount();
        performTranslate(false);
        closeDrawer();
      });
      el.drawerList.appendChild(div);
    });
  }

  function openDrawer() {
    renderDrawer();
    el.drawerBackdrop.classList.remove('hidden');
    el.historyDrawer.classList.remove('hidden');
  }

  function closeDrawer() {
    el.drawerBackdrop.classList.add('hidden');
    el.historyDrawer.classList.add('hidden');
  }

  function copyText(text, label) {
    if (!text) { showToast('Teks masih kosong'); return; }
    if (window.AndroidBridge && typeof window.AndroidBridge.copyToClipboard === 'function') {
      window.AndroidBridge.copyToClipboard(text);
      showToast(label + ' tersalin ✓');
      return;
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text)
        .then(function () { showToast(label + ' tersalin ✓'); })
        .catch(function () { fallbackCopy(text, label); });
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(label + ' tersalin ✓');
    } catch (_) {
      showToast('Gagal menyalin');
    }
  }

  function updateCharCount() {
    el.charCount.textContent = el.sourceInput.value.length + ' huruf';
  }

  function onInputChanged() {
    state.sourceHarakatBackup = '';
    updateCharCount();
    clearTimeout(state.debounceTimer);
    state.debounceTimer = setTimeout(function () { performTranslate(false); }, 340);
  }

  function updateNetworkIndicator() {
    var online = navigator.onLine !== false;
    el.netStatus.classList.toggle('offline', !online);
    if (el.netStatusText) el.netStatusText.textContent = online ? 'Online' : 'Offline';
  }

  function bindEvents() {
    el.sourceInput.addEventListener('input', onInputChanged);
    el.sourceInput.addEventListener('focus', function () {
      if (state.direction === 'ar-id' && state.kbVisible && !state.allowSystemKb) {
        el.sourceInput.setAttribute('inputmode', 'none');
      }
    });

    el.btnTranslate.addEventListener('click', function () { performTranslate(true); });
    el.btnFromLang.addEventListener('click', swapDirection);
    el.btnToLang.addEventListener('click', swapDirection);
    el.btnSwap.addEventListener('click', swapDirection);

    el.btnClear.addEventListener('click', function () {
      el.sourceInput.value = '';
      onInputChanged();
      focusInputWithoutSystemKbIfNeeded();
    });

    el.btnStripHarakat.addEventListener('click', function () {
      el.sourceInput.value = window.IlmuDict.stripHarakat(el.sourceInput.value);
      onInputChanged();
      showToast('Harakat dibersihkan');
    });

    // Audio Input Events
    el.btnMicAudio.addEventListener('click', startAudioRecording);
    el.btnStopMic.addEventListener('click', stopAudioRecording);
    el.audioLangSelect.addEventListener('change', function () {
      if (state.isRecording) {
        stopAudioRecording();
        startAudioRecording();
      }
    });
    el.btnFileAudio.addEventListener('click', function () { el.audioFileInput.click(); });
    el.audioFileInput.addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) handleAudioFileSelection(f);
    });
    el.btnCloseAudioFile.addEventListener('click', closeAudioFileBar);
    el.btnAudioKeyToggle.addEventListener('click', function () {
      el.audioKeyBox.classList.toggle('hidden');
    });
    el.btnSaveAudioKey.addEventListener('click', function () {
      var k = (el.geminiKeyInput.value || '').trim();
      try { localStorage.setItem(STORAGE_KEYS.GEMINI_KEY, k); } catch (_) {}
      el.audioKeyBox.classList.add('hidden');
      showToast(k ? 'API Key tersimpan di browser ✓' : 'API Key dikosongkan');
    });
    el.btnTranscribeAudioFile.addEventListener('click', transcribeAudioFileWithGemini);
    el.btnPlayAndMic.addEventListener('click', function () {
      if (!state.selectedAudioFile) return;
      try {
        el.uploadedAudioPlayer.currentTime = 0;
        el.uploadedAudioPlayer.play();
      } catch (_) {}
      startAudioRecording();
    });

    el.btnCopySource.addEventListener('click', function () { copyText(el.sourceInput.value.trim(), 'Teks sumber'); });
    el.btnCopyTarget.addEventListener('click', function () {
      var shown = el.targetOutput.querySelector('.placeholder-text') ? '' : el.targetOutput.textContent.trim();
      copyText(shown, 'Terjemahan');
    });

    function toggleHarakatOption() {
      state.showHarakat = !state.showHarakat;
      applyHarakatDisplayOption(true);
      savePrefs();
      showToast(state.showHarakat ? 'Penulisan Arab: Dengan Harakat' : 'Penulisan Arab: Tanpa Harakat');
    }

    if (el.btnToggleHarakat) {
      el.btnToggleHarakat.addEventListener('click', toggleHarakatOption);
    }
    if (el.chkShowHarakat) {
      el.chkShowHarakat.addEventListener('change', function () {
        state.showHarakat = el.chkShowHarakat.checked;
        applyHarakatDisplayOption(true);
        savePrefs();
        showToast(state.showHarakat ? 'Penulisan Arab: Dengan Harakat' : 'Penulisan Arab: Tanpa Harakat');
      });
    }

    el.btnSpeakSource.addEventListener('click', function () {
      speakText(el.sourceInput.value, getSourceAndTargetLang().sl, el.btnSpeakSource);
    });
    el.btnSpeakTarget.addEventListener('click', function () {
      speakText(state.lastResult ? state.lastResult.dst : '', getSourceAndTargetLang().tl, el.btnSpeakTarget);
    });
    el.btnStopVoice.addEventListener('click', stopVoice);

    // Event Panel Analisis Isim Mufrad / Mutsanna / Jama'
    if (el.btnToggleMorph) {
      el.btnToggleMorph.addEventListener('click', function () { toggleMorphExpanded(); });
    }
    el.btnSpeakMufrad.addEventListener('click', function () {
      if (state.selectedAnalysis) speakText(state.selectedAnalysis.mufrad.ar, 'ar', el.btnSpeakMufrad);
    });
    el.btnCopyMufrad.addEventListener('click', function () {
      if (state.selectedAnalysis) copyText(formatArabicDisplay(state.selectedAnalysis.mufrad.ar), 'Isim Mufrad');
    });

    var formTabs = document.querySelectorAll('.form-tab');
    Array.prototype.forEach.call(formTabs, function (tab) {
      tab.addEventListener('click', function () {
        Array.prototype.forEach.call(formTabs, function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        state.selectedForm = tab.getAttribute('data-form');
        renderMorphFormResult();
      });
    });

    var caseBtns = el.previewCaseToggle.querySelectorAll('.case-pill');
    Array.prototype.forEach.call(caseBtns, function (btn) {
      btn.addEventListener('click', function () {
        state.selectedPreviewCase = btn.getAttribute('data-case');
        renderSentencePreview();
      });
    });

    el.btnSpeakPreview.addEventListener('click', function () {
      speakText(el.morphPreviewAr.textContent, 'ar', el.btnSpeakPreview);
    });

    el.btnApplyToSentence.addEventListener('click', function () {
      var modified = buildModifiedSentence();
      if (!modified) return;
      state.direction = 'ar-id';
      applyDirectionUI();
      el.sourceInput.value = modified;
      updateCharCount();
      performTranslate(true);
      showToast('Kalimat diperbarui & diterjemahkan ✓');
    });

    // Keyboard & Preferences
    el.btnToggleKb.addEventListener('click', function () {
      state.kbVisible = !state.kbVisible;
      syncKeyboardVisibility();
    });

    el.btnSysKb.addEventListener('click', function () {
      state.allowSystemKb = !state.allowSystemKb;
      el.btnSysKb.classList.toggle('active', state.allowSystemKb);
      el.sysKbLabel.textContent = state.allowSystemKb ? 'HP' : 'Layar';
      focusInputWithoutSystemKbIfNeeded();
    });

    el.btnFontUp.addEventListener('click', function () {
      if (state.fontSizeIndex < 2) state.fontSizeIndex++;
      applyFontSize();
      savePrefs();
    });
    el.btnFontDown.addEventListener('click', function () {
      if (state.fontSizeIndex > 0) state.fontSizeIndex--;
      applyFontSize();
      savePrefs();
    });

    el.btnSpeed.addEventListener('click', function () {
      state.voiceRate = state.voiceRate === 1.0 ? 0.75 : 1.0;
      el.speedLabel.textContent = state.voiceRate === 1.0 ? '1.0x' : '0.75x';
      savePrefs();
      showToast(state.voiceRate === 0.75 ? 'Suara: Pelan (0.75x)' : 'Suara: Normal (1.0x)');
    });

    el.btnTheme.addEventListener('click', function () {
      state.dark = !state.dark;
      applyTheme();
      savePrefs();
    });

    var kbTabs = document.querySelectorAll('.kb-tab');
    Array.prototype.forEach.call(kbTabs, function (tab) {
      tab.addEventListener('click', function () {
        Array.prototype.forEach.call(kbTabs, function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        state.kbLayout = tab.getAttribute('data-layout');
        renderKeyboard();
        savePrefs();
      });
    });

    el.chkHarakatNames.addEventListener('change', function () {
      state.showHarakatNames = el.chkHarakatNames.checked;
      el.harakatStrip.classList.toggle('hide-hk-names', !state.showHarakatNames);
      savePrefs();
    });

    el.keySpace.addEventListener('click', function () { hapticTap(); insertTextAtCursor(' '); });
    el.keyNewline.addEventListener('click', function () { hapticTap(); insertTextAtCursor('\n'); });
    el.keyClearHarakatChar.addEventListener('click', function () { hapticTap(); clearHarakatBeforeCursor(); });
    el.keyBackspace.addEventListener('click', function () { hapticTap(); backspaceAtCursor(); });

    el.btnSaveFav.addEventListener('click', saveCurrentFavorite);
    el.btnHistory.addEventListener('click', openDrawer);
    el.btnCloseDrawer.addEventListener('click', closeDrawer);
    el.drawerBackdrop.addEventListener('click', closeDrawer);

    var drawerTabs = document.querySelectorAll('.drawer-tab');
    Array.prototype.forEach.call(drawerTabs, function (tab) {
      tab.addEventListener('click', function () {
        Array.prototype.forEach.call(drawerTabs, function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        state.activeDrawerTab = tab.getAttribute('data-tab');
        renderDrawer();
      });
    });

    el.btnClearHistory.addEventListener('click', function () {
      var key = state.activeDrawerTab === 'favorites' ? STORAGE_KEYS.FAVS : STORAGE_KEYS.HISTORY;
      saveJson(key, []);
      renderDrawer();
      showToast('Daftar dibersihkan');
    });

    window.addEventListener('online', updateNetworkIndicator);
    window.addEventListener('offline', updateNetworkIndicator);
  }

  function init() {
    window.onerror = function (msg) {
      showToast('Info: ' + msg);
      return false;
    };

    var prefs = loadJson(STORAGE_KEYS.PREFS, null);
    if (prefs) {
      if (typeof prefs.fontSizeIndex === 'number') state.fontSizeIndex = prefs.fontSizeIndex;
      if (typeof prefs.voiceRate === 'number') state.voiceRate = prefs.voiceRate;
      if (typeof prefs.dark === 'boolean') state.dark = prefs.dark;
      if (typeof prefs.showHarakat === 'boolean') state.showHarakat = prefs.showHarakat;
      if (typeof prefs.showHarakatNames === 'boolean') state.showHarakatNames = prefs.showHarakatNames;
      if (prefs.kbLayout && LAYOUTS[prefs.kbLayout]) state.kbLayout = prefs.kbLayout;
    }

    applyFontSize();
    applyTheme();
    el.speedLabel.textContent = state.voiceRate === 1.0 ? '1.0x' : '0.75x';
    el.chkHarakatNames.checked = state.showHarakatNames;
    el.harakatStrip.classList.toggle('hide-hk-names', !state.showHarakatNames);
    applyHarakatDisplayOption(false);

    var kbTabs = document.querySelectorAll('.kb-tab');
    Array.prototype.forEach.call(kbTabs, function (t) {
      t.classList.toggle('active', t.getAttribute('data-layout') === state.kbLayout);
    });

    renderKeyboard();
    applyDirectionUI();
    updateNetworkIndicator();
    bindEvents();

    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.onvoiceschanged = function () {
          try { window.speechSynthesis.getVoices(); } catch (_) {}
        };
      } catch (_) {}
    }

    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }

  init();
})();
