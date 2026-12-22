(function () {
  'use strict';

  var RATE = 1;
  try { var _r = parseFloat(localStorage.getItem('tathbit-rate')); if (_r >= 0.5 && _r <= 1) RATE = _r; } catch (e) {}

  var DUAS = window.DUAS || [];
  var byId = {};
  DUAS.forEach(function (d) { byId[d.id] = d; });

  var CATS = [
    { id: 'istighfar', name: 'الاستغفار والتوبة', line: 'غفران الذنب وستر العيب', icon: 'drop', c: '#0E7C4F', soft: 'rgba(14,124,79,.14)' },
    { id: 'hamm', name: 'الهمّ والحزن والفرج', line: 'تفريج الكرب وذهاب الغمّ', icon: 'sun', c: '#B26A00', soft: 'rgba(178,106,0,.15)' },
    { id: 'thabat', name: 'الثبات والهداية', line: 'ثبات القلب على الطريق', icon: 'anchor', c: '#2B4C8C', soft: 'rgba(43,76,140,.15)' },
    { id: 'afia', name: 'العافية والرزق', line: 'سلامة البدن وسعة الرزق', icon: 'leaf', c: '#0E7C6B', soft: 'rgba(14,124,107,.15)' },
    { id: 'akhira', name: 'الآخرة والجنة', line: 'حسن الخاتمة ونعيم الآخرة', icon: 'star', c: '#6B3FA0', soft: 'rgba(107,63,160,.15)' },
    { id: 'qalb', name: 'القلب واللسان', line: 'تزكية النفس وإصلاح اللسان', icon: 'heart', c: '#A63D5A', soft: 'rgba(166,61,90,.15)' },
    { id: 'istiadha', name: 'الاستعاذة والتحصين', line: 'الالتجاء إلى الله من كل شر', icon: 'shield', c: '#1F5A7A', soft: 'rgba(31,90,122,.15)' },
    { id: 'jami', name: 'جوامع الدعاء', line: 'ما جمع الخير كله', icon: 'circle', c: '#8A6A1F', soft: 'rgba(138,106,31,.16)' },
    { id: 'salah', name: 'الصلاة على النبي ﷺ', line: 'الصلاة والسلام على الحبيب', icon: 'moon', c: '#0B5C6B', soft: 'rgba(11,92,107,.15)' },
    { id: 'azkar', name: 'أذكار الصباح والمساء', line: 'حصنك في أول يومك وآخره', icon: 'sunrise', c: '#A85B2B', soft: 'rgba(168,91,43,.16)', count: 29 }
  ];
  var catById = {};
  CATS.forEach(function (c) { catById[c.id] = c; });
  CATS.forEach(function (c) {
    c.duas = DUAS.filter(function (d) { return d.cat === c.id; });
  });

  var ICONS = {
    drop: '<path d="M12 3c3.2 3.6 5.5 6.4 5.5 9a5.5 5.5 0 0 1-11 0c0-2.6 2.3-5.4 5.5-9z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>',
    anchor: '<circle cx="12" cy="5" r="2.2"/><path d="M12 7.2V21M5 13a7 7 0 0 0 14 0M3.5 13h3M17.5 13h3"/>',
    leaf: '<path d="M20 4C10 4 4 8.5 4 15c0 2.2.8 4 2 5 1.2-6.5 5.5-9.5 10-10.5-3.8 1.8-7 5-8.2 10.5C15.5 21 20 15 20 4z"/>',
    star: '<path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9L3.5 9.4l5.9-.8z"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.8a4.1 4.1 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/>',
    shield: '<path d="M12 3l7 2.5v5.6c0 4.4-3 8.1-7 9.9-4-1.8-7-5.5-7-9.9V5.5z"/>',
    circle: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.2"/>',
    moon: '<path d="M20 14.2A8.2 8.2 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2z"/>',
    sunrise: '<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 3.5V6M4.9 7.4l1.6 1.6M19.1 7.4l-1.6 1.6"/>'
  };

  function icon(name, cls) {
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || ICONS.circle) + '</svg>';
  }

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' + s : s);
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }


  function ruling(d) {
    var s = (d.hadith && d.hadith.sources && d.hadith.sources[0]) || '';
    var head = s.split('—')[0].trim();
    if (!head) return '';
    if (head.indexOf('أخرجه') === 0 || head.indexOf('رواه') === 0) return '';
    if (head.length > 22) head = head.split(' ').slice(0, 3).join(' ');
    return head;
  }
  function expandGrade(r) {
    if (!r) return '';
    if (r.indexOf('صحيح لغيره') === 0) return 'حديث صحيح لغيره عن النبي ﷺ';
    if (r.indexOf('صحيح') === 0) return 'حديث صحيح عن النبي ﷺ';
    if (r.indexOf('حسن') === 0) return 'حديث حسن عن النبي ﷺ';
    if (r.indexOf('ضعيف') === 0) return 'حديث ضعيف';
    if (r.indexOf('إسناده') === 0) return 'حديث ' + r + ' عن النبي ﷺ';
    if (r.indexOf('ثابت') === 0) return 'ثابت عن النبي ﷺ';
    if (r.indexOf('ليس') === 0) return 'ليس واردًا عن النبي ﷺ';
    if (r.indexOf('وارد') === 0) return r;
    return r;
  }

  function rulingPill(d) {
    var g = d.hadith && d.hadith.grade;
    var label = (g && g.label) || expandGrade(ruling(d));
    if (!label) return '';
    var cls = 'pill';
    if (g && g.kind) cls += ' pill-' + g.kind;
    return '<span class="' + cls + '">' + label + '</span>';
  }


  var MENU_BTN = '<button class="icon-btn menu-btn" type="button" aria-label="الأقسام"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>';
  var THEME_BTN = '<button class="icon-btn theme-btn" type="button" aria-label="الوضع الليلي"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="ic-moon" d="M20 14.2A8.2 8.2 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2z"/><g class="ic-sun" style="display:none"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></g></svg></button>';

  var app = document.getElementById('app');
  var current = null;   // active DuaScreen

  /* ---------------- router ---------------- */
  function parseHash() {
    var h = (location.hash || '#/').replace(/^#/, '');
    var parts = h.split('/').filter(Boolean);
    if (parts[0] === 'c' && parts[1] === 'azkar' && parts[2]) return { view: 'azkar', cat: 'azkar', tab: parts[2] };
    if (parts[0] === 'c' && parts[1]) return { view: 'cat', cat: parts[1] };
    if (parts[0] === 'd' && parts[1]) return { view: 'dua', id: parts[1] };
    return { view: 'home' };
  }

  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function render() {
    if (current) { current.destroy(); current = null; }
    var r = parseHash();
    app.innerHTML = '';
    if (r.view === 'azkar') renderAzkar(catById['azkar'], r.tab);
    else if (r.view === 'cat' && catById[r.cat]) renderCat(catById[r.cat]);
    else if (r.view === 'dua' && byId[r.id]) renderDua(byId[r.id]);
    else renderHome();
    window.scrollTo(0, 0);
  }

  /* ---------------- home ---------------- */
  function renderHome() {
    var head = el('header', 'topbar');
    head.innerHTML =
      '<div class="topbar-in">' +
        '<div class="brandwrap">' +
          '<div class="logo">' +
            '<svg viewBox="0 0 48 48" width="40" height="40"><rect x="3" y="3" width="42" height="42" rx="13" fill="#0B3A6A"/><path d="M16 15h16M16 24h16M16 33h10" stroke="#EFE2C0" stroke-width="3.4" stroke-linecap="round"/><circle cx="34" cy="33" r="3.2" fill="#C8A24A"/></svg>' +
          '</div>' +
          '<div class="brandtext"><h1 class="brand">تثبيت</h1><p class="tagline">أدعية النبي ﷺ — اسمع، حدّد، كرّر</p></div>' +
        '</div>' +
        '<div class="top-actions">' + THEME_BTN + MENU_BTN + '</div>' +
      '</div>';
    app.appendChild(head);

    var main = el('main', 'wrap');
    var hero = el('section', 'hero');
    hero.innerHTML = '<p class="hero-line">اختر بابًا من أبواب الدعاء، ثم افتح الدعاء واسمع وحدّد مقطعك وكرّره بعدد.</p>';
    main.appendChild(hero);

    var grid = el('div', 'cats');
    CATS.forEach(function (c, i) {
      if (!c.duas.length && !c.soon && c.count == null) return;
      var a = el('a', 'cat-card');
      a.href = '#/c/' + c.id;
      a.style.setProperty('--i', i);
      a.style.setProperty('--c', c.c);
      a.style.setProperty('--cs', c.soft);
      a.innerHTML =
        '<span class="cat-ic">' + icon(c.icon) + '</span>' +
        '<span class="cat-txt"><b>' + c.name + '</b><i>' + c.line + '</i></span>' +
        (c.soon ? '<span class="cat-n soon">قريبًا</span>' : '<span class="cat-n">' + (c.count != null ? c.count : c.duas.length) + '</span>') +
        '<span class="cat-chev">' + '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>' + '</span>';
      grid.appendChild(a);
    });
    main.appendChild(grid);

    var foot = el('footer', 'foot');
    foot.innerHTML = '<p>تثبيت — أدعية النبي ﷺ</p>';
    main.appendChild(foot);
    app.appendChild(main);
  }

  /* ---------------- أذكار ---------------- */
  var ZK = window.ADHKAR || { items: [], refs: [] };
  var ZK_TABS = [{ id: 'morning', name: 'الصباح' }, { id: 'evening', name: 'المساء' }, { id: 'sleep', name: 'النوم' }];

  function arNum(n) {
    var d = '٠١٢٣٤٥٦٧٨٩';
    return String(n).replace(/\d/g, function (x) { return d[+x]; });
  }

  function zkCard(it) {
    var card = el('article', 'zk-card');
    var head = el('div', 'zk-head');
    head.appendChild(el('h3', 'zk-name', it.name));
    if (it.n) head.appendChild(el('span', 'zk-badge', arNum(it.n) + '×'));
    card.appendChild(head);
    if (it.rep) card.appendChild(el('p', 'zk-rep', it.rep));
    card.appendChild(el('p', 'zk-text', it.text));
    if (it.note) card.appendChild(el('p', 'zk-note', it.note));
    var meta = el('div', 'zk-meta');
    if ((it.secs || []).length > 1) {
      var lbl = it.secs.length === 3 ? 'مشترك في الثلاثة' : (it.secs.indexOf('sleep') >= 0 ? 'مشترك مع النوم' : 'مشترك صباحًا ومساءً');
      meta.appendChild(el('span', 'zk-shared', lbl));
    }
    if (it.grade) meta.appendChild(el('span', 'zk-grade', it.grade));
    card.appendChild(meta);
    if (it.takhrij) {
      var tk = el('p', 'zk-takhrij', it.takhrij);
      if (it.gradeUrl) {
        var a = document.createElement('a');
        a.href = it.gradeUrl; a.target = '_blank'; a.rel = 'noopener';
        a.className = 'zk-link'; a.textContent = 'الرابط';
        tk.appendChild(document.createTextNode(' '));
        tk.appendChild(a);
      }
      card.appendChild(tk);
    }
    return card;
  }

  function renderAzkar(cat, tab) {
    tab = tab || 'morning';
    var head = el('header', 'topbar sticky');
    head.style.setProperty('--c', cat.c);
    head.style.setProperty('--cs', cat.soft);
    head.innerHTML =
      '<div class="topbar-in">' +
        '<a class="back" href="#/" aria-label="رجوع"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></a>' +
        '<div class="brandtext"><h1 class="h-cat">' + cat.name + '</h1><p class="tagline">' + cat.line + '</p></div>' +
        '<div class="top-actions">' + THEME_BTN + MENU_BTN + '</div>' +
      '</div>';
    app.appendChild(head);

    var main = el('main', 'wrap');
    main.style.setProperty('--c', cat.c);
    main.style.setProperty('--cs', cat.soft);

    var tabs = el('div', 'zk-tabs');
    ZK_TABS.forEach(function (t) {
      var a = el('a', 'zk-tab' + (t.id === tab ? ' on' : ''));
      a.href = '#/c/azkar/' + t.id;
      a.textContent = t.name;
      tabs.appendChild(a);
    });
    main.appendChild(tabs);

    var items = (ZK.items || []).filter(function (i) { return (i.secs || []).indexOf(tab) >= 0; });
    var shared = items.filter(function (i) { return (i.secs || []).length > 1; }).length;
    var totalUnique = (ZK.items || []).length;
    var line = arNum(items.length) + ' ذكرًا في هذا التبويب';
    if (shared) line += ' (منها ' + arNum(shared) + ' مشترك مع تبويب آخر)';
    main.appendChild(el('p', 'zk-count', line));
    main.appendChild(el('p', 'zk-total', 'إجمالي الباب ' + arNum(totalUnique) + ' ذكرًا، والمشترك يتحسب مرة واحدة'));

    var list = el('div', 'zk-list');
    items.forEach(function (it) { list.appendChild(zkCard(it)); });
    if (tab === 'sleep') {
      (ZK.refs || []).forEach(function (r) {
        var c = el('article', 'zk-card zk-ref');
        var h = el('div', 'zk-head');
        h.appendChild(el('h3', 'zk-name', r.name));
        c.appendChild(h);
        c.appendChild(el('p', 'zk-text', r.text));
        if (r.takhrij) c.appendChild(el('p', 'zk-takhrij', r.takhrij));
        list.appendChild(c);
      });
    }
    main.appendChild(list);
    app.appendChild(main);
  }

  /* ---------------- category ---------------- */
  function renderCat(cat) {
    var head = el('header', 'topbar sticky');
    head.style.setProperty('--c', cat.c || '#0B3A6A');
    head.style.setProperty('--cs', cat.soft || 'rgba(11,58,106,.08)');
    head.innerHTML =
      '<div class="topbar-in">' +
        '<a class="back" href="#/" aria-label="رجوع"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></a>' +
        '<div class="brandtext"><h1 class="h-cat">' + cat.name + '</h1><p class="tagline">' + cat.line + '</p></div>' +
        '<div class="top-actions">' + THEME_BTN + MENU_BTN + '</div>' +
      '</div>';
    app.appendChild(head);

    var main = el('main', 'wrap');
    if (!cat.duas.length) {
      var empty = el('div', 'soon-box');
      empty.innerHTML = '<div class="soon-ic">' + icon(cat.icon) + '</div>' +
        '<h2>أذكار الصباح والمساء</h2>' +
        '<p>هذا الباب جاهز، والأذكار ستُضاف قريبًا بنفس الشكل: كل ذكر في بطاقة، مع المشغّل وتحديد المقطع والتكرار وشرح الحديث.</p>';
      main.appendChild(empty);
      app.appendChild(main);
      return;
    }
    var list = el('div', 'dua-list');
    cat.duas.forEach(function (d, i) {
      var a = el('a', 'dua-row');
      a.href = '#/d/' + d.id;
      a.style.setProperty('--i', i);
      a.innerHTML =
        '<span class="dua-row-main"><b>' + d.title + '</b>' + rulingPill(d) + '</span>' +
        '<span class="dua-row-time">' + fmt(d.duration) + '</span>' +
        '<span class="cat-chev"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></span>';
      list.appendChild(a);
    });
    main.appendChild(list);
    app.appendChild(main);
  }

  /* ---------------- dua screen ---------------- */
  function renderDua(dua) {
    var cat = catById[dua.cat] || { name: '' };
    var head = el('header', 'topbar sticky dua-bar');
    head.innerHTML =
      '<div class="topbar-in">' +
        '<a class="back" href="#/c/' + dua.cat + '" aria-label="رجوع"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></a>' +
        '<div class="brandtext"><p class="crumb">' + cat.name + '</p><h1 class="h-dua">' + dua.title + '</h1></div>' +
        '<div class="top-actions">' + THEME_BTN + MENU_BTN + '</div>' +
      '</div>';
    app.appendChild(head);

    var main = el('main', 'wrap');
    var meta = el('div', 'dua-meta');
    meta.innerHTML = rulingPill(dua) + '<span class="meta-time">' + fmt(dua.duration) + '</span>';
    main.appendChild(meta);
    var card = el('article', 'card');
    main.appendChild(card);
    app.appendChild(main);

    current = new DuaScreen(dua, card);
  }

  /* ---------------- player + selection ---------------- */
  function DuaScreen(dua, root) {
    var self = this;
    this.dua = dua;
    this.words = dua.words || [];
    this.audio = null;
    this.mode = null;
    this.range = null;
    this.remaining = 0;
    this.total = 0;
    this.sel = { a: null, b: null };
    this.current = -1;
    this.raf = null;
    this.drag = null;

    var text = el('div', 'dua-text');
    text.setAttribute('dir', 'rtl');
    this.spans = [];
    this.words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = w.w;
      s.dataset.i = i;
      text.appendChild(s);
      text.appendChild(document.createTextNode(' '));
      self.spans.push(s);
    });
    root.appendChild(text);
    this.textEl = text;

    var player = el('div', 'player');
    var playBtn = el('button', 'btn-play');
    playBtn.type = 'button';
    playBtn.setAttribute('aria-label', 'تشغيل');
    playBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path class="ico-play" d="M8 5.5v13l11-6.5z"/><path class="ico-pause" style="display:none" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
    var seekWrap = el('div', 'seek-wrap');
    var seek = document.createElement('input');
    seek.type = 'range'; seek.className = 'seek'; seek.min = 0; seek.max = 1000; seek.value = 0; seek.step = 1;
    var times = el('div', 'times');
    var tCur = el('span', null, '0:00');
    var tDur = el('span', null, fmt(dua.duration || 0));
    times.appendChild(tCur); times.appendChild(tDur);
    seekWrap.appendChild(seek); seekWrap.appendChild(times);
    player.appendChild(playBtn); player.appendChild(seekWrap);
    root.appendChild(player);

    var speedRow = el('div', 'row speed-row');
    speedRow.appendChild(el('span', 'label', 'السرعة'));
    var chips = [];
    [[1, 'عادي'], [0.75, 'أبطأ']].forEach(function (pair) {
      var b = el('button', 'chip' + (RATE === pair[0] ? ' on' : ''), pair[1]);
      b.type = 'button';
      b.setAttribute('aria-label', 'سرعة التشغيل ' + pair[1]);
      b.addEventListener('click', function () {
        RATE = pair[0];
        try { localStorage.setItem('tathbit-rate', String(RATE)); } catch (e) {}
        if (self.audio) { try { self.audio.playbackRate = RATE; } catch (e) {} }
        chips.forEach(function (c) { c.classList.toggle('on', c === b); });
      });
      chips.push(b);
      speedRow.appendChild(b);
    });
    root.appendChild(speedRow);

    var hint = el('p', 'hint', 'اسحب صباعك من أول كلمة لآخر كلمة تحدّد المقطع، أو اضغط على الكلمة الأولى ثم الأخيرة.');
    root.appendChild(hint);

    var panel = el('div', 'sel-panel');
    var status = el('p', 'sel-status', 'لم تحدّد مقطعًا بعد.');
    var row1 = el('div', 'row');
    var btnPreview = el('button', 'btn btn-ghost', 'معاينة');
    var btnCancel = el('button', 'btn btn-ghost', 'إلغاء');
    btnPreview.type = 'button'; btnCancel.type = 'button';
    btnPreview.disabled = true; btnCancel.disabled = true;
    row1.appendChild(btnPreview); row1.appendChild(btnCancel);

    var row2 = el('div', 'row rep-row');
    var lbl1 = el('span', 'label', 'كرّر المقطع');
    var num1 = document.createElement('input');
    num1.type = 'number'; num1.className = 'num'; num1.min = 1; num1.max = 999; num1.value = 10; num1.inputMode = 'numeric';
    var btnRep = el('button', 'btn btn-green', 'كرّر');
    btnRep.type = 'button'; btnRep.disabled = true;
    row2.appendChild(lbl1); row2.appendChild(num1); row2.appendChild(btnRep);

    var row3 = el('div', 'row rep-row all-row');
    var lbl2 = el('span', 'label', 'كرّر الدعاء');
    var num2 = document.createElement('input');
    num2.type = 'number'; num2.className = 'num'; num2.min = 1; num2.max = 999; num2.value = 10; num2.inputMode = 'numeric';
    var btnAll = el('button', 'btn btn-gold', 'كرّر الكل');
    btnAll.type = 'button';
    row3.appendChild(lbl2); row3.appendChild(num2); row3.appendChild(btnAll);

    panel.appendChild(status);
    panel.appendChild(row1);
    panel.appendChild(row2);
    panel.appendChild(row3);
    root.appendChild(panel);

    if (dua.youtube && dua.youtube.url) {
      var yt = el('a', 'yt-btn');
      yt.href = dua.youtube.url; yt.target = '_blank'; yt.rel = 'noopener';
      yt.innerHTML = '<span class="yt-ic">▶</span> اسمع على يوتيوب' +
        (dua.youtube.who ? '<span class="yt-who">' + dua.youtube.who + '</span>' : '') +
        (dua.youtube.dur ? '<span class="yt-dur">' + dua.youtube.dur + '</span>' : '');
      root.appendChild(yt);
    }

    if (dua.hadith && (dua.hadith.text.length || dua.hadith.sources.length)) {
      var det = document.createElement('details');
      det.className = 'hadith';
      var sum = document.createElement('summary');
      sum.innerHTML = 'شرح الحديث ومعناه<span class="chev">▾</span>';
      det.appendChild(sum);
      var body = el('div', 'body');
      (dua.hadith.text || []).forEach(function (p) { body.appendChild(el('p', null, p)); });
      if (dua.hadith.takhrij) {
        var tk = el('p', 'takhrij');
        tk.appendChild(document.createTextNode('التخريج: ' + dua.hadith.takhrij));
        if (dua.hadith.gradeUrl) {
          var ga = document.createElement('a');
          ga.href = dua.hadith.gradeUrl; ga.target = '_blank'; ga.rel = 'noopener';
          ga.className = 'sharh-link'; ga.textContent = 'الرابط';
          tk.appendChild(document.createTextNode(' '));
          tk.appendChild(ga);
        }
        body.appendChild(tk);
      }
      var sh = dua.hadith.sharh;
      if (sh && sh.text && sh.text.length) {
        body.appendChild(el('h3', 'sharh-h', sh.kind === 'meaning' ? 'شرح معنوي للدعاء' : 'الشرح والمعنى'));
        if (sh.kind === 'meaning') body.appendChild(el('p', 'sharh-tag', 'شرح معنوي — ليس نقلًا عن عالم أو كتاب'));
        var paras = sh.text || [];
        paras.slice(0, 1).forEach(function (p) { body.appendChild(el('p', 'sharh-p', p)); });
        if (paras.length > 1) {
          var more = document.createElement('details');
          more.className = 'sharh-more';
          var sm = document.createElement('summary');
          sm.textContent = 'اقرأ الشرح كامل';
          more.appendChild(sm);
          paras.slice(1).forEach(function (p) { more.appendChild(el('p', 'sharh-p', p)); });
          body.appendChild(more);
        }
        if (sh.from) {
          var cite = el('p', 'sharh-src');
          cite.appendChild(document.createTextNode('المصدر: ' + sh.from + (sh.ref ? ' — ' + sh.ref : '')));
          if (sh.url) {
            var a = document.createElement('a');
            a.href = sh.url; a.target = '_blank'; a.rel = 'noopener';
            a.className = 'sharh-link'; a.textContent = 'الرابط';
            cite.appendChild(document.createTextNode(' '));
            cite.appendChild(a);
          }
          body.appendChild(cite);
        }
      }
      if (!dua.hadith.takhrij) {
        var srcs = el('div', 'srcs');
        (dua.hadith.sources || []).forEach(function (s) { srcs.appendChild(el('span', 'src', s)); });
        body.appendChild(srcs);
      }
      det.appendChild(body);
      root.appendChild(det);
    }

    this.ui = { playBtn: playBtn, seek: seek, tCur: tCur, tDur: tDur, status: status,
                btnPreview: btnPreview, btnCancel: btnCancel, num1: num1, btnRep: btnRep,
                num2: num2, btnAll: btnAll };

    playBtn.addEventListener('click', function () { self.toggleAll(); });
    seek.addEventListener('input', function () {
      if (!self.audio) return;
      self.mode = null; self.remaining = 0;
      self.audio.currentTime = (Number(seek.value) / 1000) * (self.duration() || 0);
      self.paintTime();
    });
    btnPreview.addEventListener('click', function () { self.playSelection(1); });
    btnRep.addEventListener('click', function () { self.playSelection(self.readNum(num1)); });
    btnAll.addEventListener('click', function () { self.playAll(self.readNum(num2)); });
    btnCancel.addEventListener('click', function () { self.clearSelection(); });

    this.bindDrag();
  }

  DuaScreen.prototype.destroy = function () {
    if (this.audio) { try { this.audio.pause(); } catch (e) {} this.audio.src = ''; this.audio = null; }
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    this.unbindDrag && this.unbindDrag();
  };

  DuaScreen.prototype.readNum = function (input) {
    var n = parseInt(input.value, 10);
    if (!isFinite(n) || n < 1) n = 1;
    if (n > 999) n = 999;
    input.value = n;
    return n;
  };

  DuaScreen.prototype.ensureAudio = function () {
    if (this.audio) return this.audio;
    var self = this;
    var a = new Audio();
    a.preload = 'metadata';
    a.playbackRate = RATE;
    a.src = this.dua.audio;
    a.addEventListener('loadedmetadata', function () { self.ui.tDur.textContent = fmt(a.duration); });
    a.addEventListener('ended', function () { self.onBoundary(); });
    a.addEventListener('pause', function () { if (!a.ended) self.setPlayIcon(false); });
    a.addEventListener('play', function () { try { a.playbackRate = RATE; } catch (e) {} self.setPlayIcon(true); self.loop(); });
    this.audio = a;
    return a;
  };

  DuaScreen.prototype.duration = function () {
    var d = (this.audio && isFinite(this.audio.duration)) ? this.audio.duration : (this.dua.duration || 0);
    if (this.dua.playEnd && this.dua.playEnd > 0 && this.dua.playEnd < d) d = this.dua.playEnd;
    return d;
  };

  DuaScreen.prototype.setPlayIcon = function (playing) {
    var p = this.ui.playBtn.querySelector('.ico-play');
    var q = this.ui.playBtn.querySelector('.ico-pause');
    if (p) p.style.display = playing ? 'none' : '';
    if (q) q.style.display = playing ? '' : 'none';
    this.ui.playBtn.setAttribute('aria-label', playing ? 'إيقاف مؤقت' : 'تشغيل');
    this.ui.playBtn.classList.toggle('playing', !!playing);
  };

  DuaScreen.prototype.loop = function () {
    var self = this;
    if (this.raf) cancelAnimationFrame(this.raf);
    function step() {
      var a = self.audio;
      if (!a) return;
      if (self.mode === 'range' && self.range && a.currentTime >= self.range.end) self.onBoundary();
      else if (self.mode === 'all' && self.range && a.currentTime >= self.range.end - 0.05) self.onBoundary();
      self.paintTime();
      if (!a.paused) self.raf = requestAnimationFrame(step);
    }
    this.raf = requestAnimationFrame(step);
  };

  DuaScreen.prototype.onBoundary = function () {
    var a = this.audio;
    if (!a) return;
    if (this.mode && this.remaining > 1) {
      this.remaining--;
      a.currentTime = this.range.start;
      if (a.paused) a.play().catch(function () {});
      this.paintCount();
      return;
    }
    if (this.mode) {
      var start = this.range.start;
      this.mode = null; this.remaining = 0;
      a.pause(); a.currentTime = start;
      this.setPlayIcon(false); this.paintCount(); this.paintTime();
      if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    }
  };

  DuaScreen.prototype.paintCount = function () {
    if (!this.mode) { this.updateSelStatus(); return; }
    var done = this.total - this.remaining + 1;
    var label = this.mode === 'all' ? 'الدعاء كله' : 'المقطع';
    this.ui.status.innerHTML = 'يكرّر <b>' + label + '</b> — مرة <b>' + done + '</b> من <b>' + this.total + '</b>';
  };

  DuaScreen.prototype.toggleAll = function () {
    var a = this.ensureAudio();
    if (this.mode) { this.stop(); return; }
    if (a.paused) {
      if (a.ended) a.currentTime = 0;
      this.range = { start: 0, end: this.duration() };
      this.mode = 'all'; this.remaining = 1; this.total = 1;
      a.play().catch(function () {});
      this.paintCount();
    } else a.pause();
  };

  DuaScreen.prototype.playAll = function (times) {
    var a = this.ensureAudio();
    a.pause();
    this.mode = 'all'; this.total = times; this.remaining = times;
    this.range = { start: 0, end: this.duration() };
    a.currentTime = 0;
    a.play().catch(function () {});
    this.paintCount();
  };

  DuaScreen.prototype.selectionTimes = function () {
    if (this.sel.a == null || this.sel.b == null) return null;
    var a = Math.min(this.sel.a, this.sel.b), b = Math.max(this.sel.a, this.sel.b);
    return {
      start: Math.max(0, this.words[a].s - 0.10),
      end: Math.min(this.duration() || 1e9, this.words[b].e + 0.18),
      a: a, b: b
    };
  };

  DuaScreen.prototype.playSelection = function (times) {
    var t = this.selectionTimes();
    if (!t) return;
    var a = this.ensureAudio();
    a.pause();
    this.mode = 'range';
    this.range = { start: t.start, end: t.end };
    this.total = times; this.remaining = times;
    a.currentTime = t.start;
    a.play().catch(function () {});
    this.paintCount();
  };

  DuaScreen.prototype.stop = function () {
    if (!this.audio) return;
    this.mode = null; this.remaining = 0;
    this.audio.pause();
    this.setPlayIcon(false);
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    this.paintCount();
  };

  DuaScreen.prototype.clearSelection = function () {
    this.sel = { a: null, b: null };
    this.paintSelection();
  };

  DuaScreen.prototype.paintSelection = function () {
    var a = this.sel.a, b = this.sel.b;
    var lo = (a != null && b != null) ? Math.min(a, b) : a;
    var hi = (a != null && b != null) ? Math.max(a, b) : null;
    this.spans.forEach(function (s, i) {
      var on = (lo != null && hi != null && i >= lo && i <= hi);
      s.classList.toggle('sel', on);
      s.classList.remove('edge-r', 'edge-l');
      if (on) {
        if (i === hi) s.classList.add('edge-r');
        if (i === lo) s.classList.add('edge-l');
      }
    });
    var ready = (a != null && b != null);
    this.ui.btnPreview.disabled = !ready;
    this.ui.btnRep.disabled = !ready;
    this.ui.btnCancel.disabled = (a == null);
    this.updateSelStatus();
  };

  DuaScreen.prototype.updateSelStatus = function () {
    var a = this.sel.a, b = this.sel.b;
    if (a != null && b != null) {
      var t = this.selectionTimes();
      this.ui.status.innerHTML = 'من <b>«' + this.words[Math.min(a, b)].w + '»</b> إلى <b>«' + this.words[Math.max(a, b)].w + '»</b> — ' + (t.end - t.start).toFixed(1) + ' ث';
    } else if (a != null) {
      this.ui.status.innerHTML = 'بدأت من <b>«' + this.words[a].w + '»</b> — كمّل لآخر كلمة.';
    } else {
      this.ui.status.innerHTML = 'لم تحدّد مقطعًا بعد — اسحب على الكلمات.';
    }
  };

  DuaScreen.prototype.paintTime = function () {
    var a = this.audio;
    if (!a) return;
    var d = this.duration() || 0;
    this.ui.tCur.textContent = fmt(a.currentTime);
    this.ui.tDur.textContent = fmt(d);
    var pct = d ? (a.currentTime / d) * 100 : 0;
    this.ui.seek.value = Math.round(pct * 10);
    this.ui.seek.style.setProperty('--p', pct + '%');
    var idx = this.wordAt(a.currentTime);
    if (idx !== this.current) {
      if (this.current >= 0 && this.spans[this.current]) this.spans[this.current].classList.remove('active');
      if (idx >= 0 && this.spans[idx]) this.spans[idx].classList.add('active');
      this.current = idx;
    }
  };

  DuaScreen.prototype.wordAt = function (t) {
    var w = this.words;
    if (!w.length) return -1;
    if (t < w[0].s) return -1;
    var lo = 0, hi = w.length - 1, res = 0;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (w[mid].s <= t) { res = mid; lo = mid + 1; }
      else hi = mid - 1;
    }
    return res;
  };

  DuaScreen.prototype.wordFromPoint = function (x, y) {
    var node = null, offset = 0;
    if (document.caretRangeFromPoint) {
      var r = document.caretRangeFromPoint(x, y);
      if (r) { node = r.startContainer; offset = r.startOffset; }
    }
    var elx = node ? (node.nodeType === 1 ? node : node.parentElement) : document.elementFromPoint(x, y);
    while (elx && elx !== this.textEl) {
      if (elx.classList && elx.classList.contains('w')) return Number(elx.dataset.i);
      elx = elx.parentElement;
    }
    return -1;
  };

  DuaScreen.prototype.bindDrag = function () {
    var self = this;
    var textEl = this.textEl;
    var startX = 0, startY = 0, anchor = -1, active = false, locked = false, pointerId = null;

    function onDown(e) {
      if (e.button != null && e.button !== 0) return;
      var i = self.wordFromPoint(e.clientX, e.clientY);
      if (i < 0) return;
      anchor = i; startX = e.clientX; startY = e.clientY;
      active = true; locked = false; pointerId = e.pointerId;
      // don't preventDefault here: allow vertical scrolling until we know it's a drag
    }

    function onMove(e) {
      if (!active) return;
      var dx = Math.abs(e.clientX - startX), dy = Math.abs(e.clientY - startY);
      if (!locked) {
        if (dy > 12 && dy > dx) { active = false; return; }      // vertical → let the page scroll
        if (dx > 7) {
          locked = true;
          self.sel = { a: anchor, b: anchor };
          self.paintSelection();
        } else return;
      }
      if (locked) {
        if (e.cancelable) e.preventDefault();
        var i = self.wordFromPoint(e.clientX, e.clientY);
        if (i >= 0 && i !== self.sel.b) { self.sel.b = i; self.paintSelection(); }
      }
    }

    function onUp(e) {
      if (!active) { locked = false; return; }
      var dx = Math.abs(e.clientX - startX), dy = Math.abs(e.clientY - startY);
      active = false;
      if (!locked && dx < 8 && dy < 8) {
        // tap
        var i = self.wordFromPoint(e.clientX, e.clientY);
        if (i >= 0) {
          if (self.sel.a == null || (self.sel.a != null && self.sel.b != null)) self.sel = { a: i, b: null };
          else self.sel.b = i;
          self.paintSelection();
          var a = self.ensureAudio();
          var w = self.words[i];
          if (w && !self.mode) { a.currentTime = Math.max(0, w.s - 0.05); self.paintTime(); }
        }
      } else if (locked && self.sel.b == null) {
        self.sel.b = self.sel.a;
        self.paintSelection();
      }
      locked = false;
    }

    function onTouchMove(e) {
      if (locked && e.cancelable) e.preventDefault();
    }

    textEl.addEventListener('pointerdown', onDown);
    textEl.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('pointermove', onMove, { passive: false });
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', function () { active = false; locked = false; });

    this.unbindDrag = function () {
      textEl.removeEventListener('pointerdown', onDown);
      textEl.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
    };
  };


  /* ---------------- theme ---------------- */
  function themeGet(){ return document.documentElement.getAttribute('data-theme') || 'light'; }
  function paintTheme(){
    var dark = themeGet() === 'dark';
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', dark ? '#0F151B' : '#EFE2C0');
    document.querySelectorAll('.theme-btn').forEach(function(b){
      var mo = b.querySelector('.ic-moon'), su = b.querySelector('.ic-sun');
      if (mo) mo.style.display = dark ? 'none' : '';
      if (su) su.style.display = dark ? '' : 'none';
    });
  }
  function toggleTheme(){
    var next = themeGet() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('tathbit-theme', next); } catch (e) {}
    paintTheme();
  }

  /* ---------------- install ---------------- */
  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; });

  /* ---------------- sidebar ---------------- */
  function buildSidebar() {
    var ov = el('div', 'sb-overlay');
    var sb = el('aside', 'sidebar');
    sb.setAttribute('aria-label', 'الأقسام');
    var head = '<div class="sb-head"><div class="brandtext"><h2 class="sb-title">تثبيت</h2><p class="tagline">أبواب الدعاء</p></div>' +
      '<button class="icon-btn sb-close" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    var list = '<a class="sb-item' + (parseHash().view === 'home' ? ' active' : '') + '" href="#/"><span class="sb-dot" style="background:#0B3A6A"></span><span>الرئيسية</span></a>';
    CATS.forEach(function (c) {
      if (!c.duas.length && !c.soon && c.count == null) return;
      var active = parseHash().view === 'cat' && parseHash().cat === c.id;
      list += '<a class="sb-item' + (active ? ' active' : '') + '" href="#/c/' + c.id + '">' +
        '<span class="sb-dot" style="background:' + c.c + '"></span><span>' + c.name + '</span>' +
        '<b class="sb-n">' + (c.soon ? 'قريبًا' : (c.count != null ? c.count : c.duas.length)) + '</b></a>';
    });
    var foot = '<div class="sb-foot">' +
      '<button class="sb-item sb-act" type="button" id="sb-install"><span class="sb-dot" style="background:var(--green)"></span><span>تثبيت التطبيق</span></button>' +
      '<button class="sb-item sb-act" type="button" id="sb-theme"><span class="sb-dot" style="background:var(--gold)"></span><span>الوضع الليلي</span></button>' +
      '</div>';
    sb.innerHTML = head + '<nav class="sb-nav">' + list + '</nav>' + foot;
    ov.appendChild(sb);
    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('on'); });

    function close() { ov.classList.remove('on'); setTimeout(function () { if (ov.parentNode) ov.remove(); }, 220); }
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    sb.querySelector('.sb-close').addEventListener('click', close);
    sb.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
    sb.querySelector('#sb-theme').addEventListener('click', function () { toggleTheme(); });
    sb.querySelector('#sb-install').addEventListener('click', function () {
      if (installEvt) { installEvt.prompt(); installEvt = null; close(); return; }
      var btn = sb.querySelector('#sb-install');
      btn.innerHTML = '<span class="sb-dot" style="background:var(--muted)"></span><span style="font-size:13px;font-weight:600">من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية»</span>';
    });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.menu-btn');
    if (b) { e.preventDefault(); buildSidebar(); return; }
    var t = e.target.closest && e.target.closest('.theme-btn');
    if (t) { e.preventDefault(); toggleTheme(); }
  });

  window.addEventListener('hashchange', render);
  render();
  paintTheme();
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
