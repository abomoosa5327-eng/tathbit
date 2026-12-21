(function () {
  'use strict';

  var DUAS = window.DUAS || [];
  var players = [];

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60);
    var s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' + s : s);
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function DuaCard(dua, index) {
    this.dua = dua;
    this.words = dua.words || [];
    this.audio = null;
    this.mode = null;          // null | 'range' | 'all'
    this.range = null;         // {start,end}
    this.remaining = 0;
    this.total = 0;
    this.sel = { a: null, b: null };
    this.current = -1;
    this.raf = null;
    this.build(index);
    players.push(this);
  }

  DuaCard.prototype.build = function (index) {
    var self = this;
    var card = el('article', 'card');
    card.id = 'dua-' + this.dua.id;

    var head = el('div', 'card-head');
    var h = el('h2', 'card-title');
    h.textContent = this.dua.title;
    var badge = el('span', 'badge');
    badge.textContent = this.dua.badge || fmt(this.dua.duration || 0);
    head.appendChild(h);
    head.appendChild(badge);
    card.appendChild(head);

    // dua text
    var text = el('div', 'dua-text');
    text.setAttribute('dir', 'rtl');
    this.spans = [];
    this.words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = w.w;
      s.dataset.i = i;
      s.addEventListener('click', function () { self.onWordClick(i); });
      text.appendChild(s);
      text.appendChild(document.createTextNode(' '));
      self.spans.push(s);
    });
    card.appendChild(text);

    // player
    var player = el('div', 'player');
    var playBtn = el('button', 'btn-play');
    playBtn.type = 'button';
    playBtn.setAttribute('aria-label', 'تشغيل');
    playBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path class="ico-play" d="M8 5.5v13l11-6.5z"/><path class="ico-pause" style="display:none" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
    var seekWrap = el('div', 'seek-wrap');
    var seek = document.createElement('input');
    seek.type = 'range';
    seek.className = 'seek';
    seek.min = 0; seek.max = 1000; seek.value = 0; seek.step = 1;
    var times = el('div', 'times');
    var tCur = el('span', null, '0:00');
    var tDur = el('span', null, fmt(this.dua.duration || 0));
    times.appendChild(tCur); times.appendChild(tDur);
    seekWrap.appendChild(seek); seekWrap.appendChild(times);
    player.appendChild(playBtn); player.appendChild(seekWrap);
    card.appendChild(player);

    // selection panel
    var panel = el('div', 'sel-panel');
    var status = el('p', 'sel-status', 'لم تحدّد مقطعًا بعد — اضغط على أول كلمة ثم على آخر كلمة.');
    var row1 = el('div', 'row');
    var btnPreview = el('button', 'btn btn-ghost', 'معاينة المقطع');
    var btnCancel = el('button', 'btn btn-ghost', 'إلغاء التحديد');
    btnPreview.type = 'button'; btnCancel.type = 'button';
    btnPreview.disabled = true; btnCancel.disabled = true;
    row1.appendChild(btnPreview); row1.appendChild(btnCancel);

    var row2 = el('div', 'row');
    row2.style.marginTop = '8px';
    var lbl1 = el('span', 'label', 'كرّر المقطع');
    var num1 = document.createElement('input');
    num1.type = 'number'; num1.className = 'num'; num1.min = 1; num1.max = 999; num1.value = 10;
    num1.inputMode = 'numeric';
    var btnRep = el('button', 'btn btn-green', 'كرّر المقطع');
    btnRep.type = 'button'; btnRep.disabled = true;
    row2.appendChild(lbl1); row2.appendChild(num1); row2.appendChild(btnRep);

    var row3 = el('div', 'repeat-all row');
    var lbl2 = el('span', 'label', 'كرّر الدعاء كله');
    var num2 = document.createElement('input');
    num2.type = 'number'; num2.className = 'num'; num2.min = 1; num2.max = 999; num2.value = 10;
    num2.inputMode = 'numeric';
    var btnAll = el('button', 'btn btn-gold', 'كرّر الدعاء');
    btnAll.type = 'button';
    row3.appendChild(lbl2); row3.appendChild(num2); row3.appendChild(btnAll);

    panel.appendChild(status);
    panel.appendChild(row1);
    panel.appendChild(row2);
    panel.appendChild(row3);
    card.appendChild(panel);

    var hint = el('p', 'hint', 'التكرار يتوقف لوحده عند آخر مرة، ويمكنك الإيقاف في أي وقت.');
    card.appendChild(hint);

    // hadith
    if (this.dua.hadith) {
      var det = document.createElement('details');
      det.className = 'hadith';
      var sum = document.createElement('summary');
      sum.innerHTML = 'شرح الحديث ومعناه' + '<span class="chev">▾</span>';
      det.appendChild(sum);
      var body = el('div', 'body');
      var paras = this.dua.hadith.text || [];
      paras.forEach(function (p) { body.appendChild(el('p', null, p)); });
      var srcs = el('div');
      (this.dua.hadith.sources || []).forEach(function (s) {
        srcs.appendChild(el('span', 'src', s));
      });
      body.appendChild(srcs);
      det.appendChild(body);
      card.appendChild(det);
    }

    document.getElementById('duas').appendChild(card);

    this.ui = {
      card: card, playBtn: playBtn, seek: seek, tCur: tCur, tDur: tDur,
      status: status, btnPreview: btnPreview, btnCancel: btnCancel,
      num1: num1, btnRep: btnRep, num2: num2, btnAll: btnAll
    };

    // events
    playBtn.addEventListener('click', function () { self.toggleAll(); });
    seek.addEventListener('input', function () {
      if (!self.audio) return;
      self.mode = null; self.remaining = 0;
      var d = self.duration() || 0;
      self.audio.currentTime = (Number(seek.value) / 1000) * d;
      self.paintSeek();
    });
    btnPreview.addEventListener('click', function () { self.playSelection(1); });
    btnRep.addEventListener('click', function () { self.playSelection(self.readNum(num1)); });
    btnAll.addEventListener('click', function () { self.playAll(self.readNum(num2)); });
    btnCancel.addEventListener('click', function () { self.clearSelection(); });
  };

  DuaCard.prototype.readNum = function (input) {
    var n = parseInt(input.value, 10);
    if (!isFinite(n) || n < 1) n = 1;
    if (n > 999) n = 999;
    input.value = n;
    return n;
  };

  DuaCard.prototype.ensureAudio = function () {
    if (this.audio) return this.audio;
    var self = this;
    var a = new Audio();
    a.preload = 'metadata';
    a.src = this.dua.audio;
    a.addEventListener('loadedmetadata', function () {
      self.ui.tDur.textContent = fmt(a.duration);
    });
    a.addEventListener('ended', function () { self.onBoundary(true); });
    a.addEventListener('pause', function () {
      if (!a.ended) self.setPlayIcon(false);
    });
    a.addEventListener('play', function () {
      self.setPlayIcon(true);
      players.forEach(function (p) { if (p !== self && p.audio && !p.audio.paused) p.stop(); });
      self.loop();
    });
    this.audio = a;
    return a;
  };

  DuaCard.prototype.duration = function () {
    return (this.audio && isFinite(this.audio.duration)) ? this.audio.duration : (this.dua.duration || 0);
  };

  DuaCard.prototype.setPlayIcon = function (playing) {
    var p = this.ui.playBtn.querySelector('.ico-play');
    var q = this.ui.playBtn.querySelector('.ico-pause');
    if (p) p.style.display = playing ? 'none' : '';
    if (q) q.style.display = playing ? '' : 'none';
    this.ui.playBtn.setAttribute('aria-label', playing ? 'إيقاف مؤقت' : 'تشغيل');
  };

  DuaCard.prototype.loop = function () {
    var self = this;
    if (this.raf) cancelAnimationFrame(this.raf);
    function step() {
      var a = self.audio;
      if (!a) return;
      if (self.mode === 'range' && self.range) {
        if (a.currentTime >= self.range.end) { self.onBoundary(false); }
      } else if (self.mode === 'all' && self.range) {
        if (a.currentTime >= self.range.end - 0.05) { self.onBoundary(false); }
      }
      self.paintTime();
      if (!a.paused) self.raf = requestAnimationFrame(step);
    }
    this.raf = requestAnimationFrame(step);
  };

  DuaCard.prototype.onBoundary = function (ended) {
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
      this.mode = null;
      this.remaining = 0;
      a.pause();
      a.currentTime = start;
      this.setPlayIcon(false);
      this.paintCount();
      this.paintTime();
      if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    }
  };

  DuaCard.prototype.paintCount = function () {
    if (!this.mode) {
      this.updateSelStatus();
      return;
    }
    var done = this.total - this.remaining + 1;
    var label = this.mode === 'all' ? 'الدعاء كله' : 'المقطع';
    this.ui.status.innerHTML = 'يكرّر <b>' + label + '</b> — مرة <b>' + done + '</b> من <b>' + this.total + '</b>';
  };

  DuaCard.prototype.toggleAll = function () {
    var a = this.ensureAudio();
    if (this.mode) { this.stop(); return; }
    if (a.paused) {
      if (a.ended || (this.range && Math.abs(a.currentTime - this.range.end) < 0.15)) a.currentTime = 0;
      this.range = { start: 0, end: this.duration() };
      this.mode = 'all'; this.remaining = 1; this.total = 1;
      a.play().catch(function () {});
      this.paintCount();
    } else {
      a.pause();
    }
  };

  DuaCard.prototype.playAll = function (times) {
    var a = this.ensureAudio();
    a.pause();
    this.mode = 'all';
    this.total = times; this.remaining = times;
    this.range = { start: 0, end: this.duration() };
    a.currentTime = 0;
    a.play().catch(function () {});
    this.paintCount();
  };

  DuaCard.prototype.selectionTimes = function () {
    if (this.sel.a == null || this.sel.b == null) return null;
    var a = Math.min(this.sel.a, this.sel.b);
    var b = Math.max(this.sel.a, this.sel.b);
    var start = Math.max(0, this.words[a].s - 0.10);
    var end = Math.min(this.duration() || 1e9, this.words[b].e + 0.18);
    return { start: start, end: end, a: a, b: b };
  };

  DuaCard.prototype.playSelection = function (times) {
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

  DuaCard.prototype.stop = function () {
    if (!this.audio) return;
    this.mode = null; this.remaining = 0;
    this.audio.pause();
    this.setPlayIcon(false);
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    this.paintCount();
  };

  DuaCard.prototype.onWordClick = function (i) {
    var a = this.ensureAudio();
    if (this.sel.a == null || (this.sel.a != null && this.sel.b != null)) {
      this.sel = { a: i, b: null };
    } else {
      this.sel.b = i;
    }
    this.paintSelection();
    // seek to the tapped word so the preview starts from there
    var w = this.words[i];
    if (w && !this.mode) {
      a.currentTime = Math.max(0, w.s - 0.05);
      this.paintTime();
    }
  };

  DuaCard.prototype.clearSelection = function () {
    this.sel = { a: null, b: null };
    this.paintSelection();
  };

  DuaCard.prototype.paintSelection = function () {
    var self = this;
    var a = this.sel.a, b = this.sel.b;
    var lo = (a != null && b != null) ? Math.min(a, b) : a;
    var hi = (a != null && b != null) ? Math.max(a, b) : null;
    this.spans.forEach(function (s, i) {
      s.classList.toggle('sel', lo != null && hi != null && i >= lo && i <= hi);
      s.classList.remove('edge-r', 'edge-l');
      if (lo != null && hi != null) {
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

  DuaCard.prototype.updateSelStatus = function () {
    var a = this.sel.a, b = this.sel.b;
    var ready = (a != null && b != null);
    if (ready) {
      var t = this.selectionTimes();
      var secs = (t.end - t.start).toFixed(1);
      this.ui.status.innerHTML = 'المقطع: من <b>«' + this.words[Math.min(a, b)].w + '»</b> إلى <b>«' + this.words[Math.max(a, b)].w + '»</b> — ' + secs + ' ثانية.';
    } else if (a != null) {
      this.ui.status.innerHTML = 'بدأت من <b>«' + this.words[a].w + '»</b> — اختر الآن آخر كلمة في المقطع.';
    } else {
      this.ui.status.innerHTML = 'لم تحدّد مقطعًا بعد — اضغط على أول كلمة ثم على آخر كلمة.';
    }
  };

  DuaCard.prototype.paintTime = function () {
    var a = this.audio;
    if (!a) return;
    var d = this.duration() || 0;
    this.ui.tCur.textContent = fmt(a.currentTime);
    this.ui.tDur.textContent = fmt(d);
    var pct = d ? (a.currentTime / d) * 100 : 0;
    this.ui.seek.value = Math.round(pct * 10);
    this.ui.seek.style.setProperty('--p', pct + '%');
    // highlight current word
    var idx = this.wordAt(a.currentTime);
    if (idx !== this.current) {
      if (this.current >= 0 && this.spans[this.current]) this.spans[this.current].classList.remove('active');
      if (idx >= 0 && this.spans[idx]) this.spans[idx].classList.add('active');
      this.current = idx;
    }
  };

  DuaCard.prototype.wordAt = function (t) {
    var w = this.words;
    if (!w.length) return -1;
    var lo = 0, hi = w.length - 1, ans = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (t < w[mid].s) hi = mid - 1;
      else if (t > w[mid].e) lo = mid + 1;
      else return mid;
    }
    return -1;
  };

  function boot() {
    if (!DUAS.length) {
      document.getElementById('duas').innerHTML = '<div class="card"><p class="sel-status">لا توجد أدعية بعد.</p></div>';
      return;
    }
    DUAS.forEach(function (d, i) { new DuaCard(d, i); });
    window.__cards = players;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) players.forEach(function (p) { if (p.audio && !p.audio.paused && p.mode) { /* keep playing */ } });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
