/*
 * 成语开演啦 · H5 验证原型界面
 * 纯原生 JS，无框架、无外链资源。学习状态由 js/core.js 管理并保存在本机 localStorage。
 */
(function () {
  'use strict';

  var C = window.CYK.Content;
  var Core = window.CYK.Core;
  var Ill = window.CYK.Illustrations;
  var Audio = window.CYK.Audio;

  var appEl = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var PREFS_KEY = 'cyk_prefs_v1';
  var GUIDE = {
    xiaoman: { name: '小满', age: '5–6 岁', note: '先看图、听故事' },
    xiaoan: { name: '小安', age: '7–8 岁', note: '自己读题' }
  };
  var ACT_CLASS = ['act-weather', 'act-focus', 'act-action'];

  var state;
  var prefs;
  var screen = 'home';
  var session = null;
  var ui = {};
  var toastTimer = null;
  var sayTimer = null;
  var armTimer = null;
  var resizeTimer = null;

  /* ───────────────────────── 基础工具 ───────────────────────── */

  function esc(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function today() { return Core.todayKey(); }

  function soundOn() { return !!(state && state.settings && state.settings.sound !== false); }

  function currentGuide() {
    return GUIDE[prefs.guide] || GUIDE.xiaoman;
  }

  function showToast(message, duration) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('show'); }, duration || 2300);
  }

  /* ───────────────────────── 图标 ───────────────────────── */

  var ICONS = {
    brand: '<path d="M12 2.5c1.3 4.8 3.9 7.4 8.7 8.7-4.8 1.3-7.4 3.9-8.7 8.7-1.3-4.8-3.9-7.4-8.7-8.7C8.1 9.9 10.7 7.3 12 2.5Z" fill="currentColor" stroke="none"/><circle cx="12" cy="11.2" r="2.1" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    volume: '<path d="M4 9.5v5h3.2l4.3 3.6V5.9L7.2 9.5H4Z" fill="currentColor" stroke="none"/><path d="M15 9a4 4 0 0 1 0 6"/><path d="M17.8 6.5a8 8 0 0 1 0 11"/><path class="slash" d="M4 4l16 16"/>',
    theater: '<path d="M4.5 20V10.2a7.5 7.5 0 0 1 15 0V20"/><path d="M2.5 20h19"/><path d="M9 20v-5.3a3 3 0 0 1 6 0V20"/><path d="M2.5 10.2 12 4.3l9.5 5.9"/>',
    album: '<rect x="4.5" y="3.5" width="15" height="17" rx="3"/><path d="M8.5 8.5h7M8.5 12.5h7M8.5 16.5h4.3"/>',
    parent: '<circle cx="9" cy="8" r="3.2"/><path d="M2.8 20c.5-3.8 2.8-5.6 6.2-5.6s5.7 1.8 6.2 5.6"/><path d="M16.5 8.5h5M19 6v5"/>',
    play: '<path d="M7.5 4.8v14.4L19.4 12 7.5 4.8Z" fill="currentColor" stroke="none"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevronRight: '<path d="M9 5l7 7-7 7"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M4.5 12.5l5 5 10-11"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.3L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.3L20 15"/><path d="M20 20v-5h-5"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6.5 6.5 0 0 0-4 11.6c.7.6 1.1 1.3 1.3 2.1h5.4c.2-.8.6-1.5 1.3-2.1A6.5 6.5 0 0 0 12 3Z"/>',
    sparkles: '<path d="M11 3c1 5 3 7 8 8-5 1-7 3-8 8-1-5-3-7-8-8 5-1 7-3 8-8Z"/><path d="M19 15c.4 2 1.2 2.8 3 3-1.8.2-2.6 1-3 3-.4-2-1.2-2.8-3-3 1.8-.2 2.6-1 3-3Z"/>',
    say: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.1 7.9-7.5 9.5-4.4-1.6-7.5-4.9-7.5-9.5V6L12 3Z"/><path d="M8.7 12l2.3 2.3 4.4-4.6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    star: '<path d="M12 2.7l2.86 5.8 6.4.93-4.63 4.51 1.1 6.38L12 17.3l-5.73 3.02 1.1-6.38L2.74 9.43l6.4-.93L12 2.7Z" fill="currentColor" stroke="none"/>',
    moon: '<path d="M19.5 14.3A8.2 8.2 0 0 1 9.7 4.5 8.4 8.4 0 1 0 19.5 14.3Z" fill="currentColor" stroke="none"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10.5" rx="3"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'
  };

  function icon(name, extraClass) {
    var cls = extraClass ? ' ' + extraClass : '';
    return '<svg class="ico-svg' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }

  function avatarSvg(which) {
    if (which === 'xiaoan') {
      return '<svg viewBox="0 0 64 64" aria-hidden="true">' +
        '<circle cx="32" cy="36" r="18.5" fill="#F7C6A4" stroke="#26354A" stroke-width="2.2"/>' +
        '<path d="M13 32c0-12 8-21 19.5-21 9.7 0 16.2 5.8 18.8 16.5-4.4-4.4-9-6.4-15-6.4-1.6 3.8-6.5 6.2-13.3 6.7-4.4.3-8.2 1.6-10 4.2Z" fill="#1A233D" stroke="#26354A" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M31.5 11c.4-4 4-6.2 7.2-4.4" fill="none" stroke="#1A233D" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M23 35c1.5-1.8 4-1.8 5.5 0M35.5 35c1.5-1.8 4-1.8 5.5 0" fill="none" stroke="#26354A" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="21" cy="42" r="3.1" fill="#F08A8A" opacity=".55"/><circle cx="43" cy="42" r="3.1" fill="#F08A8A" opacity=".55"/>' +
        '<path d="M27 43c3 3.4 7 3.4 10 0" fill="none" stroke="#26354A" stroke-width="2.2" stroke-linecap="round"/>' +
        '</svg>';
    }
    return '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<circle cx="14" cy="20" r="7.2" fill="#1A233D" stroke="#26354A" stroke-width="2"/>' +
      '<circle cx="50" cy="20" r="7.2" fill="#1A233D" stroke="#26354A" stroke-width="2"/>' +
      '<circle cx="14.5" cy="17" r="1.8" fill="#E5654E"/><circle cx="49.5" cy="17" r="1.8" fill="#E5654E"/>' +
      '<circle cx="32" cy="36" r="18.5" fill="#F7C6A4" stroke="#26354A" stroke-width="2.2"/>' +
      '<path d="M13.2 32c1-12 8.2-20 18.8-20 10.3 0 17.3 7.2 18.8 19.2-4.2-6-11-9.2-18.8-9.2-8.2 0-14.5 3.4-18.8 10Z" fill="#1A233D" stroke="#26354A" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M23 35c1.5-1.8 4-1.8 5.5 0M35.5 35c1.5-1.8 4-1.8 5.5 0" fill="none" stroke="#26354A" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="21" cy="42" r="3.1" fill="#F08A8A" opacity=".55"/><circle cx="43" cy="42" r="3.1" fill="#F08A8A" opacity=".55"/>' +
      '<path d="M27 43c3 3.4 7 3.4 10 0" fill="none" stroke="#26354A" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>';
  }

  function art(key, alt) {
    return '<div class="art-wrap"><canvas class="art" data-ill="' + esc(key) + '" role="img" aria-label="' + esc(alt) + '">' + esc(alt) + '</canvas></div>';
  }

  function mountIllustrations(root) {
    var list = root.querySelectorAll('canvas[data-ill]');
    for (var i = 0; i < list.length; i++) {
      (function (canvas) {
        var rect = canvas.getBoundingClientRect();
        if (rect.width < 2) return;
        var ratio = Math.min(2, window.devicePixelRatio || 1);
        var cw = Math.round(rect.width * ratio);
        var ch = Math.round(rect.width * 54 / 100 * ratio);
        canvas.width = cw;
        canvas.height = ch;
        var ctx = canvas.getContext('2d');
        try {
          Ill.draw(ctx, canvas.getAttribute('data-ill'), 0, 0, cw, ch);
        } catch (err) {
          ctx.fillStyle = '#F4E7D2';
          ctx.fillRect(0, 0, cw, ch);
        }
      }(list[i]));
    }
  }

  function stars(level) {
    var n = Math.max(0, Math.min(5, Number(level) || 0));
    var out = '<span class="stars" role="img" aria-label="印章 ' + n + ' 颗星">';
    for (var i = 0; i < 5; i++) out += icon('star', 'star' + (i < n ? ' on' : ''));
    return out + '</span>';
  }

  function highlightNarration(text, word) {
    var safe = esc(text);
    var safeWord = esc(word);
    if (!word || safe.indexOf(safeWord) === -1) return safe;
    return safe.replace(safeWord, '<span class="idiom-highlight">' + safeWord + '</span>');
  }

  function nextReviewLabel(progress) {
    var t = today();
    if (progress.nextDue <= t) return '今天可以复习';
    var days = Core.diffDays(t, progress.nextDue);
    return days + ' 天后再认一次';
  }

  /* ───────────────────────── 持久化 ───────────────────────── */

  function loadState() {
    try {
      var raw = window.localStorage.getItem(Core.STORAGE_KEY);
      return Core.normalizeState(raw ? JSON.parse(raw) : null);
    } catch (err) {
      return Core.createInitialState();
    }
  }

  function saveState() {
    try { window.localStorage.setItem(Core.STORAGE_KEY, JSON.stringify(state)); } catch (err) { /* 无痕模式或存储禁用时仍可本次体验 */ }
  }

  function loadPrefs() {
    try {
      var raw = JSON.parse(window.localStorage.getItem(PREFS_KEY) || '{}');
      return { guide: (raw.guide === 'xiaoman' || raw.guide === 'xiaoan') ? raw.guide : null };
    } catch (err) {
      return { guide: null };
    }
  }

  function savePrefs() {
    try { window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (err) { /* ignore */ }
  }

  /* ───────────────────────── 渲染入口 ───────────────────────── */

  function isModalOpen() { return !!(ui && ui.modal); }

  function render(keepScroll) {
    var y = keepScroll ? window.scrollY : 0;
    Audio.stopSpeak();
    document.body.classList.toggle('modal-open', isModalOpen());
    var html;
    if (screen === 'welcome') html = renderWelcome();
    else if (screen === 'guide') html = renderGuide();
    else if (screen === 'play') html = renderPlay();
    else if (screen === 'collection') html = renderCollection();
    else html = renderHome();
    html += renderOverlay();
    appEl.innerHTML = html;
    mountIllustrations(appEl);
    window.scrollTo(0, keepScroll ? y : 0);
  }

  function renderTopbar() {
    var on = soundOn();
    return '<header class="topbar">' +
      '<div class="brand"><span class="brand-mark">' + icon('brand') + '</span>' +
      '<div class="brand-text"><span class="brand-name">成语开演啦</span><span class="brand-note">不背成语 · 先帮个忙</span></div></div>' +
      '<div class="top-actions"><button type="button" class="icon-btn' + (on ? '' : ' muted') + '" data-action="sound-toggle" aria-label="' + (on ? '关闭声音' : '打开声音') + '" aria-pressed="' + (!on) + '">' + icon('volume') + '</button></div>' +
      '</header>';
  }

  function renderBottomNav(active) {
    return '<nav class="bottom-nav" aria-label="主导航">' +
      '<button type="button" class="nav-btn' + (active === 'home' ? ' active' : '') + '" data-action="nav-home"' + (active === 'home' ? ' aria-current="page"' : '') + '>' + icon('theater') + '<span>小剧场</span></button>' +
      '<button type="button" class="nav-btn' + (active === 'collection' ? ' active' : '') + '" data-action="nav-collection"' + (active === 'collection' ? ' aria-current="page"' : '') + '>' + icon('album') + '<span>锦囊册</span></button>' +
      '<button type="button" class="nav-btn" data-action="nav-parent">' + icon('parent') + '<span>家长</span></button>' +
      '</nav>';
  }

  /* ───────────────────────── 欢迎与搭档 ───────────────────────── */

  function renderWelcome() {
    return '<section class="screen welcome" aria-labelledby="welcomeTitle">' +
      '<header class="welcome-head"><span class="welcome-brandmark">' + icon('brand') + '</span><div><p class="welcome-eyebrow">给 5–8 岁 · 亲子小剧场</p><p class="welcome-brand">成语开演啦</p></div></header>' +
      '<div class="welcome-art">' + art('xing_teach', '小满和小安举着小旗，开心地走在春游队伍里') +
      '<span class="art-float float-a">9 个成语 · 9 个小麻烦</span><span class="art-float float-b">不背成语，先帮忙</span></div>' +
      '<h1 class="welcome-title" id="welcomeTitle">故事里的人遇到麻烦，<br><em>请成语来帮个忙。</em></h1>' +
      '<p class="welcome-lead">小满和小安的一天里，藏着好多小麻烦。看懂画面，选一个成语帮他们过关，再说给大人听——成语就这么“活”起来啦。</p>' +
      '<ol class="welcome-steps">' +
      '<li class="welcome-step"><span class="num">1</span><strong>看故事</strong><span>跟着画面读懂发生了什么</span></li>' +
      '<li class="welcome-step"><span class="num">2</span><strong>选成语</strong><span>在相似的新情境里选对锦囊</span></li>' +
      '<li class="welcome-step"><span class="num">3</span><strong>说一说</strong><span>关掉屏幕，演给家人看</span></li>' +
      '</ol>' +
      '<div class="welcome-actions"><button type="button" class="btn btn-primary btn-block" data-action="welcome-start">' + icon('play') + '开演，去小剧场</button>' +
      '<p class="welcome-meta">每场约 6–8 分钟 · 每天 2 场就收工 · 不收集姓名与照片</p></div>' +
      '</section>';
  }

  function renderGuide() {
    var canCancel = !!(state.welcomed && prefs.guide);
    var cards = ['xiaoman', 'xiaoan'].map(function (key) {
      var g = GUIDE[key];
      var illustration = key === 'xiaoman' ? 'yi_teach' : 'xiong_teach';
      var alt = key === 'xiaoman' ? '小满坐在书桌前，专心致志地画画' : '小安在镜子前练习，胸有成竹';
      var desc = key === 'xiaoman'
        ? '喜欢问“为什么”。慢慢看、大胆猜，选错了也没关系。'
        : '爱动手试一试。自己读题、说想法，再收下自己的小锦囊。';
      return '<button type="button" class="guide-card ' + key + '" data-action="guide-pick" data-guide="' + key + '" aria-label="选' + g.name + '做今天的搭档">' +
        art(illustration, alt) +
        '<span class="guide-copy"><span class="guide-avatar">' + avatarSvg(key) + '</span>' +
        '<span class="guide-info"><span class="guide-name">' + g.name + '<small>' + g.age + ' · ' + g.note + '</small></span>' +
        '<span class="guide-desc">' + desc + '</span></span>' +
        '<span class="guide-pick">' + icon('arrowRight') + '</span></span></button>';
    }).join('');
    return '<section class="screen guide" aria-labelledby="guideTitle">' +
      '<header class="welcome-head"><span class="welcome-brandmark">' + icon('brand') + '</span><div><p class="welcome-eyebrow">开演前 · 选个小搭档</p><p class="welcome-brand">成语开演啦</p></div></header>' +
      '<div class="guide-head"><h1 class="guide-title" id="guideTitle">今天，想和谁一起开演？</h1><p class="guide-sub">选谁都可以，以后在小剧场随时能换。故事里小满和小安都会出现。</p></div>' +
      '<div class="guide-cards">' + cards + '</div>' +
      (canCancel ? '<button type="button" class="btn btn-ghost btn-block" data-action="guide-cancel">先不换，回小剧场</button>' : '') +
      '<p class="guide-foot">不需要输入名字、生日或照片。<br>今天的小搭档只记在这台设备上。</p>' +
      '</section>';
  }

  /* ───────────────────────── 小剧场首页 ───────────────────────── */

  function renderHome() {
    var t = today();
    var info = Core.getHomeInfo(state, t);
    var guide = currentGuide();
    var rec = info.recommendation;
    var hero;

    if (rec) {
      var idiom = Core.getIdiom(rec.idiomId);
      var isReview = rec.type === 'review';
      hero = '<article class="hero-card" aria-label="今日小剧场推荐">' +
        '<div class="hero-art-wrap">' + art(idiom.teach.illustration, idiom.teach.sceneTitle + '：' + idiom.word) +
        '<span class="hero-badge">' + esc(idiom.teach.chip) + '</span>' +
        '<span class="mode-badge' + (isReview ? ' review' : '') + '">' + (isReview ? '复习 · 再认一次' : '初遇 · 新锦囊') + '</span></div>' +
        '<div class="hero-body"><p class="hero-kicker">今日小剧场</p>' +
        '<div class="hero-title-row"><h1 class="idiom-title">' + esc(idiom.word) + '</h1><span class="pinyin">' + esc(idiom.pinyin) + '</span></div>' +
        '<p class="hero-meaning">' + esc(idiom.meaning) + '</p>' +
        '<div class="hero-scene">' + icon('theater') + '<span>' + esc(idiom.teach.sceneTitle) + ' · ' + (isReview ? '用新故事再认一次' : '看画面，选出最合适的成语') + '</span></div>' +
        '<button type="button" class="btn btn-primary hero-cta" data-action="start-play"><span class="play-dot">' + icon('play') + '</span>' + (isReview ? '去复习' : '开演') + '</button></div></article>';
    } else {
      var allDone = info.allLearned && info.dueCount === 0;
      hero = '<article class="hero-card" aria-label="今日小剧场已完成">' +
        '<div class="hero-art-wrap">' + art('xing_review', '小满和小安一起放风筝，收获满满') +
        '<span class="hero-badge">今日小剧场</span><span class="mode-badge review">已收工</span></div>' +
        '<div class="hero-body"><p class="hero-kicker">今日小剧场</p>' +
        '<h1 class="hero-title-row" style="margin:0"><span class="idiom-title" style="font-size:29px;letter-spacing:.03em">' + (allDone ? '九枚锦囊都收齐啦' : '今天的戏演完啦') + '</span></h1>' +
        '<p class="hero-meaning">' + (allDone ? '今天没有到期的复习。明天再来看看，让小锦囊陪你解决新麻烦。' : '小脑袋需要休息。明天再来，复习会像老朋友一样等着你。') + '</p>' +
        '<div class="hero-scene">' + icon('sparkles') + '<span>今天不贪多：留一点想头，明天更想演。</span></div></div></article>';
    }

    var dots = '';
    for (var d = 0; d < info.dailyLimit; d++) {
      var dc = d < info.dailyUsed ? ' done' : (d === info.dailyUsed && info.plan.length ? ' current' : '');
      dots += '<span class="slot-dot' + dc + '"></span>';
    }
    var planItems;
    if (!info.plan.length) {
      planItems = '<div class="plan-empty"><span class="spark">' + icon('sparkles') + '</span><span>' + (info.allLearned && info.dueCount === 0 ? '今天没有到期的复习，九枚锦囊都收齐啦。' : (info.dailyComplete ? '今天的放映单演完啦，明天再来！' : '今天没有要演的啦，明天再来看看。')) + '</span></div>';
    } else {
      planItems = '<ol class="plan-list">' + info.plan.map(function (item, idx) {
        var isR = item.type === 'review';
        var name = isR ? Core.getIdiom(item.idiomId).word : '新朋友 · 先留个小悬念';
        return '<li class="plan-item' + (idx === 0 ? ' current' : '') + '"><span class="plan-kind' + (isR ? ' review' : '') + '">' + (isR ? '复习' : '初遇') + '</span><span class="plan-name">' + esc(name) + '</span></li>';
      }).join('') + '</ol>';
    }

    var actTiles = C.ACTS.map(function (act, actIndex) {
      var learned = C.IDIOMS.filter(function (item) { return item.act === actIndex && Core.getProgress(state, item.id); }).length;
      var desc = ['开心藏不住，紧张也说得出', '把心放到一件事上', '想到就做，做完做好'][actIndex];
      return '<button type="button" class="act-tile ' + ACT_CLASS[actIndex] + '" data-action="nav-collection">' +
        '<span class="act-tile-top"><span class="act-dot"></span><span class="act-count">' + learned + ' / 3</span></span>' +
        '<span class="act-name">' + esc(act.name) + '</span><span class="act-desc">' + desc + '</span></button>';
    }).join('');

    return '<section class="screen home" aria-label="小剧场首页">' + renderTopbar() +
      '<div class="home-body">' +
      '<div class="hello-row"><p class="hello">你好，' + guide.name + '！<small>今天也来小剧场，看故事、帮个忙。</small></p>' +
      '<button type="button" class="hello-switch" data-action="open-guide">换个搭档</button></div>' +
      hero +
      '<section class="plan-card" aria-label="今日放映单"><div class="plan-head"><h2 class="plan-title">今日放映单</h2><span class="plan-count">今天 ' + info.dailyUsed + ' / ' + info.dailyLimit + ' 场</span></div>' +
      '<div class="slot-dots" aria-hidden="true">' + dots + '</div>' + planItems +
      '<p class="plan-note">' + (info.dailyLimit > Core.DAILY_LIMIT ? '今天已由家长加演。演完这一场就收工，留一点想头给明天。' : '每天 2 场，约 6–8 分钟。演完就收工，明天再来。') + '</p></section>' +
      '<section aria-label="三幕小剧场"><div class="section-head"><h2 class="section-title">三幕小剧场</h2><span class="section-sub">已学的成语，都在锦囊册里</span></div><div class="act-grid">' + actTiles + '</div></section>' +
      '<p class="home-bottom-note">选错没关系，能说出“为什么”才是真本领。<br>每收下一枚锦囊，明天它会再来找你一次。</p>' +
      '</div>' + renderBottomNav('home') + '</section>';
  }

  /* ───────────────────────── 锦囊册 ───────────────────────── */

  function renderCollection() {
    var stats = Core.getStats(state, today());
    var learnedPercent = stats.total ? Math.round(stats.learned / stats.total * 100) : 0;
    var sections = C.ACTS.map(function (act, ai) {
      var idioms = C.IDIOMS.filter(function (x) { return x.act === ai; });
      var actLearned = 0;
      var cards = idioms.map(function (idiom) {
        var p = Core.getProgress(state, idiom.id);
        if (p) actLearned++;
        var level = p ? p.level : 0;
        var cls = 'idiom-card' + (p ? '' : ' locked');
        var action = p ? ' data-action="open-detail" data-id="' + idiom.id + '"' : ' data-action="locked-detail"';
        return '<button type="button" class="' + cls + '"' + action + ' aria-label="' + esc(idiom.word) + '，' + (p ? '已学，印章 ' + level + ' 颗星' : '还没学') + '">' +
          '<span class="idiom-thumb">' + art(idiom.teach.illustration, idiom.teach.sceneTitle) + '</span>' +
          '<span class="idiom-info"><span class="idiom-word">' + esc(idiom.word) + '</span><span class="idiom-pinyin">' + esc(idiom.pinyin) + '</span>' + (p ? stars(level) : '') + '</span></button>';
      }).join('');
      return '<section class="act-section ' + ACT_CLASS[ai] + '" aria-label="' + esc(act.name) + '"><div class="act-head"><div class="act-head-left"><span class="act-index">' + (ai + 1) + '</span><h2 class="act-title">' + esc(act.name) + '</h2></div><span class="act-meta">' + actLearned + ' / ' + idioms.length + ' 枚</span></div><div class="idiom-grid">' + cards + '</div></section>';
    }).join('');

    return '<section class="screen collection" aria-label="我的锦囊册">' + renderTopbar() +
      '<div class="collection-body"><h1 class="col-title">我的锦囊册</h1><p class="col-sub">收齐九枚，遇到小麻烦时就想得起。点开已学的锦囊，可以再听一遍、读一遍。</p>' +
      '<div class="col-summary"><div class="summary-row"><div class="big-stat">' + stats.learned + '<small>/ ' + stats.total + ' 枚已收下</small></div><div class="summary-meta">' + stats.mastered + ' 枚很熟啦<br>累计 ' + stats.stars + ' 颗印章星</div></div>' +
      '<div class="progress-track" role="progressbar" aria-label="锦囊收集进度" aria-valuemin="0" aria-valuemax="' + stats.total + '" aria-valuenow="' + stats.learned + '"><div class="progress-fill" style="width:' + learnedPercent + '%"></div></div>' +
      '<div class="col-tip">' + icon('sparkles') + '<span>达到 4 颗星就算“很熟啦”；没学到的锦囊不着急，按每天的放映单慢慢登台。</span></div></div>' +
      sections +
      '<p class="col-footnote">印章星每周会再认一次：第一次 1 天后，接着 3、7、14、30 天。<br>第一次没选对，也会照常收下，只是明天会再轻轻认一次。</p>' +
      '</div>' + renderBottomNav('collection') + '</section>';
  }

  /* ───────────────────────── 演出一场 ───────────────────────── */

  function stepsFor(mode) {
    return mode === 'review' ? ['再认一次', '换个故事', '说一说'] : ['看故事', '选成语', '说一说'];
  }

  function activeStep() {
    if (!session) return 0;
    if (session.stage === 'teach') return 0;
    if (session.stage === 'quiz') return 1;
    if (session.stage === 'review') return 1;
    return 2;
  }

  function startPlay() {
    var info = Core.getHomeInfo(state, today());
    if (!info.recommendation) { showToast('今天没有要演的啦，明天再来看看。'); return; }
    var rec = info.recommendation;
    session = {
      idiomId: rec.idiomId,
      mode: rec.type,
      stage: rec.type === 'new' ? 'teach' : 'quiz',
      firstTry: true,
      wrongIds: [],
      saying: false,
      sayLeft: 20,
      sayDone: false,
      closure: null
    };
    ui = {};
    screen = 'play';
    render();
  }

  function optionOrder(idiom, stage) {
    var source = idiom[stage].options.slice();
    var seed = 0;
    var key = idiom.id + stage;
    for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) % 997;
    var shift = seed % 3 === 1 ? 2 : 1;
    var out = [];
    for (var j = 0; j < source.length; j++) out.push(source[(j + shift) % source.length]);
    return out;
  }

  function renderPlayTop(idiom) {
    var isReview = session.mode === 'review';
    var steps = stepsFor(session.mode);
    var active = activeStep();
    var pills = steps.map(function (label, idx) {
      var cls = idx === active ? ' active' : (idx < active ? ' done' : '');
      return '<span class="step-pill' + cls + '"><span class="num">' + (idx + 1) + '</span>' + label + '</span>';
    }).join('');
    return '<header class="play-top"><div class="play-top-row"><button type="button" class="close-btn" data-action="exit-play" aria-label="退出本场">' + icon('close') + '</button>' +
      '<div class="play-title-wrap"><p class="play-title">' + (isReview ? '复习场' : '初遇场') + '<small>' + esc(idiom.word) + '</small></p></div></div>' +
      '<div class="stepper' + (isReview ? ' review-mode' : '') + '" aria-label="本场步骤">' + pills + '</div></header>';
  }

  function renderTeach(idiom) {
    return '<div class="scene-hero">' + art(idiom.teach.illustration, idiom.teach.sceneTitle) + '<span class="scene-chip">' + esc(idiom.teach.chip) + '</span></div>' +
      '<div class="scene-heading"><p class="scene-kicker">初遇 · 先看故事，不急着背</p><h2 class="scene-title">' + esc(idiom.teach.sceneTitle) + '</h2></div>' +
      '<div class="word-panel"><div class="word-hero"><h3 class="idiom-title">' + esc(idiom.word) + '</h3><span class="pinyin">' + esc(idiom.pinyin) + '</span></div></div>' +
      '<div class="narration-card"><p class="narration-label">' + icon('theater') + '故事里这样说</p><p class="narration-text">' + highlightNarration(idiom.teach.narration, idiom.word) + '</p></div>' +
      '<div class="cue-box"><span class="cue-bulb">' + icon('bulb') + '</span><div><strong>记一记小线索</strong><p>' + esc(idiom.cue) + '</p></div></div>' +
      '<div class="tts-row"><button type="button" class="tts-btn" data-action="speak-teach">' + icon('volume') + '听故事</button><span class="tts-hint">' + (soundOn() ? '也可以请爸爸妈妈读一遍' : '声音关着，打开右上角小喇叭就能听') + '</span></div>';
  }

  function renderQuestion(idiom, stage) {
    var round = idiom[stage];
    var isReviewMode = session.mode === 'review';
    var kicker = stage === 'review' ? '复习 · 换个新故事，还认得它吗' : (isReviewMode ? '复习 · 再认一次' : '初遇 · 换个场景选成语');
    var fallback = esc(round.narration);
    var blanked = fallback.replace(esc(idiom.word), '<span class="blank" role="img" aria-label="要选的成语"><i></i><i></i><i></i><i></i></span>');
    var order = optionOrder(idiom, stage);
    var letters = ['A', 'B', 'C'];
    var options = order.map(function (oid, idx) {
      var o = Core.getIdiom(oid);
      var disabled = session.wrongIds.indexOf(oid) !== -1;
      return '<button type="button" class="option-btn' + (disabled ? ' disabled' : '') + '" data-action="choose-option" data-id="' + oid + '"' + (disabled ? ' disabled aria-disabled="true"' : '') + ' aria-label="选项 ' + letters[idx] + '：' + esc(o.word) + '，' + esc(o.pinyin) + '">' +
        '<span class="option-letter">' + letters[idx] + '</span>' +
        '<span class="option-copy"><span class="option-word">' + esc(o.word) + '</span><span class="option-pinyin">' + esc(o.pinyin) + '</span></span>' +
        '<span class="option-arrow">' + icon('chevronRight') + '</span></button>';
    }).join('');

    return '<div class="scene-hero">' + art(round.illustration, round.sceneTitle) + '<span class="scene-chip">' + esc(round.chip) + '</span></div>' +
      '<div class="scene-heading"><p class="scene-kicker' + (isReviewMode || stage === 'review' ? ' review' : '') + '">' + kicker + '</p><h2 class="scene-title">' + esc(round.sceneTitle) + '</h2></div>' +
      '<div class="narration-card"><p class="narration-label">' + icon('theater') + '读一读，想一想</p><p class="narration-text">' + blanked + '</p></div>' +
      '<div class="question-block"><p class="question-kicker"><span class="q-dot"></span>这里该请哪个成语上场？</p><div class="option-list">' + options + '</div></div>' +
      '<p class="play-footnote">' + (session.wrongIds.length ? '再看一眼画面，答案藏在人物的表情和动作里。' : '选错也没关系，回头看看画面，再选一次。') + '</p>';
  }

  function prepareClosure() {
    var idiom = Core.getIdiom(session.idiomId);
    if (session.mode === 'new') {
      session.closure = { level: 1, advanced: true, nextDue: Core.addDaysKey(today(), 1), nextInDays: 1 };
    } else {
      var preview = Core.reviewIdiom(state, session.idiomId, today(), { firstTry: session.firstTry, now: 0 });
      session.closure = { level: preview.level, advanced: preview.advanced, nextDue: preview.nextDue, nextInDays: preview.nextInDays };
    }
    session.saying = false;
    session.sayLeft = 20;
    session.sayDone = false;
  }

  function renderClosure(idiom) {
    var isReview = session.mode === 'review';
    var result = session.closure || { level: 1, advanced: true, nextInDays: 1 };
    var nextLabel = result.nextInDays <= 1 ? '明天再来认一次' : result.nextInDays + ' 天后再认一次';
    var title;
    var sub;
    var chip;
    if (!isReview) {
      title = '新锦囊收下啦！';
      sub = session.firstTry ? '一次就看准了画面里的线索，真会想！' : '想清楚再选，也是真本领。明天再见一次，就记得更牢啦。';
      chip = '新学会 1 个成语 · 印章 1 颗星 · ' + nextLabel;
    } else if (result.advanced) {
      title = result.level >= 5 ? '印章升到满星啦！' : '印章升级啦！';
      sub = result.level >= 5 ? '五颗星收齐，你已经把这枚小锦囊稳稳装进脑袋里啦。' : '这一次，你自己认出了它。隔几天再见，它会一直住在你的小脑袋里。';
      chip = '印章升级为 ' + result.level + ' 颗星 · ' + nextLabel;
    } else if (result.nextInDays > 1) {
      title = '满星印章，稳稳的！';
      sub = '五颗星的小锦囊，你已经很熟了。隔一阵子再来看它一眼，就好。';
      chip = '满星印章 · ' + nextLabel;
    } else {
      title = '今天又认对啦！';
      sub = '刚才多想了一步，记忆反而更牢。明天我们再轻轻认一次。';
      chip = '今天继续巩固 · ' + nextLabel;
    }

    return '<div class="closure-hero"><div class="stamp-wrap">' +
      '<span class="stamp-star s1">' + icon('star') + '</span><span class="stamp-star s2">' + icon('star') + '</span><span class="stamp-star s3">' + icon('star') + '</span>' +
      '<div class="stamp-ring' + (isReview ? ' review' : '') + '"><span class="stamp-kicker">' + (isReview ? '复习印章' : '今日新锦囊') + '</span><span class="stamp-word">' + esc(idiom.word) + '</span><span class="stamp-level">' + (isReview ? '印章 ' + result.level + ' 颗星' : '第一颗星') + '</span></div></div>' +
      '<h2 class="closure-title">' + title + '</h2><p class="closure-sub">' + sub + '</p><div class="result-chip">' + icon('sparkles') + '<span>' + chip + '</span></div></div>' +
      '<div class="closure-card"><p class="closure-card-label">把这个小锦囊装进口袋</p><div class="closure-word-row"><span class="closure-word">' + esc(idiom.word) + '</span><span class="pinyin">' + esc(idiom.pinyin) + '</span></div>' +
      '<p class="closure-meaning">' + esc(idiom.meaning) + '</p><p class="closure-cue">小线索：' + esc(idiom.cue) + '</p>' +
      '<div class="tts-row" style="margin-top:10px"><button type="button" class="tts-btn" data-action="speak-closure">' + icon('volume') + '听一听</button><span class="tts-hint">跟着读一遍，再收进记忆里</span></div></div>' +
      '<div class="say-card"><p class="say-label">' + icon('say') + '关掉屏幕，轮到你啦</p><p class="say-prompt">' + esc(idiom.prompt) + '</p>' +
      '<div class="say-actions"><button type="button" class="btn btn-soft btn-small" data-action="say-start">' + icon('clock') + (session.sayDone ? '再演一次' : '给我 20 秒') + '</button><span class="say-tip">' + (session.sayDone ? '说出口的成语，才是自己的。说得真棒！' : '说给身边的爸爸妈妈听') + '</span></div>' +
      (session.saying ? '<div class="say-timer"><span class="say-count" id="sayCount">' + session.sayLeft + '</span><span class="say-timer-copy" id="sayCopy">慢慢说，不着急。说完点“说完啦”。</span><button type="button" class="btn btn-secondary btn-small" data-action="say-stop">说完啦</button></div>' : '') +
      '</div>';
  }

  function renderPlay() {
    if (!session) return renderHome();
    var idiom = Core.getIdiom(session.idiomId);
    var body;
    var footer = '';
    if (session.stage === 'teach') {
      body = renderTeach(idiom);
      footer = '<div class="play-actions"><button type="button" class="btn btn-primary btn-block" data-action="teach-next">我明白了，去选成语' + icon('arrowRight') + '</button><p class="play-footnote">先看懂故事，不急着背解释。</p></div>';
    } else if (session.stage === 'quiz' || session.stage === 'review') {
      body = renderQuestion(idiom, session.stage);
    } else {
      body = renderClosure(idiom);
      footer = '<div class="play-actions closure-footer"><button type="button" class="btn btn-primary btn-block" data-action="commit-closure">' + icon('check') + '收下印章，回小剧场</button><p class="play-footnote">学习记录只保存在这台设备上。点“收下印章”，刚才学会的就收进锦囊册啦。</p></div>';
    }
    return '<section class="screen play' + (session.stage === 'closure' ? ' has-sticky-footer' : '') + '" aria-label="演出进行中">' + renderPlayTop(idiom) + '<div class="play-body">' + body + '</div></section>' + footer;
  }

  /* ───────────────────────── 弹层 ───────────────────────── */

  function renderOverlay() {
    if (!ui || !ui.modal) return '';
    var m = ui.modal;
    if (m.type === 'feedback') return renderFeedback(m);
    if (m.type === 'exit') return renderExitDialog();
    if (m.type === 'gate') return renderGate(m);
    if (m.type === 'parent') return renderParentCenter();
    if (m.type === 'detail') return renderDetail(m.idiomId);
    return '';
  }

  function renderFeedback(m) {
    var idiom = Core.getIdiom(session.idiomId);
    var round = idiom[session.stage];
    var fb = round.feedback[m.optionId];
    var correct = !!m.correct;
    var last = session.stage === 'review';
    var nextLabel = last ? '看看今天的收获' : (session.mode === 'review' ? '接着再认一次' : '看看今天的收获');
    var action = correct ? 'feedback-next' : 'feedback-retry';
    return '<div class="overlay" data-action="backdrop"><div class="sheet feedback-sheet ' + (correct ? 'fb-correct' : 'fb-wrong') + '" role="dialog" aria-modal="true" aria-labelledby="fbTitle">' +
      '<div class="sheet-handle"></div>' +
      '<div class="feedback-top"><div class="feedback-icon' + (correct ? '' : ' wrong') + '">' + icon(correct ? 'check' : 'bulb') + '</div>' +
      '<div class="feedback-copy"><h2 class="feedback-title" id="fbTitle">' + esc(fb.title) + '</h2><p class="feedback-kicker">' + (correct ? '小锦囊找对啦' : '没关系，小锦囊还藏在画面里') + '</p></div></div>' +
      '<p class="feedback-body">' + esc(fb.body) + '</p>' +
      (correct ? '<div class="feedback-sentence"><small>放进句子里读一读</small>' + highlightNarration(round.narration, idiom.word) + '</div>' : '') +
      '<div class="feedback-actions"><button type="button" class="btn ' + (correct ? 'btn-teal' : 'btn-primary') + ' btn-block" data-action="' + action + '">' + (correct ? nextLabel : '再选一次') + (correct ? icon('arrowRight') : '') + '</button></div>' +
      '</div></div>';
  }

  function renderExitDialog() {
    return '<div class="overlay center" data-action="backdrop"><div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="exitTitle" aria-describedby="exitBody">' +
      '<div class="dialog-icon warn">' + icon('theater') + '</div><h2 class="dialog-title" id="exitTitle">这一场先演到这儿？</h2>' +
      '<p class="dialog-body" id="exitBody">还没收下今天的印章，中途离开不会记入学习记录哦。下次可以从头再来。</p>' +
      '<div class="dialog-actions"><button type="button" class="btn btn-secondary" data-action="exit-confirm">先离开</button><button type="button" class="btn btn-primary" data-action="exit-cancel">继续演</button></div></div></div>';
  }

  function renderGate(m) {
    return '<div class="overlay" data-action="backdrop"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="gateTitle">' +
      '<div class="sheet-handle"></div><div class="sheet-head"><div><p class="sheet-kicker">家长 / 老师小站</p><h2 class="sheet-title" id="gateTitle">这里是给大人的入口</h2><p class="sheet-sub">先答一道小题，免得孩子误点进来。</p></div><button type="button" class="sheet-close" data-action="close-modal" aria-label="关闭家长入口">' + icon('close') + '</button></div>' +
      '<p class="gate-question" aria-label="' + m.a + ' 乘 ' + m.b + ' 等于多少">' + m.a + ' × ' + m.b + ' = ？</p><p class="gate-hint">请家长或老师输入答案</p>' +
      '<form class="gate-form" id="gateForm" novalidate><input class="gate-input" id="gateInput" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="输入答案" aria-label="计算结果"><button type="submit" class="btn btn-teal">进入</button></form>' +
      '<p class="gate-error" id="gateError" role="alert"></p>' +
      '<p class="gate-foot">这只是一道防误触小题，不是账号或身份验证。学习记录只保存在本机，不收集孩子的姓名、生日、照片或位置。</p></div></div>';
  }

  function renderParentCenter() {
    var t = today();
    var info = Core.getHomeInfo(state, t);
    var stats = Core.getStats(state, t);
    var due = Core.getDueReviews(state, t);
    var rows = C.IDIOMS.map(function (idiom) {
      var p = Core.getProgress(state, idiom.id);
      var stateText = p ? (p.nextDue <= t ? '今天复习' : (p.level >= 5 ? '满星复习' : Core.diffDays(t, p.nextDue) + ' 天后复习')) : '还没学';
      return '<div class="parent-progress-row' + (p ? '' : ' unlearned') + '"><span class="pp-name">' + esc(idiom.word) + '</span>' + stars(p ? p.level : 0) + '<span class="pp-state">' + stateText + '</span></div>';
    }).join('');

    var statusText = '今天已演 ' + info.dailyUsed + ' / ' + info.dailyLimit + ' 场 · 到期复习 ' + due.length + ' 个 · 已学 ' + stats.learned + ' / ' + stats.total;
    var extraButton;
    if (info.canExtra) {
      extraButton = '<button type="button" class="btn btn-secondary btn-block" data-action="parent-extra">' + icon('plus') + '加演一场<span class="btn-tail">家长确认 · 不计入每日 2 场</span></button>';
    } else {
      extraButton = '<button type="button" class="btn btn-secondary btn-block" disabled>' + icon('check') + '今天没有可加演的内容啦</button>';
    }
    var resetButton = ui.resetArmed
      ? '<button type="button" class="btn btn-secondary btn-block btn-warn" data-action="parent-reset-confirm">' + icon('refresh') + '再点一次，确认重置学习记录</button>'
      : '<button type="button" class="btn btn-secondary btn-block" data-action="parent-reset-arm">' + icon('refresh') + '重置本次体验数据<span class="btn-tail">只清学习记录与加演</span></button>';

    return '<div class="overlay" data-action="backdrop"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="parentTitle">' +
      '<div class="sheet-handle"></div><div class="sheet-head"><div><p class="sheet-kicker">家长 / 老师小站</p><h2 class="sheet-title" id="parentTitle">今天的陪演小结</h2><p class="sheet-sub">给小满和小安的大人：少一点考问，多一点一起想。</p></div><button type="button" class="sheet-close" data-action="close-modal" aria-label="关闭家长小站">' + icon('close') + '</button></div>' +
      '<div class="parent-status">' + icon('clock') + '<span>' + statusText + '</span></div>' +
      '<div class="parent-grid">' +
      '<div class="parent-stat"><div class="parent-number">' + stats.learned + '/' + stats.total + '</div><div class="parent-label">已学成语</div></div>' +
      '<div class="parent-stat"><div class="parent-number">' + stats.mastered + '</div><div class="parent-label">很熟（4 星+）</div></div>' +
      '<div class="parent-stat"><div class="parent-number">' + due.length + '</div><div class="parent-label">到期复习</div></div>' +
      '<div class="parent-stat"><div class="parent-number">' + stats.stars + '</div><div class="parent-label">印章星总数</div></div></div>' +
      '<h3 class="parent-section-title">怎么陪，才更有用？</h3><ol class="advice-list">' +
      '<li class="advice-item"><span class="advice-num">1</span><span><strong>每天 2 场就够。</strong>每场约 6–8 分钟；孩子说“还想演”时，也先收工，把期待留给明天。</span></li>' +
      '<li class="advice-item"><span class="advice-num">2</span><span><strong>选错时别急着报答案。</strong>问一句“你从画面哪里看出来的？”，再让他点“再选一次”；第一次没选对，复习间隔会自动缩短。</span></li>' +
      '<li class="advice-item"><span class="advice-num">3</span><span><strong>关屏后请他说一句、做一个动作。</strong>每场最后的“说一说”比多刷两题更有用；不比较、不贴标签、不用奖品换分数。</span></li>' +
      '</ol>' +
      '<h3 class="parent-section-title">九枚锦囊的印章</h3><div class="parent-progress-list">' + rows + '</div>' +
      '<div class="parent-actions">' + extraButton + resetButton + '</div>' +
      '<p class="parent-note"><strong>这是亲子共玩的补充，不替代系统的识字与阅读教学。</strong>如果孩子持续吃力或排斥，请尊重他的节奏，必要时咨询老师或专业人员。</p>' +
      '<p class="parent-note"><strong>隐私与边界：</strong>本原型不登录、不上传、没有广告、内购、聊天或陌生人社交。学习记录只在本机浏览器，随时可用上面的按钮清空。正式上线前，还需按微信小游戏规范完成适龄提示、隐私保护指引与未成年人保护配置。</p>' +
      '</div></div>';
  }

  function renderDetail(idiomId) {
    var idiom = Core.getIdiom(idiomId);
    var p = Core.getProgress(state, idiomId);
    if (!idiom || !p) return '';
    return '<div class="overlay" data-action="backdrop"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="detailTitle">' +
      '<div class="sheet-handle"></div><div class="sheet-head"><div><p class="sheet-kicker">我的锦囊 · 随时回看</p><h2 class="sheet-title">收好的小锦囊</h2></div><button type="button" class="sheet-close" data-action="close-modal" aria-label="关闭锦囊详情">' + icon('close') + '</button></div>' +
      '<div class="detail-cover">' + art(idiom.teach.illustration, idiom.teach.sceneTitle) + '<span class="scene-chip">' + esc(idiom.teach.chip) + '</span></div>' +
      '<div class="detail-word-row"><span class="idiom-title" id="detailTitle">' + esc(idiom.word) + '</span><span class="pinyin">' + esc(idiom.pinyin) + '</span></div>' +
      '<p class="detail-meaning">' + esc(idiom.meaning) + '</p>' +
      '<p class="detail-cue"><strong>小线索：</strong>' + esc(idiom.cue) + '</p>' +
      '<div class="detail-state">' + stars(p.level) + '<span>印章 ' + p.level + ' / 5 颗星' + (p.level >= 4 ? ' · 已经很熟啦' : '') + '</span><span>·</span><span>' + nextReviewLabel(p) + '</span></div>' +
      '<div class="detail-actions"><button type="button" class="btn btn-soft" data-action="speak-detail">' + icon('volume') + '听一听</button><button type="button" class="btn btn-secondary" data-action="close-modal">收好锦囊</button></div>' +
      '</div></div>';
  }

  /* ───────────────────────── 计时与朗读 ───────────────────────── */

  function stopSayTimer() {
    if (sayTimer) { window.clearInterval(sayTimer); sayTimer = null; }
  }

  function startSayTimer() {
    stopSayTimer();
    if (!session) return;
    session.saying = true;
    session.sayDone = false;
    session.sayLeft = 20;
    render(true);
    sayTimer = window.setInterval(function () {
      if (!session || !session.saying) { stopSayTimer(); return; }
      session.sayLeft -= 1;
      if (session.sayLeft <= 0) {
        session.sayLeft = 0;
        session.saying = false;
        stopSayTimer();
      }
      var countEl = document.getElementById('sayCount');
      var copyEl = document.getElementById('sayCopy');
      if (countEl) countEl.textContent = String(session.sayLeft);
      if (copyEl) copyEl.textContent = session.sayLeft > 0 ? '慢慢说，不着急。说完点“说完啦”。' : '时间到啦！说得怎么样？点“说完啦”收下印章。';
      var btn = document.querySelector('[data-action="say-stop"]');
      if (btn && session.sayLeft === 0) btn.textContent = '说得差不多啦';
    }, 1000);
  }

  function speakOrExplain(text) {
    if (!soundOn()) { showToast('小喇叭关着，点右上角打开声音就能听。'); return; }
    var result = Audio.speak(text);
    if (!result.ok) {
      if (result.reason === 'unsupported') showToast('这台设备没有朗读声音，请爸爸妈妈读给你听。');
      else if (result.reason === 'error') showToast('朗读刚才没准备好，再点一次试试。');
    }
  }

  /* ───────────────────────── 动作分发 ───────────────────────── */

  function closeModal() {
    ui = {};
    render(true);
  }

  function submitGate() {
    var input = document.getElementById('gateInput');
    var errorEl = document.getElementById('gateError');
    if (!input || !ui.modal || ui.modal.type !== 'gate') return;
    var value = input.value.trim();
    if (/^\d+$/.test(value) && Number(value) === ui.modal.answer) {
      ui = { modal: { type: 'parent' }, resetArmed: false };
      render(true);
    } else {
      if (errorEl) errorEl.textContent = value ? '还差一点点，再算一次吧。' : '请先输入答案哦。';
      input.classList.remove('shake');
      void input.offsetWidth;
      input.classList.add('shake');
      input.value = '';
      input.focus();
    }
  }

  function commitClosure() {
    if (!session || session.stage !== 'closure') return;
    stopSayTimer();
    var t = today();
    var id = session.idiomId;
    try {
      if (session.mode === 'new') {
        if (!Core.getProgress(state, id)) {
          state = Core.learnIdiom(state, id, t, { firstTry: session.firstTry, now: Date.now() });
        }
      } else {
        if (Core.getProgress(state, id)) {
          state = Core.reviewIdiom(state, id, t, { firstTry: session.firstTry, now: Date.now() }).state;
        }
      }
    } catch (err) {
      showToast('这一场刚才没记上，再点一次试试。');
      return;
    }
    saveState();
    Audio.success();
    Audio.stopSpeak();
    var word = Core.getIdiom(id).word;
    session = null;
    ui = {};
    screen = 'home';
    render();
    showToast('「' + word + '」印章已收进锦囊册！');
  }

  function handleAction(action, target) {
    switch (action) {
      case 'sound-toggle': {
        state = Core.toggleSound(state);
        saveState();
        Audio.setEnabled(soundOn());
        render(true);
        showToast(soundOn() ? '声音打开啦，听听故事吧。' : '声音关啦，看画面也能学。');
        break;
      }
      case 'welcome-start': {
        state = Core.markWelcomed(state);
        saveState();
        screen = prefs.guide ? 'home' : 'guide';
        render();
        break;
      }
      case 'guide-pick': {
        var key = target.getAttribute('data-guide');
        if (key !== 'xiaoman' && key !== 'xiaoan') return;
        prefs.guide = key;
        savePrefs();
        screen = 'home';
        ui = {};
        render();
        showToast('今天和' + GUIDE[key].name + '一起开演！');
        break;
      }
      case 'guide-cancel': {
        if (!prefs.guide) return;
        screen = 'home';
        render();
        break;
      }
      case 'open-guide': {
        screen = 'guide';
        render();
        break;
      }
      case 'nav-home': {
        screen = 'home';
        ui = {};
        render();
        break;
      }
      case 'nav-collection': {
        screen = 'collection';
        ui = {};
        render();
        break;
      }
      case 'nav-parent': {
        var a = 6 + Math.floor(Math.random() * 4);
        var b = 6 + Math.floor(Math.random() * 4);
        ui = { modal: { type: 'gate', a: a, b: b, answer: a * b } };
        render(true);
        break;
      }
      case 'close-modal': {
        if (!ui.modal) return;
        var mtype = ui.modal.type;
        if (mtype === 'feedback' || mtype === 'exit') return;
        closeModal();
        break;
      }
      case 'backdrop': return;
      case 'start-play': {
        startPlay();
        break;
      }
      case 'locked-detail': {
        showToast('这枚锦囊还没登台，先按今天的放映单来演吧。');
        break;
      }
      case 'open-detail': {
        var did = target.getAttribute('data-id');
        if (!Core.getProgress(state, did)) { showToast('这枚锦囊还没学会，先演一场再来看吧。'); return; }
        ui = { modal: { type: 'detail', idiomId: did } };
        render(true);
        break;
      }
      case 'speak-teach': {
        if (!session) return;
        speakOrExplain(Core.getIdiom(session.idiomId).teach.narration);
        break;
      }
      case 'speak-closure': {
        if (!session) return;
        var ci = Core.getIdiom(session.idiomId);
        speakOrExplain(ci.word + '。' + ci.meaning + '。' + ci.cue + '。' + ci.teach.narration);
        break;
      }
      case 'speak-detail': {
        if (!ui.modal || ui.modal.type !== 'detail') return;
        var di = Core.getIdiom(ui.modal.idiomId);
        speakOrExplain(di.word + '。' + di.meaning + '。' + di.cue + '。' + di.teach.narration);
        break;
      }
      case 'teach-next': {
        if (!session || session.stage !== 'teach') return;
        session.stage = 'quiz';
        session.wrongIds = [];
        ui = {};
        render();
        break;
      }
      case 'choose-option': {
        if (!session || ui.modal || (session.stage !== 'quiz' && session.stage !== 'review')) return;
        var oid = target.getAttribute('data-id');
        if (!oid || session.wrongIds.indexOf(oid) !== -1) return;
        var correct = oid === session.idiomId;
        if (correct) {
          Audio.correct();
        } else {
          session.firstTry = false;
          session.wrongIds.push(oid);
          Audio.retry();
        }
        ui.modal = { type: 'feedback', correct: correct, optionId: oid };
        render(true);
        break;
      }
      case 'feedback-retry': {
        if (!ui.modal || ui.modal.type !== 'feedback') return;
        ui = {};
        render(true);
        break;
      }
      case 'feedback-next': {
        if (!session || !ui.modal || ui.modal.type !== 'feedback') return;
        ui = {};
        if (session.stage === 'quiz' && session.mode === 'review') {
          session.stage = 'review';
          session.wrongIds = [];
          render();
        } else {
          session.stage = 'closure';
          prepareClosure();
          Audio.success();
          render();
        }
        break;
      }
      case 'exit-play': {
        if (!session) return;
        ui.modal = { type: 'exit' };
        render(true);
        break;
      }
      case 'exit-cancel': {
        ui = {};
        render(true);
        break;
      }
      case 'exit-confirm': {
        stopSayTimer();
        Audio.stopSpeak();
        session = null;
        ui = {};
        screen = 'home';
        render();
        showToast('先离开啦，下次再来开演。');
        break;
      }
      case 'say-start': {
        if (!session || session.stage !== 'closure') return;
        startSayTimer();
        break;
      }
      case 'say-stop': {
        if (!session) return;
        var finished = !session.saying;
        stopSayTimer();
        session.saying = false;
        session.sayDone = true;
        session.sayLeft = 20;
        render(true);
        if (finished) showToast('说出口的成语，才是自己的。说得真棒！');
        else showToast('开口说，就是最棒的一步！');
        break;
      }
      case 'commit-closure': {
        commitClosure();
        break;
      }
      case 'parent-extra': {
        if (!ui.modal || ui.modal.type !== 'parent') return;
        var res = Core.addExtraSlot(state, today());
        if (!res.added) { showToast('今天没有可以加演的内容啦，留一点给明天。'); return; }
        state = res.state;
        saveState();
        render(true);
        var info = Core.getHomeInfo(state, today());
        showToast('加演 1 场！今天一共可以演 ' + info.dailyLimit + ' 场。');
        break;
      }
      case 'parent-reset-arm': {
        if (!ui.modal || ui.modal.type !== 'parent') return;
        ui.resetArmed = true;
        render(true);
        window.clearTimeout(armTimer);
        armTimer = window.setTimeout(function () {
          if (ui && ui.modal && ui.modal.type === 'parent' && ui.resetArmed) {
            ui.resetArmed = false;
            render(true);
          }
        }, 4500);
        break;
      }
      case 'parent-reset-confirm': {
        if (!ui.modal || ui.modal.type !== 'parent' || !ui.resetArmed) return;
        stopSayTimer();
        window.clearTimeout(armTimer);
        Audio.stopSpeak();
        state = Core.resetProgress(state);
        saveState();
        ui = {};
        screen = 'home';
        session = null;
        render();
        showToast('学习记录已重置，小剧场重新开演。');
        break;
      }
      default: break;
    }
  }

  /* ───────────────────────── 事件与启动 ───────────────────────── */

  appEl.addEventListener('click', function (event) {
    var target = event.target.closest('[data-action]');
    if (!target) return;
    var action = target.getAttribute('data-action');
    if (action === 'backdrop') {
      if (event.target !== target) return;
      if (ui.modal && (ui.modal.type === 'gate' || ui.modal.type === 'parent' || ui.modal.type === 'detail')) closeModal();
      return;
    }
    if (target.disabled) return;
    if (action !== 'speak-teach' && action !== 'speak-closure' && action !== 'speak-detail') Audio.click();
    handleAction(action, target);
  });

  appEl.addEventListener('submit', function (event) {
    if (event.target && event.target.id === 'gateForm') {
      event.preventDefault();
      submitGate();
    }
  });

  window.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (ui && ui.modal) {
      if (ui.modal.type === 'exit') { ui = {}; render(true); }
      else if (ui.modal.type === 'gate' || ui.modal.type === 'parent' || ui.modal.type === 'detail') closeModal();
      return;
    }
    if (screen === 'play' && session) { ui.modal = { type: 'exit' }; render(true); }
  });

  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () { mountIllustrations(appEl); }, 140);
  });

  state = loadState();
  prefs = loadPrefs();
  Audio.setEnabled(soundOn());
  if (!state.welcomed) screen = 'welcome';
  else if (!prefs.guide) screen = 'guide';
  else screen = 'home';

  window.CYK.App = {
    getState: function () { return state; },
    getSession: function () { return session; },
    getScreen: function () { return screen; }
  };

  render();
}());
