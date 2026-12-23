/*
 * 成语开演啦 · 微信小游戏原生 Canvas 2D 主程序
 *
 * 设计原则：
 *  - 逻辑与 H5 同源：直接 require ./vendor/core.js 与 content.js，不复制规则。
 *  - 不依赖 DOM/CSS/网络资源；只用 wx.createCanvas 提供的 2D context 与本地存储。
 *  - 390×844 是设计基准，宽屏取 480 逻辑宽度居中，小屏可通过上下滑动看到全部内容。
 *  - 所有可点击控件在绘制时登记为 target，方便输入命中与自动化验收。
 */
(function () {
  'use strict';

  var Core = require('./vendor/core.js');
  var Content = require('./vendor/content.js');
  var I = require('./vendor/illustrations.js');
  var D = require('./draw.js');
  var COL = D.COL;

  var STATE_KEY = Core.STORAGE_KEY || 'cyk_state_v1';
  var PREFS_KEY = 'cyk_prefs_v1';
  var GUIDE = {
    xiaoman: {
      id: 'xiaoman', name: '小满', age: '5–6 岁', tag: '先看图、听故事',
      note: '喜欢问“为什么”。慢慢看、大胆猜，选错了也没关系。',
      scene: 'yi_teach', tone: '#FBE3D6'
    },
    xiaoan: {
      id: 'xiaoan', name: '小安', age: '7–8 岁', tag: '自己读题',
      note: '爱动手试一试。自己读题、说想法，再收下自己的小锦囊。',
      scene: 'xiong_teach', tone: '#E7F1EE'
    }
  };
  var ACT_NOTES = {
    weather: '认识心里的小天气',
    focus: '把心收回来，一次做一件事',
    action: '把想做的事，好好做起来'
  };
  var NAV_H = 66;
  var TARGET_LIMIT = 1200;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function plain(v) { return JSON.parse(JSON.stringify(v)); }

  function createGame(env) {
    env = env || {};
    var wx = env.wx || {};
    var canvas = env.canvas;
    var audio = env.audio || require('./audio.js')(wx);
    if (!canvas || typeof canvas.getContext !== 'function') throw new Error('createGame 需要传入 wx.createCanvas() 返回的画布');
    var ctx = canvas.getContext('2d');

    var win = readWindowInfo();
    var W = win.windowWidth;
    var H = win.windowHeight;
    var DPR = win.pixelRatio || 1;
    var safeTop = 0;
    var safeBottom = 0;
    var SW = 390;
    var stageX = 0;

    var state = loadState();
    var prefs = loadPrefs();
    var screen = 'welcome';
    var overlay = null;
    var session = null;
    var scroll = { welcome: 0, guide: 0, home: 0, collection: 0, play: 0, parent: 0, detail: 0 };
    var scrollMax = {};
    var targets = [];
    var zones = [];
    var gesture = null;
    var toast = null;
    var toastSeq = 0;
    var gate = null;
    var resetArmedUntil = 0;
    var sayTimer = { until: 0, interval: null };
    var started = false;
    var lastTapTarget = null;

    /* ───────────── 窗口与存储 ───────────── */
    function readWindowInfo() {
      var info = null;
      try {
        if (typeof wx.getWindowInfo === 'function') info = wx.getWindowInfo();
        else if (typeof wx.getSystemInfoSync === 'function') info = wx.getSystemInfoSync();
      } catch (e) { info = null; }
      info = info || {};
      var width = Number(info.windowWidth || info.screenWidth || 390);
      var height = Number(info.windowHeight || info.screenHeight || 844);
      var ratio = Number(info.pixelRatio || 2);
      var sa = info.safeArea || { top: 0, bottom: height };
      return {
        windowWidth: width,
        windowHeight: height,
        pixelRatio: ratio,
        safeTop: Math.max(0, Number(sa.top || 0)),
        safeBottom: Math.max(0, height - Number(sa.bottom === undefined ? height : sa.bottom))
      };
    }

    function loadState() {
      try {
        var raw = wx.getStorageSync(STATE_KEY);
        if (!raw) return Core.createInitialState();
        if (typeof raw === 'string') raw = JSON.parse(raw);
        var normalized = Core.normalizeState ? Core.normalizeState(raw) : raw;
        return normalized || Core.createInitialState();
      } catch (e) {
        return Core.createInitialState();
      }
    }

    function saveState() {
      try { wx.setStorageSync(STATE_KEY, plain(state)); } catch (e) { /* 存储失败不打断演出 */ }
    }

    function loadPrefs() {
      try {
        var raw = wx.getStorageSync(PREFS_KEY);
        if (!raw) return { guide: null };
        if (typeof raw === 'string') raw = JSON.parse(raw);
        return { guide: raw && GUIDE[raw.guide] ? raw.guide : null };
      } catch (e) {
        return { guide: null };
      }
    }

    function savePrefs() {
      try { wx.setStorageSync(PREFS_KEY, plain(prefs)); } catch (e) { /* 同上 */ }
    }

    function today() { return Core.todayKey(Date.now()); }
    function guide() { return GUIDE[prefs.guide] || GUIDE.xiaoman; }
    function idiomOf(id) { return Core.getIdiom(id); }

    function resizeCanvas() {
      W = win.windowWidth; H = win.windowHeight; DPR = win.pixelRatio || 1;
      SW = Math.min(480, W);
      stageX = Math.round((W - SW) / 2);
      safeTop = win.safeTop; safeBottom = win.safeBottom;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      if (canvas.style) { canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; }
    }

    /* ───────────── 目标 / 滚动 / 命中 ───────────── */
    function reg(id, x, y, w, h, action, data, clip, sk) {
      if (targets.length < TARGET_LIMIT) {
        targets.push({ id: id, x: x, y: y, w: w, h: h, action: action || 'noop', data: data, clip: clip || null, sk: sk || null });
      }
    }

    function getScroll(sk) { return scroll[sk] || 0; }

    function setScroll(sk, v) {
      var max = scrollMax[sk] || 0;
      scroll[sk] = clamp(v, 0, max);
    }

    function zone(sk, x, y, w, h) {
      if (h > 0) zones.push({ sk: sk, x: x, y: y, w: w, h: h });
    }

    function targetCenter(t, clip) {
      var top = clip ? clip.top : 0;
      var bottom = clip ? clip.bottom : H;
      return { x: t.x + t.w / 2, y: clamp(t.y + t.h / 2, top + 1, bottom - 1) };
    }

    function visibleTarget(id) {
      for (var i = targets.length - 1; i >= 0; i--) {
        var t = targets[i];
        if (t.id !== id) continue;
        var top = t.clip ? t.clip.top : 0;
        var bottom = t.clip ? t.clip.bottom : H;
        if (t.x + t.w <= 0 || t.x >= SW) continue;
        var cy = t.y + t.h / 2;
        if (cy < top + 2 || cy > bottom - 2) continue;
        if (t.y + t.h <= 0 || t.y >= H) continue;
        return { x: stageX + t.x + t.w / 2, y: cy, w: t.w, h: t.h };
      }
      return null;
    }

    // 测试与辅助功能：如果目标在滚动区外，自动尝试滚动到可见位置，再返回画布上的 CSS 坐标。
    function ensureTarget(id) {
      render();
      var found = visibleTarget(id);
      if (found) return found;
      var owner = null;
      for (var i = targets.length - 1; i >= 0; i--) {
        if (targets[i].id === id) { owner = targets[i]; break; }
      }
      if (!owner) return null;
      var sk = owner.sk;
      if (!sk || !scrollMax[sk]) return null;
      var max = scrollMax[sk];
      for (var v = 0; v <= max; v += 24) {
        scroll[sk] = Math.min(v, max);
        render();
        found = visibleTarget(id);
        if (found) return found;
      }
      scroll[sk] = clamp(scroll[sk], 0, max);
      render();
      return visibleTarget(id);
    }

    function handleTap(x, y) {
      // 目标在绘制时已按“从底到顶”的顺序登记；倒序命中即视觉上的最上层。
      for (var i = targets.length - 1; i >= 0; i--) {
        var t = targets[i];
        if (x < t.x || x > t.x + t.w || y < t.y || y > t.y + t.h) continue;
        if (t.clip && (y < t.clip.top || y > t.clip.bottom)) continue;
        lastTapTarget = { id: t.id, action: t.action };
        performAction(t.action, t.data);
        return true;
      }
      return false;
    }

    /* ───────────── 输入 ───────────── */
    function pointOf(e) {
      if (!e) return null;
      var t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
      var cx = t.clientX === undefined ? t.x : t.clientX;
      var cy = t.clientY === undefined ? t.y : t.clientY;
      if (cx === undefined || cy === undefined) return null;
      return { x: cx - stageX, y: cy };
    }

    function onTouchStart(e) {
      var p = pointOf(e);
      if (!p) return;
      var z = null;
      for (var i = zones.length - 1; i >= 0; i--) {
        var q = zones[i];
        if (p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h) { z = q; break; }
      }
      gesture = { zone: z, startX: p.x, startY: p.y, startScroll: z ? getScroll(z.sk) : 0, moved: false, time: Date.now() };
    }

    function onTouchMove(e) {
      if (!gesture) return;
      var p = pointOf(e);
      if (!p) return;
      var dy = p.y - gesture.startY;
      if (!gesture.moved && Math.abs(dy) > 6) gesture.moved = true;
      if (gesture.moved && gesture.zone) {
        setScroll(gesture.zone.sk, gesture.startScroll - dy);
        render();
      }
    }

    function onTouchEnd(e) {
      if (!gesture) return;
      var g = gesture;
      var p = pointOf(e);
      gesture = null;
      if (g.moved) return;
      if (Date.now() - g.time > 700) return;
      if (!p) return;
      handleTap(p.x, p.y);
    }

    function onTouchCancel() { gesture = null; }

    function bindEvents() {
      if (typeof wx.onTouchStart === 'function') wx.onTouchStart(onTouchStart);
      if (typeof wx.onTouchMove === 'function') wx.onTouchMove(onTouchMove);
      if (typeof wx.onTouchEnd === 'function') wx.onTouchEnd(onTouchEnd);
      if (typeof wx.onTouchCancel === 'function') wx.onTouchCancel(onTouchCancel);
      if (typeof wx.onWindowResize === 'function') {
        wx.onWindowResize(function (res) {
          win = readWindowInfo(res);
          resizeCanvas();
          render();
        });
      }
    }

    /* ───────────── 提示、声音、计时 ───────────── */
    function fx(name) {
      if (!state || !state.settings || state.settings.sound === false) return;
      try { if (audio && typeof audio[name] === 'function') audio[name](); } catch (e) { /* 静默失败 */ }
    }

    function showToast(text) {
      toast = { text: text, until: Date.now() + 2200 };
      var seq = ++toastSeq;
      setTimeout(function () {
        if (seq === toastSeq && toast && Date.now() >= toast.until) {
          toast = null;
          render();
        }
      }, 2300);
    }

    function clearSayTimer() {
      if (sayTimer.interval) { clearInterval(sayTimer.interval); sayTimer.interval = null; }
      sayTimer.until = 0;
    }

    function startSayTimer() {
      if (sayTimer.until && Date.now() < sayTimer.until) return;
      clearSayTimer();
      sayTimer.until = Date.now() + 20000;
      sayTimer.interval = setInterval(function () {
        if (Date.now() >= sayTimer.until) {
          clearSayTimer();
          fx('correct');
          showToast('20 秒到！请大人猜猜你有多开心。');
        }
        render();
      }, 500);
      render();
    }

    /* ───────────── 流程 ───────────── */
    function resetPlayScroll() { scroll.play = 0; }

    function createSession(rec) {
      clearSayTimer();
      session = {
        idiomId: rec.idiomId,
        type: rec.type === 'review' ? 'review' : 'new',
        stage: rec.type === 'review' ? 'quiz' : 'teach',
        firstTry: true,
        feedback: null,
        preview: null
      };
      resetPlayScroll();
    }

    function goScreen(name, keepOverlay) {
      if (!keepOverlay) overlay = null;
      screen = name;
      if (screen === 'home' || screen === 'collection') scroll[screen] = 0;
      if (screen === 'guide') scroll.guide = 0;
      if (screen !== 'play') clearSayTimer();
    }

    function openGate() {
      clearSayTimer();
      var a = 6 + Math.floor(Math.random() * 4);
      var b = 6 + Math.floor(Math.random() * 4);
      var answer = a * b;
      var candidates = [answer + a, answer - a, answer + b, answer - b, answer + 1, answer - 1, answer + 10, answer - 10];
      var seen = {}; seen[answer] = true;
      var values = [answer];
      for (var i = 0; i < candidates.length && values.length < 6; i++) {
        var v = candidates[i];
        if (v > 0 && !seen[v]) { seen[v] = true; values.push(v); }
      }
      var seed = 7;
      for (var j = values.length - 1; j > 0; j--) {
        seed = (seed * 9301 + 49297) % 233280;
        var k = Math.floor((seed / 233280) * (j + 1));
        var tmp = values[j]; values[j] = values[k]; values[k] = tmp;
      }
      gate = { a: a, b: b, answer: answer, values: values };
      overlay = { type: 'gate' };
    }

    function resetProgressNow() {
      state = Core.resetProgress(state);
      saveState();
      resetArmedUntil = 0;
      clearSayTimer();
      session = null;
      overlay = null;
      screen = 'home';
      scroll.home = 0;
      fx('click');
      showToast('学习记录已清空。搭档和声音设置还留着。');
    }

    function performAction(action, data) {
      var info, rec, optId, x, item, now;
      try {
        switch (action) {
          case 'noop':
            return;
          case 'welcome-start':
            state = Core.markWelcomed(state);
            saveState();
            fx('click');
            screen = 'guide'; scroll.guide = 0; overlay = null;
            break;
          case 'select-guide':
            if (!GUIDE[data]) return;
            prefs.guide = data;
            savePrefs();
            fx('click');
            screen = 'home'; scroll.home = 0; overlay = null;
            showToast('今天和' + GUIDE[data].name + '一起开演！');
            break;
          case 'home-switch':
            fx('click');
            screen = 'guide'; scroll.guide = 0; overlay = null;
            break;
          case 'toggle-sound':
            state = Core.toggleSound(state);
            saveState();
            audio.setEnabled(!!(state.settings && state.settings.sound));
            if (state.settings.sound) fx('click');
            break;
          case 'start-session':
            info = Core.getHomeInfo(state, today());
            rec = info.recommendation;
            if (!rec) return;
            createSession(rec);
            fx('click');
            screen = 'play'; scroll.play = 0; overlay = null;
            break;
          case 'play-close':
            if (!session) { goScreen('home'); break; }
            fx('click');
            overlay = { type: 'exit' };
            break;
          case 'exit-confirm':
            fx('click');
            clearSayTimer();
            session = null; overlay = null; screen = 'home'; scroll.home = 0;
            break;
          case 'exit-cancel':
            fx('click');
            overlay = null;
            break;
          case 'teach-next':
            if (!session || session.stage !== 'teach') return;
            fx('click');
            session.stage = 'quiz';
            resetPlayScroll();
            break;
          case 'teach-listen':
            if (!session || session.stage !== 'teach') return;
            fx('click');
            audio.narration(session.idiomId, 'teach');
            break;
          case 'quiz-listen':
            if (!session || (session.stage !== 'quiz' && session.stage !== 'review')) return;
            fx('click');
            audio.narration(session.idiomId, session.stage);
            break;
          case 'answer':
            if (!session || session.feedback) return;
            optId = data;
            x = idiomOf(session.idiomId);
            if (!x) return;
            if (optId === session.idiomId) {
              fx('correct');
              session.feedback = { correct: true, optionId: optId };
            } else {
              session.firstTry = false;
              fx('retry');
              session.feedback = { correct: false, optionId: optId };
            }
            break;
          case 'feedback-retry':
            if (!session || !session.feedback) return;
            fx('click');
            session.feedback = null;
            break;
          case 'feedback-continue':
            if (!session || !session.feedback || !session.feedback.correct) return;
            fx('click');
            session.feedback = null;
            if (session.type === 'new') {
              if (session.stage === 'quiz') {
                session.stage = 'closure';
                resetPlayScroll();
              }
            } else {
              if (session.stage === 'quiz') {
                session.stage = 'review';
                resetPlayScroll();
              } else {
                session.stage = 'closure';
                session.preview = Core.reviewIdiom(state, session.idiomId, today(), { firstTry: session.firstTry, now: Date.now() });
                if (session.preview && session.preview.state) session.preview = { advanced: session.preview.advanced, level: session.preview.level, nextDue: session.preview.nextDue, nextInDays: session.preview.nextInDays };
                resetPlayScroll();
              }
            }
            break;
          case 'closure-commit':
            if (!session || session.stage !== 'closure') return;
            if (session.type === 'new') {
              state = Core.learnIdiom(state, session.idiomId, today(), { firstTry: session.firstTry, now: Date.now() });
            } else {
              var result = Core.reviewIdiom(state, session.idiomId, today(), { firstTry: session.firstTry, now: Date.now() });
              state = result.state;
            }
            saveState();
            clearSayTimer();
            fx('success');
            session = null;
            screen = 'home'; scroll.home = 0;
            showToast('印章收好了，明天再来认一认。');
            break;
          case 'start-timer':
            startSayTimer();
            break;
          case 'tab-home':
            fx('click');
            goScreen('home');
            break;
          case 'tab-album':
          case 'go-album':
            fx('click');
            goScreen('collection');
            break;
          case 'tab-parent':
            fx('click');
            openGate();
            break;
          case 'close-gate':
            fx('click');
            overlay = null;
            break;
          case 'gate-answer':
            if (!gate || overlay === null || overlay.type !== 'gate') return;
            if (Number(data) === gate.answer) {
              fx('correct');
              overlay = { type: 'parent', scroll: 0 };
              scroll.parent = 0;
              resetArmedUntil = 0;
            } else {
              fx('retry');
              showToast('再算一算，答案不对哦。');
            }
            break;
          case 'close-parent':
            fx('click');
            overlay = null;
            resetArmedUntil = 0;
            break;
          case 'parent-extra': {
            info = Core.addExtraSlot(state, today());
            if (info && info.added) {
              state = info.state;
              saveState();
              fx('correct');
              showToast('已为今天加演一场。');
            } else {
              fx('retry');
              showToast('今天不能再加演了。');
            }
            break;
          }
          case 'parent-reset-arm':
            now = Date.now();
            if (resetArmedUntil && now < resetArmedUntil) {
              resetProgressNow();
            } else {
              resetArmedUntil = now + 4500;
              fx('click');
              setTimeout(function () {
                if (resetArmedUntil && Date.now() >= resetArmedUntil) {
                  resetArmedUntil = 0;
                  render();
                }
              }, 4600);
            }
            break;
          case 'open-detail':
            if (!state.progress || !state.progress[data]) return;
            fx('click');
            overlay = { type: 'detail', id: data, scroll: 0 };
            scroll.detail = 0;
            break;
          case 'close-detail':
            fx('click');
            overlay = null;
            break;
          default:
            return;
        }
      } catch (err) {
        // 在真机上把可诊断信息写入 lastError，便于通过 vConsole / 测试读取。
        lastError = String(err && err.stack ? err.stack : err);
      }
      render();
    }

    var lastError = null;

    /* ───────────── 渲染入口 ───────────── */
    function drawBackdrop() {
      ctx.save();
      var g = ctx.createLinearGradient(0, 0, W * 0.25, H);
      g.addColorStop(0, '#FCF6EA');
      g.addColorStop(0.55, '#F8F0E2');
      g.addColorStop(1, '#F3E7D6');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // 顶层暖光
      var tg = ctx.createRadialGradient(W * 0.9, -40, 10, W * 0.9, -40, Math.max(W, 500) * 0.62);
      tg.addColorStop(0, 'rgba(249,203,112,0.42)');
      tg.addColorStop(0.55, 'rgba(249,211,140,0.13)');
      tg.addColorStop(1, 'rgba(249,211,140,0)');
      ctx.fillStyle = tg;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(235,147,112,0.08)';
      ctx.beginPath(); ctx.arc(W * 0.05, H * 0.92, 190, 0, Math.PI * 2); ctx.fill();
      if (W > SW) {
        // 桌面浏览器打开 H5 包时，用轻微的边缘投影把“手机舞台”托起来。
        ctx.fillStyle = 'rgba(120,83,42,0.10)';
        ctx.beginPath(); ctx.ellipse(stageX + SW / 2, H * 0.5, SW * 0.51, H * 0.44, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FBF5E9';
        ctx.fillRect(stageX, 0, SW, H);
      }
      ctx.restore();
    }

    function render() {
      try {
        targets = []; zones = [];
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        drawBackdrop();
        ctx.save();
        ctx.beginPath(); ctx.rect(stageX, 0, SW, H); ctx.clip();
        ctx.translate(stageX, 0);
        // 每一屏自己维护滚动区；overlay 会清掉底层滚动区，避免隔层滑动。
        if (screen === 'welcome') drawWelcome();
        else if (screen === 'guide') drawGuide();
        else if (screen === 'home') drawHome();
        else if (screen === 'collection') drawCollection();
        else if (screen === 'play') drawPlay();
        else drawWelcome();

        if (overlay && overlay.type === 'exit') drawExitOverlay();
        else if (overlay && overlay.type === 'gate') drawGateOverlay();
        else if (overlay && overlay.type === 'parent') drawParentOverlay();
        else if (overlay && overlay.type === 'detail') drawDetailOverlay();
        else if (session && session.feedback) drawFeedbackOverlay();

        if (toast) drawToast();
        ctx.restore();
      } catch (err) {
        lastError = String(err && err.stack ? err.stack : err);
        // 出问题时仍画出一行可读的诊断，避免真机只能看到白屏。
        try {
          ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
          ctx.fillStyle = '#FFF9EE'; ctx.fillRect(0, 0, W, H);
          D.text(ctx, '画面暂时卡住了，请重新进入小剧场。', 24, 80, { size: 17, weight: 700, color: COL.ink });
          D.paragraph(ctx, lastError, 24, 110, W - 48, { size: 11, color: COL.muted, lineHeight: 17 });
        } catch (ignored) { /* 忽略二次异常 */ }
      }
    }

    /* ───────────── 欢迎页 ───────────── */
    function scene(ctx, key, x, y, w, h, r) {
      ctx.save();
      D.rrPath(ctx, x, y, w, h, r === undefined ? 18 : r);
      ctx.clip();
      try { I.draw(ctx, key, x, y, w, h); } catch (e) { /* 单张插画失败不拖垮整屏 */ }
      ctx.restore();
    }

    function drawWelcome() {
      var sk = 'welcome';
      var s = getScroll(sk);
      var cw = SW - 40;
      var base = safeTop + 16;
      var brandSize = 44;
      var heroY = base + brandSize + 26;
      var heroX = 16;
      var heroW = SW - 32;
      var heroH = Math.round(heroW * 0.57);
      var heroBottom = heroY + heroH;
      var headlineTop = heroBottom + 30;
      var headlineH = 72;
      var paraTop = headlineTop + headlineH + 8;
      var paraText = '小满和小安的一天里，藏着好多小麻烦。看懂画面，选一个成语帮他们过关，再说给大人听——成语就这么“活”起来啦。';
      var paraLines = D.wrap(ctx, paraText, cw, 14.5, 400).length;
      var paraH = paraLines * 25;
      var stepsTop = paraTop + paraH + 16;
      var stepGap = 8;
      var stepW = (SW - 40 - stepGap * 2) / 3;
      var stepH = 114;
      var stepsBottom = stepsTop + stepH;
      var ctaX = 24, ctaW = SW - 48, ctaH = 58;
      var ctaY = Math.max(stepsBottom + 22, H - safeBottom - 128);
      var footTop = ctaY + ctaH + 12;
      var footH = 18;
      var contentH = Math.max(H, footTop + footH + 18 + safeBottom);
      var max = Math.max(0, contentH - H);
      scrollMax[sk] = max;
      s = clamp(s, 0, max);
      scroll[sk] = s;
      zone(sk, 0, 0, SW, H);
      var clip = { top: 0, bottom: H };
      var off = -s;

      D.brand(ctx, 20, base + off, brandSize);
      D.text(ctx, '给 5–8 岁 · 亲子小剧场', 74, base + 11 + off, { size: 12.5, weight: 700, color: COL.coral });
      D.text(ctx, '成语开演啦', 74, base + 33 + off, { size: 25, weight: 800, color: COL.ink });

      D.fillRound(ctx, heroX + 4, heroY + off + 6, heroW, heroH, 24, '#F4CE6B', null);
      scene(ctx, 'xing_teach', heroX, heroY + off, heroW, heroH, 22);
      D.fillRound(ctx, heroX, heroY + off, heroW, heroH, 22, null, 'rgba(255,252,244,0.9)', 2.5);
      D.pill(ctx, heroX + 10, heroY + off + 10, '9 个成语 · 9 个小麻烦', {
        size: 11.5, h: 27, padX: 12, bg: '#F7D46E', border: 'rgba(97,68,24,0.28)',
        color: COL.ink, shadow: true, shadowColor: 'rgba(91,66,28,0.2)'
      });
      D.pill(ctx, heroX + heroW - 10, heroY + off + heroH - 38, '不背成语，先帮忙', {
        size: 12, h: 28, padX: 12, bg: 'rgba(224,242,247,0.97)', border: COL.ink, lw: 1,
        color: COL.ink, align: 'right', shadow: true, shadowColor: 'rgba(36,41,54,0.14)'
      });

      D.text(ctx, '故事里的人遇到麻烦，', 20, headlineTop + off + 18, { size: 26, weight: 800, color: COL.ink });
      D.text(ctx, '请成语来帮个忙。', 20, headlineTop + off + 54, { size: 26, weight: 800, color: COL.coral });
      D.paragraph(ctx, paraText, 20, paraTop + off, cw, { size: 14.5, weight: 400, lineHeight: 25, color: COL.body });

      var steps = [
        { n: 1, color: COL.coral, title: '看故事', desc: '跟着画面\n读懂发生了什么' },
        { n: 2, color: COL.teal, title: '选成语', desc: '在相似的新情境\n里选对锦囊' },
        { n: 3, color: COL.gold, title: '说一说', desc: '关掉屏幕，演给\n家人看' }
      ];
      for (var i = 0; i < steps.length; i++) {
        var st = steps[i];
        var sx0 = 20 + i * (stepW + stepGap);
        var sy0 = stepsTop + off;
        D.fillRound(ctx, sx0, sy0 + 4, stepW, stepH, 18, 'rgba(116,82,42,0.10)', null);
        D.fillRound(ctx, sx0, sy0 + 2, stepW, stepH, 18, COL.border, null);
        D.fillRound(ctx, sx0, sy0, stepW, stepH, 18, COL.paper, COL.border, 1);
        D.fillRound(ctx, sx0 + stepW / 2 - 13, sy0 + 12, 26, 26, 13, st.color, null);
        D.text(ctx, String(st.n), sx0 + stepW / 2, sy0 + 25.6, { size: 14, weight: 800, color: '#FFFFFF', align: 'center' });
        D.text(ctx, st.title, sx0 + stepW / 2, sy0 + 52, { size: 15.5, weight: 800, color: COL.ink, align: 'center' });
        var dl = st.desc.split('\n');
        for (var k = 0; k < dl.length; k++) {
          D.text(ctx, dl[k], sx0 + stepW / 2, sy0 + 72 + k * 17.5, { size: 11.5, weight: 500, color: COL.muted, align: 'center', maxWidth: stepW - 10 });
        }
      }

      D.button(ctx, ctaX, ctaY + off, ctaW, ctaH, '开演，去小剧场', {
        variant: 'primary', size: 20, icon: 'play', iconSize: 20, radius: 20
      });
      reg('welcome-start', ctaX, ctaY + off, ctaW, ctaH, 'welcome-start', null, clip, sk);
      D.text(ctx, '每场约 6–8 分钟 · 每天 2 场就收工 · 不收集姓名与照片', SW / 2, footTop + off + 9, {
        size: 11.5, weight: 500, color: COL.muted, align: 'center', maxWidth: SW - 28
      });
    }

    /* ───────────── 搭档选择 ───────────── */
    function drawGuide() {
      var sk = 'guide';
      var s = getScroll(sk);
      var off = -s;
      var base = safeTop + 12;
      var headerBottom = base + 42;
      var headlineTop = headerBottom + 14;
      var introTop = headlineTop + 34 + 4;
      var introText = '选谁都可以，以后在小剧场随时能换。故事里小满和小安都会出现。';
      var introH = D.wrap(ctx, introText, SW - 40, 14.5, 400).length * 24;
      var cardsTop = introTop + introH + 14;
      var cardX = 18;
      var cardW = SW - 36;
      var imgW = cardW - 24;
      var imgH = Math.round(imgW * 0.53);
      var noteXOff = 64;
      var noteMaxW = cardW - noteXOff - 62;
      var ids = ['xiaoman', 'xiaoan'];
      var rows = [];
      var yCursor = cardsTop;
      for (var i = 0; i < ids.length; i++) {
        var g = GUIDE[ids[i]];
        var noteLines = D.wrap(ctx, g.note, noteMaxW, 14, 400);
        var rowTop = yCursor + 12 + imgH + 12;
        var noteH = noteLines.length * 22;
        var rowH = 26 + noteH;
        var cardH = 12 + imgH + 12 + rowH + 12;
        rows.push({ g: g, id: ids[i], y: yCursor, h: cardH, rowTop: rowTop, lines: noteLines, noteH: noteH, rowH: rowH });
        yCursor += cardH + 14;
      }
      var footerTop = yCursor - 14 + 18;
      var footerText = '不需要输入名字、生日或照片。\n今天的小搭档只记在这台设备上。';
      var footerH = D.wrap(ctx, footerText, SW - 40, 12, 500).length * 20;
      var contentH = footerTop + footerH + 18 + safeBottom;
      var max = Math.max(0, contentH - H);
      scrollMax[sk] = max;
      s = clamp(s, 0, max);
      scroll[sk] = s;
      off = -s;
      var clip = { top: 0, bottom: H };
      zone(sk, 0, 0, SW, H);

      D.brand(ctx, 20, base + off, 40);
      D.text(ctx, '开演前 · 选个小搭档', 68, base + off + 8, { size: 12, weight: 700, color: COL.coral });
      D.text(ctx, '成语开演啦', 68, base + off + 27, { size: 21, weight: 800, color: COL.ink });
      D.text(ctx, '今天，想和谁一起开演？', 20, headlineTop + off + 17, { size: 24, weight: 800, color: COL.ink });
      D.paragraph(ctx, introText, 20, introTop + off, SW - 40, { size: 14.5, weight: 400, lineHeight: 24, color: COL.body });

      for (var j = 0; j < rows.length; j++) {
        var r = rows[j];
        var gx = r.g;
        var cy0 = r.y + off;
        D.fillRound(ctx, cardX, cy0 + 4, cardW, r.h, 24, 'rgba(116,82,42,0.10)', null);
        D.fillRound(ctx, cardX, cy0 + 2, cardW, r.h, 24, COL.border, null);
        D.fillRound(ctx, cardX, cy0, cardW, r.h, 24, COL.paper, COL.border, 1);
        // 底部色温
        ctx.save();
        D.rrPath(ctx, cardX + 1, r.rowTop + off - 4, cardW - 2, r.rowH + 16, 22); ctx.clip();
        ctx.fillStyle = r.id === 'xiaoman' ? '#FEF3E6' : '#F0F8F5';
        ctx.fillRect(cardX, r.rowTop + off - 4, cardW, r.rowH + 20);
        ctx.restore();
        D.fillRound(ctx, cardX, cy0, cardW, r.h, 24, null, COL.border, 1);
        scene(ctx, gx.scene, cardX + 12, cy0 + 12, imgW, imgH, 18);

        var rt = r.rowTop + off;
        D.avatar(ctx, r.id, cardX + 32, rt + 21, 21);
        D.text(ctx, gx.name, cardX + noteXOff, rt + 12, { size: 22, weight: 800, color: COL.ink });
        var nW = D.measure(ctx, gx.name, 22, 800);
        D.text(ctx, gx.age + ' · ' + gx.tag, cardX + noteXOff + nW + 10, rt + 13, { size: 12.5, weight: 700, color: COL.muted });
        for (var n = 0; n < r.lines.length; n++) {
          D.text(ctx, r.lines[n], cardX + noteXOff, rt + 36 + n * 22, { size: 14, weight: 500, color: COL.body });
        }
        // 圆形箭头
        var ax = cardX + cardW - 36, ay = rt + 28;
        D.fillRound(ctx, ax - 18, ay - 14, 36, 36, 18, COL.ink, null);
        D.icon(ctx, 'arrowRight', ax, ay + 3.5, 19, '#FFFFFF');
        reg('guide-' + r.id, cardX, cy0, cardW, r.h, 'select-guide', r.id, clip, sk);
      }

      var ft = footerTop + off;
      var fLines = footerText.split('\n');
      for (var f = 0; f < fLines.length; f++) {
        D.text(ctx, fLines[f], SW / 2, ft + f * 20 + 10, { size: 12, weight: 500, color: COL.muted, align: 'center' });
      }
    }

    /* ───────────── 首页公共元素 ───────────── */
    function drawHomeHeader(ctx2, base, off, clip, navSk) {
      var sound = !(state.settings && state.settings.sound === false);
      D.brand(ctx2, 20, base + off, 44);
      D.text(ctx2, '成语开演啦', 74, base + off + 13, { size: 22, weight: 800, color: COL.ink });
      D.text(ctx2, '不背成语 · 先帮个忙', 74, base + off + 34, { size: 11.5, weight: 600, color: COL.muted });
      var bx = SW - 60, by = base + off + 2;
      D.fillRound(ctx2, bx, by + 3, 44, 44, 22, 'rgba(105,76,42,0.12)', null);
      D.fillRound(ctx2, bx, by, 44, 44, 22, 'rgba(255,249,241,0.92)', '#E2D4C0', 1.2);
      D.icon(ctx2, sound ? 'volume' : 'volumeOff', bx + 22, by + 22, 21, COL.ink, 2.1);
      reg('home-sound', bx, by, 44, 44, 'toggle-sound', null, clip, navSk || 'home');
    }

    function drawBottomNav(active) {
      var y0 = H - NAV_H - safeBottom;
      ctx.save();
      var g = ctx.createLinearGradient(0, y0, 0, H);
      g.addColorStop(0, 'rgba(255,250,242,0.97)'); g.addColorStop(1, '#FBF2E4');
      D.fillRound(ctx, 0, y0 - 8, SW, NAV_H + safeBottom + 12, 22, g, null);
      ctx.fillStyle = COL.border; ctx.fillRect(20, y0, SW - 40, 1);
      ctx.restore();
      var cols = [
        { id: 'nav-home', label: '小剧场', icon: 'theater', cx: SW / 6, active: active === 'home', action: 'tab-home' },
        { id: 'nav-album', label: '锦囊册', icon: 'album', cx: SW / 2, active: active === 'album', action: 'tab-album' },
        { id: 'nav-parent', label: '家长', icon: 'parent', cx: SW * 5 / 6, active: false, action: 'tab-parent' }
      ];
      for (var i = 0; i < cols.length; i++) {
        var c = cols[i];
        var iy = y0 + 27;
        if (c.active) {
          D.fillRound(ctx, c.cx - 50, y0 + 8, 100, 50, 18, '#FBE5DB', null);
        }
        var col = c.active ? COL.coral : '#7E7468';
        D.icon(ctx, c.icon, c.cx, iy, 22, col, 2);
        if (c.active) { ctx.beginPath(); ctx.arc(c.cx + 11, iy - 10, 2.8, 0, Math.PI * 2); ctx.fillStyle = COL.coral; ctx.fill(); }
        D.text(ctx, c.label, c.cx, iy + 21, { size: 12.5, weight: c.active ? 800 : 600, color: c.active ? COL.coral : COL.muted, align: 'center' });
        reg(c.id, c.cx - SW / 6, y0, SW / 3, NAV_H, c.action, null, null, null);
      }
    }

    /* ───────────── 首页 ───────────── */
    function drawHome() {
      var sk = 'home';
      var info = Core.getHomeInfo(state, today());
      var rec = info.recommendation;
      var x = rec ? idiomOf(rec.idiomId) : null;
      var g = guide();
      var viewBottom = H - NAV_H - safeBottom;
      var s = clamp(getScroll(sk), 0, scrollMax[sk] || 0);
      var base = safeTop + 12;
      var headerBottom = base + 44;
      var greetY = headerBottom + 26;
      var greetBottom = greetY + 52;

      var heroX = 18, heroW = SW - 36;
      var heroY = greetBottom + 18;
      var imgX = heroX + 12, imgY = heroY + 14, imgW = heroW - 24;
      var imgH = Math.round(imgW * 0.54);
      var imgBottom = imgY + imgH;
      var kickerY = imgBottom + 22;
      var wordY = kickerY + 34;
      var meaningTop = wordY + 24;
      var done = !!info.dailyComplete;
      var titleText = x ? x.word : (done ? '今天的戏演完啦' : '今天没有到期复习');
      var meaningText = x ? x.meaning : (done
        ? '小脑袋需要休息。明天再来，复习会像老朋友一样等着你。'
        : '九枚锦囊都住稳啦，今天没有到期的复习。明天再来看看它们。');
      var meaningSize = 15.2, meaningLH = 25;
      var meaningLines = D.wrap(ctx, meaningText, heroW - 32, meaningSize, 500).length;
      var meaningBottom = meaningTop + meaningLines * meaningLH;
      var hintY = meaningBottom + 12;
      var hintH = 42;
      var hintBottom = hintY + hintH;
      var hasCta = !!x;
      var ctaY = hintBottom + 14;
      var ctaH = 54;
      var heroBottom = hasCta ? ctaY + ctaH + 14 : hintBottom + 16;
      var heroH = heroBottom - heroY;

      // 今日放映单的预排版
      var pbX = 18, pbW = heroW, pbY = heroBottom + 16;
      var plan = info.plan || [];
      var planRows = done ? [] : plan.slice(0, 3);
      var doneRowH = 36;
      var planRowsH = done
        ? doneRowH
        : (planRows.length ? planRows.length * 36 + (planRows.length - 1) * 4 : 0);
      var pbInnerW = pbW - 32;
      var pbNoteText = (!done && info.dailyLimit > 2)
        ? '今天已由家长加演。演完这一场就收工，留一点想头给明天。'
        : '每天 2 场，约 6–8 分钟。演完就收工，明天再来。';
      var pbNoteLines = D.wrap(ctx, pbNoteText, pbInnerW, 12.5, 500);
      // 预计算放映单高度（进度条从卡片顶部向下）
      var pbTop = pbY + 16;
      var pbHeadH = 24;
      var pbProgY = pbTop + pbHeadH + 10;
      var pbRowsY = pbProgY + 5 + 14;
      var pbRowsBottom = pbRowsY + planRowsH;
      var pbDividerY = pbRowsBottom + 12;
      var pbNoteTop = pbDividerY + 11;
      var pbNoteH = pbNoteLines.length * 19;
      var pbBottom = pbNoteTop + pbNoteH + 16;
      var pbH = pbBottom - pbY;

      // 三幕小剧场高度
      var actsY = pbBottom + 22;
      var actHeaderY = actsY;
      var actRowsY = actsY + 26;
      var actRowH = 64, actGap = 10;
      var actsEnd = actRowsY + Content.ACTS.length * actRowH + (Content.ACTS.length - 1) * actGap;
      var contentH = actsEnd + 22;
      var max = Math.max(0, contentH - viewBottom);
      scrollMax[sk] = max;
      s = clamp(s, 0, max);
      scroll[sk] = s;
      var off = -s;
      var clip = { top: 0, bottom: viewBottom };
      zone(sk, 0, 0, SW, viewBottom);

      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, SW, viewBottom); ctx.clip();

      drawHomeHeader(ctx, base, off, clip);

      // 问候
      D.text(ctx, '你好，' + g.name + '！', 20, greetY + off + 12, { size: 24, weight: 800, color: COL.ink });
      D.text(ctx, '今天也来小剧场，看故事、帮个忙。', 20, greetY + off + 38, { size: 13.5, weight: 500, color: COL.muted });
      var swX = SW - 20 - 86, swY = greetY + off + 2, swW = 86, swH = 34;
      D.fillRound(ctx, swX, swY + 2, swW, swH, 17, '#E8DAC8', null);
      D.fillRound(ctx, swX, swY, swW, swH, 17, '#FFFBF4', '#DBCDBB', 1);
      D.text(ctx, '换个搭档', swX + swW / 2, swY + swH / 2 + 0.5, { size: 13, weight: 700, color: COL.ink, align: 'center' });
      reg('home-switch', swX, swY, swW, swH, 'home-switch', null, clip, sk);

      // 今日小剧场卡片
      var hy = heroY + off;
      D.card(ctx, heroX, hy, heroW, heroH, 24, { fill: '#FFFCF5' });
      var sceneKey = 'xing_review';
      if (x) sceneKey = rec.type === 'review' ? x.review.illustration : x.teach.illustration;
      scene(ctx, sceneKey, imgX, hy + 14, imgW, imgH, 18);
      var leftChip = x ? x.teach.chip : '今日小剧场';
      D.pill(ctx, imgX + 10, hy + 14 + 10, leftChip, {
        size: 11.2, h: 27, padX: 11, bg: 'rgba(255,251,243,0.95)', border: COL.ink, lw: 1,
        color: COL.ink, shadow: true, shadowColor: 'rgba(29,38,58,0.16)'
      });
      var badgeText = x ? (rec.type === 'new' ? '初遇 · 新锦囊' : '复习 · 再认一次') : '已收工';
      var badgeBg = x && rec.type === 'new' ? '#FBE1D6' : '#D8EFEA';
      var badgeColor = x && rec.type === 'new' ? '#9D3A27' : COL.tealDark;
      D.pill(ctx, imgX + imgW - 10, hy + 14 + 10, badgeText, {
        size: 11.2, h: 27, padX: 11, bg: badgeBg, border: badgeColor, lw: 1,
        color: badgeColor, align: 'right', shadow: true, shadowColor: 'rgba(29,38,58,0.12)'
      });

      D.text(ctx, '今日小剧场', heroX + 16, hy + (kickerY - heroY) - 10, { size: 13, weight: 700, color: COL.coral });
      var wordSize = x ? 40 : 27;
      var pinyinSize = 14.5;
      if (x) {
        var wordW = D.measure(ctx, x.word, 40, 800);
        var roomW = heroW - 32 - wordW - 12;
        if (roomW < D.measure(ctx, x.pinyin, pinyinSize, 600)) {
          pinyinSize = 13;
          if (roomW < D.measure(ctx, x.pinyin, pinyinSize, 600)) wordSize = 37;
        }
      }
      D.text(ctx, titleText, heroX + 16, hy + (wordY - heroY) + 3, { size: wordSize, weight: 800, color: COL.ink });
      if (x) {
        var wW = D.measure(ctx, titleText, wordSize, 800);
        D.text(ctx, x.pinyin, heroX + 16 + wW + 12, hy + (wordY - heroY) + 6, { size: pinyinSize, weight: 600, color: COL.muted, maxWidth: Math.max(30, heroW - 32 - wW - 12) });
      }
      D.paragraph(ctx, meaningText, heroX + 16, hy + (meaningTop - heroY), heroW - 32, {
        size: meaningSize, weight: 500, lineHeight: meaningLH, color: COL.body
      });

      // 小提示条
      var hintText = x
        ? ((rec.type === 'review' ? x.review.sceneTitle : x.teach.sceneTitle) + ' · ' + (rec.type === 'review' ? '用新故事再认一次' : '看画面，选出最合适的成语'))
        : '今天不贪多，留一点想头，明天更想演。';
      var hx = heroX + 16, hw = heroW - 32, hyHint = hy + (hintY - heroY);
      D.fillRound(ctx, hx, hyHint, hw, hintH, 14, '#FFF6E5', null);
      D.icon(ctx, x ? 'theater' : 'sparkles', hx + 22, hyHint + hintH / 2, 17, COL.gold);
      var hintSize = D.fitSize(ctx, hintText, hw - 52, 13.5, 11.5, 700);
      D.text(ctx, hintText, hx + 42, hyHint + hintH / 2 + 0.5, { size: hintSize, weight: 700, color: COL.goldDark, maxWidth: hw - 52 });

      if (hasCta) {
        var ctaCY = hy + (ctaY - heroY);
        D.button(ctx, heroX + 16, ctaCY, heroW - 32, ctaH, rec.type === 'new' ? '开演' : '去复习', {
          variant: 'primary', size: 20, icon: 'play', iconSize: 19, radius: 20
        });
        reg('home-start', heroX + 16, ctaCY, heroW - 32, ctaH, 'start-session', null, clip, sk);
      }

      // 今日放映单
      var pby = pbY + off;
      D.card(ctx, pbX, pby, pbW, pbH, 22, { fill: '#FFFCF6' });
      D.text(ctx, '今日放映单', pbX + 16, pby + 16 + 12, { size: 18, weight: 800, color: COL.ink });
      D.text(ctx, '今天 ' + info.dailyUsed + ' / ' + info.dailyLimit + ' 场', pbX + pbW - 16, pby + 16 + 13, { size: 12.5, weight: 700, color: COL.muted, align: 'right' });
      var segN = info.dailyLimit;
      var segGap = 6;
      var segW = (pbInnerW - (segN - 1) * segGap) / segN;
      for (var si = 0; si < segN; si++) {
        var segColor;
        if (si < 2) segColor = si < info.dailyUsed ? '#2D9185' : '#EEDFC8';
        else segColor = si < info.dailyUsed ? '#D59B31' : '#F1D79F';
        D.fillRound(ctx, pbX + 16 + si * (segW + segGap), pby + (pbProgY - pbY), segW, 5, 2.5, segColor, null);
      }
      var rowsAbs = pby + (pbRowsY - pbY);
      if (done) {
        var drY = rowsAbs;
        D.fillRound(ctx, pbX + 12, drY, pbW - 24, doneRowH, 12, '#FFF7E8', null);
        D.fillRound(ctx, pbX + 22, drY + 5, 26, 26, 13, '#F9E7C5', null);
        D.icon(ctx, 'sparkles', pbX + 35, drY + 18, 15, COL.gold);
        D.text(ctx, '今天的放映单演完啦，明天再来！', pbX + 58, drY + 18.5, { size: 14, weight: 600, color: COL.body, maxWidth: pbW - 78 });
      } else {
        for (var pi = 0; pi < planRows.length; pi++) {
          var item = planRows[pi];
          var iy0 = rowsAbs + pi * 40;
          var isReview = item.type === 'review';
          if (pi === 0) D.fillRound(ctx, pbX + 12, iy0, pbW - 24, 36, 11, isReview ? '#EFF8F5' : '#FFF1E8', null);
          D.fillRound(ctx, pbX + 18, iy0 + 7, 42, 22, 8, isReview ? '#D8EFEA' : '#FBE2D8', null);
          D.text(ctx, isReview ? '复习' : '初遇', pbX + 39, iy0 + 18.3, { size: 11.5, weight: 800, color: isReview ? COL.tealDark : '#9B3B29', align: 'center' });
          var pTitle = isReview ? idiomOf(item.idiomId).word : '新朋友 · 先留个小悬念';
          D.text(ctx, pTitle, pbX + 68, iy0 + 18.5, { size: 14.5, weight: 700, color: isReview ? COL.body : COL.ink, maxWidth: pbW - 96 });
        }
      }
      // 虚线分隔
      ctx.save();
      ctx.strokeStyle = '#E7DAC6'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(pbX + 16, pby + (pbDividerY - pbY) + 0.5); ctx.lineTo(pbX + pbW - 16, pby + (pbDividerY - pbY) + 0.5); ctx.stroke();
      ctx.restore();
      D.paragraph(ctx, pbNoteText, pbX + 16, pby + (pbNoteTop - pbY), pbInnerW, { size: 12.5, weight: 500, lineHeight: 19, color: COL.muted });

      // 三幕小剧场
      D.text(ctx, '三幕小剧场', 20, actHeaderY + off + 12, { size: 20, weight: 800, color: COL.ink });
      D.text(ctx, '已学的成语，都在锦囊册里', SW - 20, actHeaderY + off + 13, { size: 12.5, weight: 600, color: COL.muted, align: 'right' });
      for (var ai = 0; ai < Content.ACTS.length; ai++) {
        var act = Content.ACTS[ai];
        var ay = actRowsY + off + ai * (actRowH + actGap);
        var learnedInAct = Content.IDIOMS.filter(function (it) { return it.act === ai && state.progress && state.progress[it.id]; }).length;
        var totalInAct = Content.IDIOMS.filter(function (it) { return it.act === ai; }).length;
        D.fillRound(ctx, 18, ay + 3, SW - 36, actRowH, 18, 'rgba(115,82,42,0.08)', null);
        D.fillRound(ctx, 18, ay, SW - 36, actRowH, 18, COL.paper, COL.border, 1);
        D.fillRound(ctx, 30, ay + 14, 36, 36, 18, act.color, null);
        D.text(ctx, String(act.index), 48, ay + 32.5, { size: 16, weight: 800, color: '#FFFFFF', align: 'center' });
        D.text(ctx, act.name, 78, ay + 21, { size: 16, weight: 800, color: COL.ink });
        D.text(ctx, ACT_NOTES[act.id] || '', 78, ay + 42, { size: 12.5, weight: 500, color: COL.muted, maxWidth: SW - 170 });
        D.text(ctx, learnedInAct + ' / ' + totalInAct + ' 枚', SW - 36, ay + 32.5, { size: 13.5, weight: 700, color: COL.muted, align: 'right' });
        reg('home-act-' + act.id, 18, ay, SW - 36, actRowH, 'go-album', null, clip, sk);
      }

      ctx.restore();
      drawBottomNav('home');
    }

    /* ───────────── 演出场：固定顶栏、三步进度、底部按钮 ───────────── */
    function playLabels() {
      return session && session.type === 'review' ? ['再认一次', '换个故事', '说一说'] : ['看故事', '选成语', '说一说'];
    }

    function activeStep() {
      if (!session) return 0;
      if (session.stage === 'teach') return 0;
      if (session.stage === 'closure') return 2;
      return 1;
    }

    function drawPlayTop() {
      var top = safeTop + 10;
      ctx.save();
      var g = ctx.createLinearGradient(0, 0, 0, top + 100);
      g.addColorStop(0, '#FBF5EA'); g.addColorStop(1, 'rgba(251,245,234,0.96)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SW, top + 102);
      ctx.restore();

      // 关闭按钮
      var bx = 18, by = top, bs = 40;
      D.fillRound(ctx, bx, by + 3, bs, bs, bs / 2, 'rgba(112,80,44,0.14)', null);
      D.fillRound(ctx, bx, by, bs, bs, bs / 2, '#FFFAF1', '#DCCDB8', 1.2);
      D.icon(ctx, 'close', bx + bs / 2, by + bs / 2, 18, COL.ink, 2.1);
      reg('play-close', bx, by, bs, bs, 'play-close', null, null, null);
      var idm = idiomOf(session.idiomId);
      var cy = by + bs / 2;
      var title = session.type === 'review' ? '复习场' : '初遇场';
      D.text(ctx, title, 70, cy, { size: 20, weight: 800, color: COL.ink });
      var tw = D.measure(ctx, title, 20, 800);
      D.text(ctx, idm.word, 70 + tw + 9, cy + 1, { size: 14, weight: 600, color: COL.muted });

      // 三步进度
      var sy = by + bs + 12;
      var gap = 7, sx = 16;
      var pw = (SW - 32 - gap * 2) / 3;
      var labels = playLabels();
      var active = activeStep();
      for (var i = 0; i < 3; i++) {
        var px = sx + i * (pw + gap);
        var isActive = i === active;
        var isDone = i < active;
        var bg = isActive ? '#DC5943' : (isDone ? '#D8ECE8' : '#F0E7D9');
        var fg = isActive ? '#FFFFFF' : (isDone ? COL.tealDark : '#71675A');
        D.fillRound(ctx, px, sy, pw, 34, 12, bg, null);
        var nx = px + 19, ny = sy + 17;
        D.fillRound(ctx, nx - 9, ny - 9, 18, 18, 9, isActive ? 'rgba(255,255,255,0.23)' : (isDone ? '#BFDDD7' : '#E7DBC9'), null);
        D.text(ctx, String(i + 1), nx, ny + 0.6, { size: 10.8, weight: 800, color: fg, align: 'center' });
        D.text(ctx, labels[i], px + 33, ny + 0.6, { size: 12.3, weight: 800, color: fg, maxWidth: pw - 38 });
      }
      ctx.fillStyle = '#E9DBC7'; ctx.fillRect(0, by + bs + 12 + 34 + 11, SW, 1);
    }

    function playTopHeight() { return safeTop + 10 + 40 + 12 + 34 + 12; }

    /* ───────────── 初遇：看故事 ───────────── */
    function drawTeachBody(top, bottom) {
      var sk = 'play';
      var s0 = getScroll(sk);
      var x = idiomOf(session.idiomId);
      var pw = SW - 36, px = 18;
      var imgH = Math.round(pw * 0.54);
      var innerW = pw - 32;
      // 高度预排版
      var rel = 12;
      var imgRel = rel; rel += imgH + 14;
      var kickerRel = rel; rel += 18;
      var sceneRel = rel; rel += 28;
      var wordRel = rel; rel += 54;
      var cardRel = rel;
      var runs = D.drawHighlightRuns(ctx, x.teach.narration, x.word, { bg: '#FBE3A8', color: '#B23D2A' });
      var layout = D.layoutRuns(ctx, runs, innerW, 19, 30);
      var cardH = 12 + 20 + 8 + layout.height + 14;
      rel += cardH + 12;
      var listenRel = rel; rel += 44 + 10;
      var cueRel = rel;
      var cueInnerW = pw - 72;
      var cueLines = D.wrap(ctx, x.cue, cueInnerW, 14.4, 500);
      var cueH = 12 + 18 + 8 + cueLines.length * 24 + 12;
      rel += cueH;
      var contentH = rel + 22 + safeBottom;
      var viewH = bottom - top;
      var max = Math.max(0, contentH - viewH);
      scrollMax[sk] = max;
      s0 = clamp(s0, 0, max);
      scroll[sk] = s0;
      var off = top - s0;
      var clip = { top: top, bottom: bottom };
      zone(sk, 0, top, SW, viewH);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, top, SW, viewH); ctx.clip();

      // 插画
      var iy = off + imgRel;
      D.fillRound(ctx, px, iy, pw, imgH, 22, '#FFFDF7', '#EADBC6', 1);
      scene(ctx, x.teach.illustration, px, iy, pw, imgH, 21);
      D.pill(ctx, px + 10, iy + 10, x.teach.chip, {
        size: 11.4, h: 27, padX: 11, bg: 'rgba(255,251,243,0.94)', border: COL.ink, lw: 1,
        color: COL.ink, shadow: true, shadowColor: 'rgba(29,38,58,0.16)'
      });

      D.text(ctx, '初遇 · 先看故事，不急着背', px, off + kickerRel + 9, { size: 12.2, weight: 700, color: COL.coral });
      D.text(ctx, x.teach.sceneTitle, px, off + sceneRel + 14, { size: 20, weight: 800, color: COL.ink });

      // 成语与拼音
      var wordSize = 44;
      var wordW = D.measure(ctx, x.word, wordSize, 800);
      var pySize = 14.2;
      if (wordW + 12 + D.measure(ctx, x.pinyin, pySize, 600) > pw) pySize = 12.8;
      D.text(ctx, x.word, px, off + wordRel + 27, { size: wordSize, weight: 800, color: COL.ink });
      D.text(ctx, x.pinyin, px + wordW + 12, off + wordRel + 30, { size: pySize, weight: 600, color: COL.muted, maxWidth: pw - wordW - 12 });

      // 故事卡
      var cyCard = off + cardRel;
      D.card(ctx, px, cyCard, pw, cardH, 20, { fill: '#FFFCF5' });
      D.icon(ctx, 'theater', px + 23, cyCard + 22, 16, COL.coral);
      D.text(ctx, '故事里这样说', px + 37, cyCard + 22.5, { size: 13, weight: 700, color: COL.muted });
      D.drawRuns(ctx, layout, px + 16, cyCard + 12 + 20 + 8, { weight: 500, color: COL.body });

      // 听一遍故事（离线朗读旁白）
      var ly = off + listenRel;
      D.button(ctx, px + 8, ly, pw - 16, 44, '听一遍故事', {
        variant: 'soft', size: 15.5, icon: 'volume', iconSize: 18, radius: 14, color: COL.tealDark
      });
      reg('teach-listen', px + 8, ly, pw - 16, 44, 'teach-listen', null, clip, sk);

      // 小线索
      var cyCue = off + cueRel;
      D.fillRound(ctx, px, cyCue, pw, cueH, 20, '#FFF8EA', '#E8D6B8', 1.1);
      D.fillRound(ctx, px + 14, cyCue + 12, 30, 30, 15, '#F5D779', null);
      D.icon(ctx, 'bulb', px + 29, cyCue + 27, 17, '#8A6115');
      D.text(ctx, '记一记小线索', px + 54, cyCue + 20.5, { size: 13, weight: 700, color: '#875E12' });
      for (var i = 0; i < cueLines.length; i++) {
        D.text(ctx, cueLines[i], px + 54, cyCue + 12 + 18 + 8 + 12 + i * 24, { size: 14.4, weight: 500, color: COL.body });
      }
      ctx.restore();
    }

    function drawTeachFooter(footerH) {
      var fy = H - footerH;
      ctx.save();
      var g = ctx.createLinearGradient(0, fy - 10, 0, H);
      g.addColorStop(0, 'rgba(251,245,234,0)'); g.addColorStop(0.3, '#FBF5EA'); g.addColorStop(1, '#F8F0E3');
      ctx.fillStyle = g; ctx.fillRect(0, fy - 12, SW, footerH + 12);
      ctx.restore();
      D.button(ctx, 18, fy + 8, SW - 36, 52, '我明白了，去选成语', {
        variant: 'primary', size: 18.5, rightIcon: 'arrowRight', iconSize: 19, radius: 18
      });
      reg('teach-next', 18, fy + 8, SW - 36, 52, 'teach-next', null, null, null);
      D.text(ctx, '先看懂故事，不急着背解释。', SW / 2, fy + 8 + 52 + 6 + 8, { size: 11.5, weight: 500, color: COL.muted, align: 'center' });
    }

    /* ───────────── 初遇 / 复习：选成语 ───────────── */
    function drawQuizBody(top, bottom, kind) {
      var sk = 'play';
      var s0 = getScroll(sk);
      var x = idiomOf(session.idiomId);
      var q = kind === 'review' ? x.review : x.quiz;
      var pw = SW - 36, px = 18;
      var imgH = Math.round(pw * 0.54);
      var innerW = pw - 32;

      // 先预排版，得到内容高度
      var rel = 10;
      var imgRel = rel; rel += imgH + 14;
      var kickerRel = rel; rel += 18;
      var sceneRel = rel; rel += 28;
      var cardRel = rel;
      var runs = D.drawHighlightRuns(ctx, q.narration, x.word, {}, {}, 0, true);
      var layout = D.layoutRuns(ctx, runs, innerW, 19.5, 30.5);
      var cardH = 12 + 20 + 8 + layout.height + 14;
      rel += cardH + 16;
      var listenRel = rel; rel += 44 + 10;
      var promptRel = rel; rel += 20 + 16;
      var optsRel = rel;
      var optH = 66, optGap = 10;
      rel += q.options.length * optH + (q.options.length - 1) * optGap + 16;
      var footText = '选错也没关系，回头看看画面，再选一次。';
      var footLines = D.wrap(ctx, footText, SW - 36, 11.5, 500);
      var footRel = rel;
      rel += footLines.length * 17.5 + 18 + 14 + safeBottom;
      var contentH = rel;
      var viewH = bottom - top;
      var max = Math.max(0, contentH - viewH);
      scrollMax[sk] = max;
      s0 = clamp(s0, 0, max);
      scroll[sk] = s0;
      var off = top - s0;
      var clip = { top: top, bottom: bottom };
      zone(sk, 0, top, SW, viewH);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, top, SW, viewH); ctx.clip();

      var iy = off + imgRel;
      D.fillRound(ctx, px, iy, pw, imgH, 22, '#FFFDF7', '#EADBC6', 1);
      scene(ctx, q.illustration, px, iy, pw, imgH, 21);
      D.pill(ctx, px + 10, iy + 10, q.chip, {
        size: 11.3, h: 27, padX: 11, bg: 'rgba(255,251,243,0.94)', border: COL.ink, lw: 1,
        color: COL.ink, shadow: true, shadowColor: 'rgba(29,38,58,0.16)'
      });

      var kicker, kickerColor;
      if (kind === 'review') { kicker = '复习 · 换个新故事，还认得它吗'; kickerColor = COL.tealDark; }
      else if (session.type === 'review') { kicker = '复习 · 再认一次'; kickerColor = COL.tealDark; }
      else { kicker = '初遇 · 换个场景选成语'; kickerColor = COL.coral; }
      D.text(ctx, kicker, px, off + kickerRel + 9, { size: 12.2, weight: 700, color: kickerColor });
      D.text(ctx, q.sceneTitle, px, off + sceneRel + 14, { size: 20.5, weight: 800, color: COL.ink });

      var cyCard = off + cardRel;
      D.card(ctx, px, cyCard, pw, cardH, 20, { fill: '#FFFCF5' });
      D.icon(ctx, 'theater', px + 23, cyCard + 22, 16, COL.coral);
      D.text(ctx, '读一读，想一想', px + 37, cyCard + 22.5, { size: 13, weight: 700, color: COL.muted });
      D.drawRuns(ctx, layout, px + 16, cyCard + 12 + 20 + 8, { weight: 500, color: COL.body });

      // 听一遍题目（离线朗读旁白，teach/quiz/review 三场景都有入口）
      var ly2 = off + listenRel;
      D.button(ctx, px + 8, ly2, pw - 16, 44, '听一遍题目', {
        variant: 'soft', size: 15.5, icon: 'volume', iconSize: 18, radius: 14, color: COL.tealDark
      });
      reg('quiz-listen', px + 8, ly2, pw - 16, 44, 'quiz-listen', null, clip, sk);

      // 选择提示
      var py = off + promptRel + 10;
      D.fillRound(ctx, px + 1, py - 4, 7, 7, 3.5, '#2A8E84', null);
      D.text(ctx, '这里该请哪个成语上场？', px + 14, py, { size: 13.2, weight: 700, color: COL.tealDark, maxWidth: pw - 14 });

      var tintBg = ['#FBE1D6', '#D9EFEA', '#F8E7C3'];
      var tintFg = ['#A73B28', '#17635B', '#855A12'];
      var letters = ['A', 'B', 'C', 'D', 'E', 'F'];
      for (var i = 0; i < q.options.length; i++) {
        var oy = off + optsRel + i * (optH + optGap);
        var optId = q.options[i];
        var optX = idiomOf(optId);
        D.fillRound(ctx, px, oy + 3, pw, optH, 18, 'rgba(115,82,42,0.10)', null);
        D.fillRound(ctx, px, oy + 2, pw, optH, 18, COL.border, null);
        D.fillRound(ctx, px, oy, pw, optH, 18, '#FFFCF6', COL.border, 1.2);
        D.fillRound(ctx, px + 12, oy + 16, 34, 34, 11, tintBg[i % 3], null);
        D.text(ctx, letters[i], px + 29, oy + 33.7, { size: 15, weight: 800, color: tintFg[i % 3], align: 'center' });
        D.text(ctx, optX.word, px + 58, oy + 23, { size: 23, weight: 800, color: COL.ink });
        D.text(ctx, optX.pinyin, px + 58, oy + 46, { size: 12.4, weight: 600, color: COL.muted });
        D.icon(ctx, 'chevronRight', px + pw - 20, oy + optH / 2 + 1, 17, '#8C8273', 2);
        reg('answer-' + optId, px, oy, pw, optH, 'answer', optId, clip, sk);
      }

      for (var f = 0; f < footLines.length; f++) {
        D.text(ctx, footLines[f], SW / 2, off + footRel + f * 17.5 + 9, { size: 11.5, weight: 500, color: COL.muted, align: 'center' });
      }
      ctx.restore();
    }

    /* ───────────── 答题后的反馈面板 ───────────── */
    function fillScrim(alpha) {
      ctx.save();
      ctx.fillStyle = 'rgba(22,18,14,' + alpha + ')';
      ctx.fillRect(0, 0, SW, H);
      ctx.restore();
    }

    function drawFeedbackOverlay() {
      zones = [];
      var sf = session.feedback;
      var x = idiomOf(session.idiomId);
      var q = session.stage === 'review' ? x.review : x.quiz;
      var fb = q.feedback[sf.optionId] || { title: sf.correct ? '选对啦！' : '再想一想', body: '' };
      var correct = !!sf.correct;
      var innerW = SW - 40;
      var c1 = fbCompute(15.5, 27, 15.5, 25.5);
      if (H - c1.rel < safeTop + 8) c1 = fbCompute(14.5, 25, 14.5, 23.5);

      function fbCompute(bodySize, bodyLH, exSize, exLH) {
        var lines = D.wrap(ctx, fb.body, innerW, bodySize, 500);
        var exLayout = null, exH = 0;
        if (correct) {
          var exRuns = D.drawHighlightRuns(ctx, q.narration, x.word, { bg: '#FBE4A8', color: '#B23D2A' });
          exLayout = D.layoutRuns(ctx, exRuns, innerW - 24, exSize, exLH);
          exH = 12 + 20 + 6 + exLayout.height + 12;
        }
        var rel = 30 + 60 + 10 + lines.length * bodyLH + (correct ? 14 + exH : 0) + 18 + 52 + 16 + safeBottom;
        return {
          bodySize: bodySize, bodyLH: bodyLH, lines: lines, exLayout: exLayout, exH: exH, rel: rel,
          exSize: exSize, exLH: exLH
        };
      }

      fillScrim(0.46);
      reg('feedback-block', 0, 0, SW, H, 'noop', null, null, null);
      var panelH = c1.rel;
      var top = H - panelH;
      D.fillRound(ctx, 0, top, SW, H - top + 34, 26, '#FFF9F0', COL.border, 1);
      D.fillRound(ctx, SW / 2 - 21, top + 10, 42, 4, 2, '#D9C5AA', null);
      var headTop = top + 30;
      var iconCx = 44, iconCy = headTop + 28;
      D.fillRound(ctx, iconCx - 24, iconCy - 24, 48, 48, 24, correct ? '#DDEFEA' : '#F9E8C5', null);
      D.icon(ctx, correct ? 'check' : 'bulb', iconCx, iconCy, 25, correct ? '#1F7B72' : '#946310', 2.4);
      D.text(ctx, fb.title, 80, headTop + 19, { size: 24, weight: 800, color: correct ? '#17665F' : '#875E12' });
      D.text(ctx, correct ? '小锦囊找对啦' : '没关系，小锦囊还藏在画面里', 80, headTop + 43, { size: 12.5, weight: 500, color: COL.muted });

      var bodyTop = headTop + 60 + 10;
      for (var i = 0; i < c1.lines.length; i++) {
        D.text(ctx, c1.lines[i], 20, bodyTop + i * c1.bodyLH + c1.bodyLH / 2, { size: c1.bodySize, weight: 500, color: COL.body });
      }
      var cursor = bodyTop + c1.lines.length * c1.bodyLH;
      if (correct) {
        var exTop = cursor + 14;
        D.fillRound(ctx, 20, exTop, innerW, c1.exH, 16, '#E8F4F1', '#C9E3DE', 1.1);
        D.text(ctx, '放进句子里读一读', 32, exTop + 12 + 10, { size: 13, weight: 700, color: COL.tealDark });
        D.drawRuns(ctx, c1.exLayout, 32, exTop + 12 + 20 + 6, { weight: 500, color: COL.body });
        cursor = exTop + c1.exH;
      }
      var btnTop = cursor + 18;
      var label = correct
        ? (session.type === 'new' ? '看看今天的收获' : (session.stage === 'quiz' ? '再认一个故事' : '看看今天的收获'))
        : '再选一次';
      D.button(ctx, 20, btnTop, innerW, 52, label, {
        variant: correct ? 'teal' : 'primary', size: 19, rightIcon: correct ? 'arrowRight' : undefined, iconSize: 18, radius: 18
      });
      reg(correct ? 'feedback-continue' : 'feedback-retry', 20, btnTop, innerW, 52, correct ? 'feedback-continue' : 'feedback-retry', null, null, null);
    }

    /* ───────────── 收下印章：封口页 ───────────── */
    function closureInfo() {
      var x = idiomOf(session.idiomId);
      if (session.type === 'new') {
        return {
          isReview: false, stampKicker: '今日新锦囊', stampSub: '第一颗星', stampColor: COL.coral,
          heading: '新锦囊收下啦！',
          sub: session.firstTry
            ? '一次就看准了画面里的线索，真会想！'
            : '回头又看了一遍画面，再认准了它，记得更牢！',
          badge: '新学会 1 个成语 · 印章 1 颗星 · 明天再来认一次',
          buttonLabel: '收下印章，回小剧场',
          footNote: '学习记录只保存在这台设备上。点“收下印章”，刚才学会的就收进锦囊册啦。',
          level: 1
        };
      }
      var p = session.preview;
      if (!p) {
        p = Core.reviewIdiom(state, session.idiomId, today(), { firstTry: session.firstTry, now: Date.now() });
        session.preview = { advanced: p.advanced, level: p.level, nextDue: p.nextDue, nextInDays: p.nextInDays };
      }
      var heading, sub, badge;
      if (p.advanced && p.level >= 5) { heading = '印章升到满星啦！'; }
      else if (p.advanced) { heading = '印章升级啦！'; }
      else if (p.level >= 5 && p.nextInDays > 1) { heading = '满星印章，稳稳的！'; }
      else { heading = '今天又认对啦！'; }
      if (p.advanced) {
        sub = '这一次，你自己认出了它。隔几天再见，它会一直住在你的小脑袋里。';
        badge = '印章升级为 ' + p.level + ' 颗星 · ' + p.nextInDays + ' 天后再认一次';
      } else if (p.level >= 5 && p.nextInDays > 1) {
        sub = '满星的锦囊已经住进小脑袋，隔些天再请它出来吧。';
        badge = '满星印章 · ' + p.nextInDays + ' 天后再认一次';
      } else {
        sub = '刚才多想了一步，记忆反而更牢。明天我们再轻轻认一次。';
        badge = '今天继续巩固 · 明天再来认一次';
      }
      return {
        isReview: true, stampKicker: '复习印章', stampSub: '印章 ' + p.level + ' 颗星', stampColor: COL.teal,
        heading: heading, sub: sub, badge: badge, buttonLabel: '收下印章，回小剧场',
        footNote: '学习记录只保存在这台设备上。点“收下印章”，刚才复习的成果就收进锦囊册啦。',
        level: p.level, advanced: p.advanced, nextInDays: p.nextInDays
      };
    }

    function drawStamp(ctx2, cx, cy, r, opts) {
      ctx2.save();
      ctx2.shadowColor = 'rgba(110,79,40,0.15)'; ctx2.shadowBlur = 16; ctx2.shadowOffsetY = 5;
      ctx2.beginPath(); ctx2.arc(cx, cy, r, 0, Math.PI * 2); ctx2.fillStyle = '#FFF9EF'; ctx2.fill();
      ctx2.restore();
      ctx2.save();
      ctx2.strokeStyle = opts.color; ctx2.lineWidth = 3.6;
      ctx2.setLineDash([5.5, 4.2]);
      ctx2.beginPath(); ctx2.arc(cx, cy, r - 2, 0, Math.PI * 2); ctx2.stroke();
      ctx2.setLineDash([]);
      ctx2.globalAlpha = 0.36; ctx2.lineWidth = 1.2;
      ctx2.beginPath(); ctx2.arc(cx, cy, r * 0.85, 0, Math.PI * 2); ctx2.stroke();
      ctx2.restore();
      D.text(ctx2, opts.kicker, cx, cy - r * 0.31, { size: 11.8, weight: 800, color: opts.color, align: 'center' });
      var ws = D.fitSize(ctx2, opts.word, r * 1.46, 28, 20, 800);
      D.text(ctx2, opts.word, cx, cy + r * 0.03, { size: ws, weight: 800, color: COL.ink, align: 'center' });
      D.text(ctx2, opts.sub, cx, cy + r * 0.37, { size: 11.2, weight: 600, color: COL.muted, align: 'center' });
      var starsAt = [[-0.95, '#F0B63A', 1.06], [-0.32, '#E77C62', 1.05], [0.72, '#3E9C92', 1.06]];
      for (var i = 0; i < starsAt.length; i++) {
        var st = starsAt[i];
        D.icon(ctx2, 'star', cx + Math.cos(st[0]) * r * st[2], cy + Math.sin(st[0]) * r * st[2], r * 0.25, st[1]);
      }
    }

    function drawClosureBody(top, bottom, data) {
      var sk = 'play';
      var s0 = getScroll(sk);
      var x = idiomOf(session.idiomId);
      var r = 68;
      var rel = 14;
      var stampRel = rel; rel += 2 * r;
      var headBlockRel = rel + 24;
      rel += 24 + 30;
      var subText = data.sub;
      var subLines = D.wrap(ctx, subText, SW - 64, 14.3, 500);
      var subRel = rel; rel += subLines.length * 25.5 + 10;
      var badgeRel = rel; rel += 30 + 16;

      var cardX = 18, cardW = SW - 36, innerW = cardW - 32;
      var cardRel = rel;
      var meaningLines = D.wrap(ctx, x.meaning, innerW, 15.2, 500);
      var meaningH = meaningLines.length * 25;
      var cueLayout = D.layoutRuns(ctx, [
        { text: '小线索：', bold: true, color: COL.goldDark },
        { text: x.cue, color: COL.body }
      ], innerW, 14.2, 24.5);
      var cardH = 18 + 20 + 8 + 44 + 4 + meaningH + 14 + 1 + 14 + cueLayout.height + 16;
      rel += cardH + 14;

      var sayRel = rel;
      var sayX = 18, sayW = SW - 36, sayInnerW = sayW - 32;
      var promptLines = D.wrap(ctx, x.prompt, sayInnerW, 16.5, 500);
      var promptH = promptLines.length * 28;
      var sayH = 16 + 22 + 8 + promptH + 12 + 36 + 16;
      rel += sayH + 18;
      var contentH = rel + 18 + safeBottom;
      var viewH = bottom - top;
      var max = Math.max(0, contentH - viewH);
      scrollMax[sk] = max;
      s0 = clamp(s0, 0, max);
      scroll[sk] = s0;
      var off = top - s0;
      var clip = { top: top, bottom: bottom };
      zone(sk, 0, top, SW, viewH);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, top, SW, viewH); ctx.clip();

      drawStamp(ctx, SW / 2, off + stampRel + r, r, {
        color: data.stampColor, kicker: data.stampKicker, word: x.word, sub: data.stampSub
      });
      D.text(ctx, data.heading, SW / 2, off + headBlockRel + 15, { size: 24, weight: 800, color: COL.ink, align: 'center', maxWidth: SW - 32 });
      for (var i = 0; i < subLines.length; i++) {
        D.text(ctx, subLines[i], SW / 2, off + subRel + i * 25.5 + 12.7, { size: 14.3, weight: 500, color: COL.body, align: 'center' });
      }
      var badgeSize = D.fitSize(ctx, data.badge, SW - 72, 12.5, 10.5, 700);
      D.pill(ctx, SW / 2, off + badgeRel, data.badge, {
        size: badgeSize, h: 30, padX: 16, bg: '#F8E7C2', border: 'rgba(190,143,60,0.38)', lw: 1,
        color: '#6D4D10', align: 'center'
      });

      var cyCard = off + cardRel;
      D.card(ctx, cardX, cyCard, cardW, cardH, 22, { fill: '#FFFCF5' });
      var lx = cardX + 16;
      D.text(ctx, '把这个小锦囊装进口袋', lx, cyCard + 18 + 10, { size: 13, weight: 700, color: COL.muted });
      // 成语 + 拼音
      var wSize = 38;
      var wW = D.measure(ctx, x.word, wSize, 800);
      var pySize = 14.5;
      D.text(ctx, x.word, lx, cyCard + 18 + 20 + 8 + 22, { size: wSize, weight: 800, color: COL.ink });
      D.text(ctx, x.pinyin, lx + wW + 12, cyCard + 18 + 20 + 8 + 25, { size: pySize, weight: 600, color: COL.muted, maxWidth: innerW - wW - 12 });
      var meaningTop = cyCard + 18 + 20 + 8 + 44 + 4;
      for (var m = 0; m < meaningLines.length; m++) {
        D.text(ctx, meaningLines[m], lx, meaningTop + m * 25 + 12.5, { size: 15.2, weight: 500, color: COL.body });
      }
      var dividerY = meaningTop + meaningH + 14;
      ctx.save(); ctx.strokeStyle = '#E8DAC5'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(lx, dividerY + 0.5); ctx.lineTo(cardX + cardW - 16, dividerY + 0.5); ctx.stroke(); ctx.restore();
      D.drawRuns(ctx, cueLayout, lx, dividerY + 14, { weight: 500, color: COL.body });

      // 说一说
      var sy0 = off + sayRel;
      D.fillRound(ctx, sayX, sy0, sayW, sayH, 20, '#DCEFEB', '#C4E1DB', 1.1);
      D.icon(ctx, 'say', sayX + 25, sy0 + 16 + 11, 17, COL.tealDark);
      D.text(ctx, '关掉屏幕，轮到你啦', sayX + 39, sy0 + 16 + 11.5, { size: 13.3, weight: 800, color: COL.tealDark });
      var promptTop = sy0 + 16 + 22 + 8;
      for (var p = 0; p < promptLines.length; p++) {
        D.text(ctx, promptLines[p], sayX + 16, promptTop + p * 28 + 14, { size: 16.5, weight: 500, color: COL.ink2 });
      }
      var timerTop = promptTop + promptH + 12;
      var active = sayTimer.until && Date.now() < sayTimer.until;
      var timerLabel = active ? ('小闹钟走着 · ' + Math.max(0, Math.ceil((sayTimer.until - Date.now()) / 1000)) + ' 秒') : '给我 20 秒';
      var timerSize = 13.6;
      var tw = Math.max(118, 18 + 8 + D.measure(ctx, timerLabel, timerSize, 800) + 14);
      D.fillRound(ctx, sayX + 16, timerTop, tw, 36, 12, active ? '#C6E5DF' : '#E9F5F1', null);
      D.icon(ctx, 'clock', sayX + 16 + 20, timerTop + 18, 17, COL.tealDark, 2);
      D.text(ctx, timerLabel, sayX + 16 + 36, timerTop + 18.5, { size: timerSize, weight: 800, color: COL.tealDark });
      reg('say-timer', sayX + 16, timerTop, tw, 36, 'start-timer', null, clip, sk);
      var hintX = sayX + 16 + tw + 10;
      var hintW = sayW - 32 - tw - 10;
      D.text(ctx, '说给身边的爸爸妈妈听', hintX, timerTop + 18.5, {
        size: D.fitSize(ctx, '说给身边的爸爸妈妈听', hintW, 13, 11, 500), weight: 500, color: COL.muted, maxWidth: hintW
      });
      ctx.restore();
    }

    function drawClosureFooter(data, footerH, footLines) {
      var fy = H - footerH;
      ctx.save();
      var g = ctx.createLinearGradient(0, fy - 12, 0, H);
      g.addColorStop(0, 'rgba(251,245,234,0)'); g.addColorStop(0.26, '#FBF5EA'); g.addColorStop(1, '#F8EFE1');
      ctx.fillStyle = g; ctx.fillRect(0, fy - 12, SW, footerH + 12);
      ctx.restore();
      D.button(ctx, 18, fy + 8, SW - 36, 52, data.buttonLabel, {
        variant: 'primary', size: 18.5, icon: 'check', iconSize: 19, radius: 18
      });
      reg('closure-commit', 18, fy + 8, SW - 36, 52, 'closure-commit', null, null, null);
      var top = fy + 8 + 52 + 6;
      for (var i = 0; i < footLines.length; i++) {
        D.text(ctx, footLines[i], SW / 2, top + i * 17.5 + 8.7, { size: 11.3, weight: 500, color: COL.muted, align: 'center' });
      }
    }

    function drawPlay() {
      var top = playTopHeight();
      drawPlayTop();
      var footerH = 0;
      var cData = null, footLines = [];
      if (session.stage === 'teach') footerH = 8 + 52 + 6 + 16 + 8 + safeBottom;
      if (session.stage === 'closure') {
        cData = closureInfo();
        footLines = D.wrap(ctx, cData.footNote, SW - 44, 11.3, 500);
        footerH = 8 + 52 + 6 + footLines.length * 17.5 + 8 + safeBottom;
      }
      var bottom = H - footerH;
      if (session.stage === 'teach') drawTeachBody(top, bottom);
      else if (session.stage === 'quiz') drawQuizBody(top, bottom, 'quiz');
      else if (session.stage === 'review') drawQuizBody(top, bottom, 'review');
      else if (session.stage === 'closure') drawClosureBody(top, bottom, cData);
      if (session.stage === 'teach') drawTeachFooter(footerH);
      else if (session.stage === 'closure') drawClosureFooter(cData, footerH, footLines);
    }

    /* ───────────── 锦囊册 ───────────── */
    function drawCollection() {
      var sk = 'collection';
      var viewBottom = H - NAV_H - safeBottom;
      var s0 = getScroll(sk);
      var base = safeTop + 12;
      var headerBottom = base + 46;
      var titleTop = headerBottom + 16;
      var subText = '收齐九枚，遇到小麻烦时就想起。点开已学的锦囊，可以再读一遍。';
      var subTop = titleTop + 36;
      var subLines = D.wrap(ctx, subText, SW - 40, 14.2, 500);
      var subH = subLines.length * 24;
      var pcX = 18, pcW = SW - 36, pcY = subTop + subH + 16, pcInnerW = pcW - 32;
      var pcNoteText = '达到 4 颗星就算“很熟啦”；没学到的锦囊不着急，按每天的放映单慢慢登台。';
      var pcNoteMaxW = pcW - 32 - 32;
      var pcNoteLines = D.wrap(ctx, pcNoteText, pcNoteMaxW, 13, 500);
      var pcNoteH = pcNoteLines.length * 21;
      // 内部纵向：标题块 48、进度条、虚线、说明文字
      var pcBarY = pcY + 48;
      var pcDividerY = pcBarY + 8 + 12;
      var pcNoteTop = pcDividerY + 12;
      var pcH = (pcNoteTop - pcY) + pcNoteH + 14;
      var pcBottom = pcY + pcH;

      var cardW = (SW - 40 - 12) / 2;
      var imgW = cardW - 20;
      var imgH = Math.round(imgW * 0.54);
      var wordGap = 20;
      var pyGap = 20;
      var cardH = 10 + imgH + 22 + 21 + 17 + 20;
      var sections = [];
      var y = pcBottom + 22;
      var stats = Core.getStats(state, today());
      for (var ai = 0; ai < Content.ACTS.length; ai++) {
        var act = Content.ACTS[ai];
        var list = Content.IDIOMS.filter(function (it) { return it.act === ai; });
        var headY = y;
        var cardsTop = headY + 44;
        var rowsN = Math.ceil(list.length / 2);
        var cardsBottom = cardsTop + rowsN * cardH + (rowsN - 1) * 12;
        sections.push({ act: act, list: list, headY: headY, cardsTop: cardsTop, cardsBottom: cardsBottom });
        y = cardsBottom + 24;
      }
      var contentH = y - 4 + 20;
      var max = Math.max(0, contentH - viewBottom);
      scrollMax[sk] = max;
      s0 = clamp(s0, 0, max);
      scroll[sk] = s0;
      var off = -s0;
      var clip = { top: 0, bottom: viewBottom };
      zone(sk, 0, 0, SW, viewBottom);

      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, SW, viewBottom); ctx.clip();
      drawHomeHeader(ctx, base, off, clip, sk);
      D.text(ctx, '我的锦囊册', 20, titleTop + off + 17, { size: 27, weight: 800, color: COL.ink });
      for (var si = 0; si < subLines.length; si++) {
        D.text(ctx, subLines[si], 20, subTop + off + si * 24 + 12, { size: 14.2, weight: 500, color: COL.body });
      }

      // 总进度卡
      var pcy = pcY + off;
      D.card(ctx, pcX, pcy, pcW, pcH, 22, { fill: '#FFFCF6' });
      var learnedStr = String(stats.learned);
      var lw = D.measure(ctx, learnedStr, 25, 800);
      D.text(ctx, learnedStr, pcX + 16, pcy + 26, { size: 25, weight: 800, color: COL.ink });
      D.text(ctx, ' / ' + stats.total + ' 枚已收下', pcX + 16 + lw, pcy + 28, { size: 14, weight: 700, color: COL.muted });
      D.text(ctx, stats.mastered + ' 枚很熟啦', pcX + pcW - 16, pcy + 19, { size: 12.5, weight: 600, color: COL.muted, align: 'right' });
      D.text(ctx, '累计 ' + stats.stars + ' 颗印章星', pcX + pcW - 16, pcy + 38, { size: 12.5, weight: 600, color: COL.muted, align: 'right' });
      var barX = pcX + 16, barW = pcInnerW, barY = pcBarY + off, barH = 8;
      D.fillRound(ctx, barX, barY, barW, barH, 4, '#EADFCB', null);
      var ratio = stats.total ? clamp(stats.learned / stats.total, 0, 1) : 0;
      if (ratio > 0) {
        var bGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
        bGrad.addColorStop(0, '#F0925F'); bGrad.addColorStop(1, '#D6506A');
        var fw = Math.max(6, barW * ratio);
        D.fillRound(ctx, barX, barY, fw, barH, 4, bGrad, null);
      }
      ctx.save(); ctx.strokeStyle = '#E8DAC5'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(pcX + 16, pcDividerY + off + 0.5); ctx.lineTo(pcX + pcW - 16, pcDividerY + off + 0.5); ctx.stroke(); ctx.restore();
      D.icon(ctx, 'sparkles', pcX + 27, pcNoteTop + off + 13, 16, COL.gold);
      for (var ni = 0; ni < pcNoteLines.length; ni++) {
        D.text(ctx, pcNoteLines[ni], pcX + 44, pcNoteTop + off + ni * 21 + 10.5, { size: 13, weight: 500, color: COL.muted });
      }

      // 三幕
      for (var sIdx = 0; sIdx < sections.length; sIdx++) {
        var sec = sections[sIdx];
        var act2 = sec.act;
        var hY = sec.headY + off;
        D.fillRound(ctx, 20, hY + 1, 34, 34, 13, act2.color, null);
        D.text(ctx, String(act2.index), 37, hY + 18.7, { size: 16, weight: 800, color: '#FFFFFF', align: 'center' });
        D.text(ctx, act2.name, 64, hY + 19, { size: 20, weight: 800, color: COL.ink });
        var learnedAct = sec.list.filter(function (it) { return state.progress && state.progress[it.id]; }).length;
        D.text(ctx, learnedAct + ' / ' + sec.list.length + ' 枚', SW - 20, hY + 19.5, { size: 13.5, weight: 700, color: COL.muted, align: 'right' });
        for (var ci = 0; ci < sec.list.length; ci++) {
          var it = sec.list[ci];
          var col = ci % 2, row = Math.floor(ci / 2);
          var cx = 20 + col * (cardW + 12);
          var cy = sec.cardsTop + off + row * (cardH + 12);
          var p = state.progress && state.progress[it.id];
          var learned = !!p;
          D.fillRound(ctx, cx, cy + 4, cardW, cardH, 20, 'rgba(115,82,42,0.09)', null);
          D.fillRound(ctx, cx, cy + 2, cardW, cardH, 20, COL.border, null);
          D.fillRound(ctx, cx, cy, cardW, cardH, 20, '#FFFCF5', COL.border, 1.1);
          scene(ctx, it.teach.illustration, cx + 10, cy + 10, imgW, imgH, 16);
          if (!learned) {
            ctx.save();
            D.rrPath(ctx, cx + 10, cy + 10, imgW, imgH, 16);
            ctx.fillStyle = 'rgba(248,241,231,0.70)'; ctx.fill();
            ctx.restore();
            D.pill(ctx, cx + cardW / 2, cy + 10 + imgH - 34, '还没学 · 等它登台', {
              size: 11, h: 25, padX: 10, bg: 'rgba(255,251,243,0.96)', border: '#D9C9B4', lw: 1,
              color: COL.muted, align: 'center'
            });
          }
          var wy = cy + 10 + imgH + 22;
          D.text(ctx, it.word, cx + 12, wy, { size: 22, weight: 800, color: learned ? COL.ink : '#928878' });
          D.text(ctx, it.pinyin, cx + 12, wy + 21, { size: 12.2, weight: 600, color: learned ? COL.muted : '#A69C8B', maxWidth: cardW - 24 });
          if (learned) {
            D.stars(ctx, cx + 20, wy + 39, p.level || 0, 5, 13, '#D99B1D', '#E5D8C4');
            reg('album-card-' + it.id, cx, cy, cardW, cardH, 'open-detail', it.id, clip, sk);
          }
        }
      }
      ctx.restore();
      drawBottomNav('album');
    }

    /* ───────────── 已收起锦囊的详情 ───────────── */
    function drawDetailOverlay() {
      zones = [];
      var sk = 'detail';
      var x = idiomOf(overlay.id);
      var p = state.progress[overlay.id];
      var level = p ? (p.level || 1) : 1;
      var sheetTop = H - Math.min(700, H - safeTop - 28);
      var sheetBottom = H - safeBottom;
      fillScrim(0.46);
      reg('detail-backdrop', 0, 0, SW, H, 'close-detail', null, null, null);
      D.fillRound(ctx, 0, sheetTop, SW, H - sheetTop + 40, 26, COL.paper, COL.border, 1);

      var pw = SW - 36, px = 18, imgH = Math.round(pw * 0.54), innerW = pw - 32;
      var rel = 34;
      var kickerRel = rel; rel += 22;
      var titleRel = rel; rel += 32;
      var imgRel = rel; rel += imgH + 22;
      var wordRel = rel; rel += 42;
      var meaningLines = D.wrap(ctx, x.meaning, innerW, 15.2, 500);
      var meaningRel = rel; rel += meaningLines.length * 25 + 12;
      var cueLayout = D.layoutRuns(ctx, [
        { text: '小线索：', bold: true, color: COL.goldDark }, { text: x.cue, color: COL.body }
      ], innerW - 28, 14.2, 24);
      var cueRel = rel;
      var cueH = 12 + cueLayout.height + 12;
      rel += cueH + 14;
      var starsRel = rel; rel += 26 + 16;
      var btnRel = rel; rel += 52 + 14 + safeBottom;
      var contentH = rel;
      var viewH = sheetBottom - sheetTop;
      var max = Math.max(0, contentH - viewH);
      scrollMax[sk] = max;
      var s = clamp(getScroll(sk), 0, max);
      scroll[sk] = s;
      var off = sheetTop - s;
      var clip = { top: sheetTop, bottom: sheetBottom };
      zone(sk, 0, sheetTop, SW, viewH);

      // 顶部小横条
      D.fillRound(ctx, SW / 2 - 21, sheetTop + 10, 42, 4, 2, '#D9C5AA', null);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, sheetTop, SW, viewH); ctx.clip();
      D.text(ctx, '我的锦囊 · 随时回看', 20, off + kickerRel + 8, { size: 12.5, weight: 800, color: COL.coral });
      D.text(ctx, '收好的小锦囊', 20, off + titleRel + 15, { size: 23, weight: 800, color: COL.ink });

      var iy = off + imgRel;
      D.fillRound(ctx, px, iy, pw, imgH, 20, '#FFFDF7', '#EADBC6', 1);
      scene(ctx, x.teach.illustration, px, iy, pw, imgH, 19);
      D.pill(ctx, px + 10, iy + 10, x.teach.chip, {
        size: 11.3, h: 26, padX: 11, bg: 'rgba(255,251,243,0.94)', border: COL.ink, lw: 1,
        color: COL.ink, shadow: true, shadowColor: 'rgba(29,38,58,0.16)'
      });
      var wy = off + wordRel + 20;
      var wSize = 38, wW = D.measure(ctx, x.word, wSize, 800);
      D.text(ctx, x.word, px, wy, { size: wSize, weight: 800, color: COL.ink });
      D.text(ctx, x.pinyin, px + wW + 12, wy + 3, { size: 14.2, weight: 600, color: COL.muted, maxWidth: pw - wW - 12 });
      for (var m = 0; m < meaningLines.length; m++) {
        D.text(ctx, meaningLines[m], px, off + meaningRel + m * 25 + 12.5, { size: 15.2, weight: 500, color: COL.body });
      }
      var cyCue = off + cueRel;
      D.fillRound(ctx, px, cyCue, pw, cueH, 16, '#FFF8EA', '#E8D6B8', 1.1);
      D.drawRuns(ctx, cueLayout, px + 14, cyCue + 12, { weight: 500, color: COL.body });

      var sy = off + starsRel + 13;
      D.stars(ctx, 23, sy, level, 5, 13, '#D99B1D', '#E5D8C4');
      var dueText;
      if (!p || !p.nextDue) dueText = '今天可以再认一次';
      else {
        var dd = Core.diffDays(today(), p.nextDue);
        dueText = dd <= 0 ? '今天可以再认一次' : (dd + ' 天后再认一次');
      }
      D.text(ctx, '印章 ' + level + ' / 5 颗星 · ' + dueText, 108, off + starsRel + 14, { size: 12.8, weight: 600, color: COL.muted, maxWidth: SW - 128 });

      D.button(ctx, 20, off + btnRel, SW - 40, 52, '收好锦囊', {
        variant: 'primary', size: 18, icon: 'check', iconSize: 18, radius: 18
      });
      reg('detail-done', 20, off + btnRel, SW - 40, 52, 'close-detail', null, clip, sk);
      ctx.restore();

      // 固定的关闭按钮
      var cbx = SW - 54, cby = sheetTop + 20;
      D.fillRound(ctx, cbx, cby, 38, 38, 19, '#FBF4E8', '#E2D3BE', 1.1);
      D.icon(ctx, 'close', cbx + 19, cby + 19, 17, COL.ink, 2);
      reg('detail-close', cbx, cby, 38, 38, 'close-detail', null, { top: sheetTop, bottom: sheetBottom }, sk);
    }

    /* ───────────── 家长小门与离场确认 ───────────── */
    function drawGateOverlay() {
      zones = [];
      fillScrim(0.46);
      reg('modal-block', 0, 0, SW, H, 'noop', null, null, null);
      var panelW = SW - 48, px = 24, pad = 20, innerW = panelW - pad * 2;
      var panelH = 362;
      var top = Math.round((H - panelH) / 2 - 12);
      top = clamp(top, safeTop + 42, Math.max(safeTop + 12, H - safeBottom - panelH - 18));
      D.card(ctx, px, top, panelW, panelH, 26, { fill: COL.paper, shadowColor: 'rgba(20,14,8,0.22)' });

      // 右上角关闭
      var cbx = px + panelW - 16 - 36, cby = top + 14;
      D.fillRound(ctx, cbx, cby, 36, 36, 18, '#FBF4E8', '#E2D3BE', 1.1);
      D.icon(ctx, 'close', cbx + 18, cby + 18, 16, COL.ink, 2);
      reg('gate-close', cbx, cby, 36, 36, 'close-gate', null, null, null);

      // 锁头
      D.fillRound(ctx, SW / 2 - 24, top + 32, 48, 48, 24, COL.coralSoft, null);
      D.icon(ctx, 'lock', SW / 2, top + 56, 24, COL.coral, 2);
      D.text(ctx, '这里是大人的小门', SW / 2, top + 104, { size: 22, weight: 800, color: COL.ink, align: 'center' });
      D.text(ctx, '请家长算一算，答对就能进入家长小站。', SW / 2, top + 132, { size: 14, weight: 500, color: COL.body, align: 'center', maxWidth: innerW });
      D.text(ctx, gate.a + ' × ' + gate.b + ' = ?', SW / 2, top + 173, { size: 28, weight: 800, color: COL.ink, align: 'center' });

      var optTop = top + 199;
      var gap = 8;
      var ow = (innerW - gap * 2) / 3;
      var oh = 44;
      var ox0 = px + pad;
      for (var i = 0; i < 6; i++) {
        var col = i % 3, row = Math.floor(i / 3);
        var ox = ox0 + col * (ow + gap);
        var oy = optTop + row * (oh + gap);
        D.fillRound(ctx, ox, oy + 2.5, ow, oh, 14, '#E7DAC7', null);
        D.fillRound(ctx, ox, oy, ow, oh, 14, '#FFFCF5', '#DCCBB4', 1.1);
        D.text(ctx, String(gate.values[i]), ox + ow / 2, oy + oh / 2 + 1, { size: 21, weight: 800, color: COL.ink, align: 'center' });
        reg('gate-opt-' + i, ox, oy, ow, oh, 'gate-answer', gate.values[i], null, null);
      }
      D.text(ctx, '答对后才会打开学习记录、加演与重置。', SW / 2, top + 330, { size: 11.8, weight: 500, color: COL.muted, align: 'center', maxWidth: innerW });
    }

    function drawExitOverlay() {
      zones = [];
      fillScrim(0.48);
      reg('modal-block', 0, 0, SW, H, 'noop', null, null, null);
      var cardW = SW - 56, cx = 28, cardH = 282;
      var top = Math.round(H * 0.35);
      top = clamp(top, safeTop + 70, Math.max(safeTop + 20, H - safeBottom - cardH - 30));

      D.card(ctx, cx, top, cardW, cardH, 26, { fill: COL.paper, shadowColor: 'rgba(20,14,8,0.22)' });
      D.fillRound(ctx, SW / 2 - 25, top + 24, 50, 50, 25, COL.coralSoft, null);
      D.icon(ctx, 'theater', SW / 2, top + 49, 26, COL.coral, 2);
      D.text(ctx, '这一场先演到这儿？', SW / 2, top + 100, { size: 22, weight: 800, color: COL.ink, align: 'center' });
      var sub = '还没收下今天的印章，中途离开不会记入这次学习记录。下次可以从头再来。';
      var lines = D.wrap(ctx, sub, cardW - 44, 14, 500);
      var subTop = top + 122;
      for (var i = 0; i < lines.length; i++) {
        D.text(ctx, lines[i], SW / 2, subTop + i * 24 + 12, { size: 14, weight: 500, color: COL.body, align: 'center' });
      }

      var bw = (cardW - 40 - 10) / 2;
      var by = top + 214;
      D.button(ctx, cx + 20, by, bw, 48, '先离开', { variant: 'paper', size: 16, radius: 16 });
      D.button(ctx, cx + 20 + bw + 10, by, bw, 48, '继续演', { variant: 'primary', size: 16, radius: 16 });
      reg('exit-confirm', cx + 20, by, bw, 48, 'exit-confirm', null, null, null);
      reg('exit-cancel', cx + 20 + bw + 10, by, bw, 48, 'exit-cancel', null, null, null);
    }

    function drawToast() {
      if (!toast) return;
      if (Date.now() >= toast.until) { toast = null; return; }
      var maxW = SW - 36;
      var size = D.fitSize(ctx, toast.text, maxW - 34, 14, 11.5, 600);
      var tw = D.measure(ctx, toast.text, size, 600);
      var w = Math.min(SW - 24, tw + 36);
      var h = 40;
      var x = (SW - w) / 2;
      var y = H - safeBottom - 96;
      D.fillRound(ctx, x, y + 3, w, h, 20, 'rgba(16,22,36,0.24)', null);
      D.fillRound(ctx, x, y, w, h, 20, 'rgba(31,42,68,0.97)', null);
      D.text(ctx, toast.text, SW / 2, y + h / 2 + 0.5, { size: size, weight: 600, color: '#FFFFFF', align: 'center', maxWidth: w - 24 });
    }

    /* ───────────── 启动与测试接口 ───────────── */
    function start() {
      if (started) return;
      started = true;
      resizeCanvas();
      if (audio && typeof audio.setEnabled === 'function') audio.setEnabled(!!(state.settings && state.settings.sound !== false));
      if (!state.welcomed) screen = 'welcome';
      else if (!prefs.guide || !GUIDE[prefs.guide]) screen = 'guide';
      else screen = 'home';
      overlay = null;
      bindEvents();
      render();
    }

    function currentOptions() {
      if (!session) return [];
      var x = idiomOf(session.idiomId);
      if (!x) return [];
      var q = session.stage === 'review' ? x.review : (session.stage === 'quiz' ? x.quiz : null);
      return q ? q.options.slice() : [];
    }

    function getTargets() {
      return targets.map(function (t) {
        return { id: t.id, x: Math.round((stageX + t.x + t.w / 2) * 10) / 10, y: Math.round((t.y + t.h / 2) * 10) / 10, w: t.w, h: t.h, action: t.action };
      });
    }

    function getDebug() {
      var effectiveLevel = null;
      if (session) {
        if (session.type === 'new') effectiveLevel = state.progress && state.progress[session.idiomId] ? state.progress[session.idiomId].level : 1;
        else if (session.preview && session.preview.level) effectiveLevel = session.preview.level;
        else if (state.progress && state.progress[session.idiomId]) effectiveLevel = state.progress[session.idiomId].level;
      }
      return {
        screen: screen,
        overlay: overlay ? overlay.type : null,
        stage: session ? session.stage : null,
        type: session ? session.type : null,
        idiomId: session ? session.idiomId : null,
        feedback: session && session.feedback ? { correct: !!session.feedback.correct, optionId: session.feedback.optionId } : null,
        guide: prefs.guide || null,
        welcomed: !!state.welcomed,
        options: currentOptions(),
        gate: gate ? { a: gate.a, b: gate.b, answer: gate.answer, values: gate.values.slice() } : null,
        resetArmed: !!(resetArmedUntil && Date.now() < resetArmedUntil),
        sayTimerActive: !!(sayTimer.until && Date.now() < sayTimer.until),
        state: plain(state),
        scroll: plain(scroll),
        scrollMax: plain(scrollMax),
        targets: getTargets(),
        lastTapTarget: lastTapTarget,
        lastError: lastError,
        toastText: toast && Date.now() < toast.until ? toast.text : null,
        today: today(),
        level: effectiveLevel,
        soundEnabled: !!(state.settings && state.settings.sound !== false)
      };
    }

    /* ───────────── 家长 / 老师小站 ───────────── */
    function drawParentOverlay() {
      zones = [];
      var sk = 'parent';
      fillScrim(0.50);
      reg('parent-backdrop', 0, 0, SW, H, 'close-parent', null, null, null);

      var sheetTop = Math.max(safeTop + 20, 36);
      var sheetBottom = H - safeBottom;
      var viewH = sheetBottom - sheetTop;
      var pw = SW - 40, px = 20;
      var info = Core.getHomeInfo(state, today());
      var stats = Core.getStats(state, today());
      var g = guide();

      D.fillRound(ctx, 0, sheetTop, SW, H - sheetTop + 40, 26, COL.paper, COL.border, 1);
      D.fillRound(ctx, SW / 2 - 21, sheetTop + 10, 42, 4, 2, '#D9C5AA', null);

      // 先算版面高度，再做滚动裁剪。
      var subText = '给' + g.name + '的大人：少一点考问，多一点一起想，陪他把成语用进生活里。';
      var subLines = D.wrap(ctx, subText, pw, 13.8, 500);
      var summaryText = '今天已演 ' + info.dailyUsed + ' / ' + info.dailyLimit + ' 场 · 到期复习 ' + info.dueCount + ' 个 · 已学 ' + stats.learned + ' / ' + stats.total;
      var advice = [
        { lead: '每天 2 场就够。', rest: '每场约 6–8 分钟；孩子说“还想演”时，也先收工，把期待留给明天。' },
        { lead: '选错时别急着报答案。', rest: '问一句“你从画面哪里看出来的？”，再让他点“再选一次”；第一次没选对，复习间隔会自动缩短。' },
        { lead: '关屏后请他说一句、做一个动作。', rest: '每场最后的“说一说”比多刷两题更有用；不比较、不贴标签、不用奖品换分数。' }
      ];
      var resetNote = '只清空这台设备上的学习记录与加演；搭档和声音设置会保留。';
      var boundary = '这是亲子共玩的补充，不替代系统的识字与阅读教学。本原型不登录、不上传、无广告、无内购、无聊天；学习记录只保存在本机，可随时清空。正式发布前还需按微信规范完成适龄提示、隐私保护指引与未成年人保护配置。';
      var resetNoteLines = D.wrap(ctx, resetNote, pw, 12.2, 500);
      var boundaryLines = D.wrap(ctx, boundary, pw, 12.2, 500);
      var adviceLayouts = [];
      for (var ai = 0; ai < advice.length; ai++) {
        adviceLayouts.push(D.layoutRuns(ctx, [
          { text: advice[ai].lead, bold: true, color: COL.ink },
          { text: advice[ai].rest, color: COL.body }
        ], pw - 40, 14.2, 25));
      }
      var rel = 32;
      var kickerRel = rel; rel += 19;
      var titleRel = rel; rel += 34;
      var subRel = rel; rel += subLines.length * 22 + 12;
      var pillRel = rel; rel += 36 + 12;
      var gridRel = rel; rel += 72 + 18;
      var adviceHeadRel = rel; rel += 30;
      var adviceRels = [];
      for (var a2 = 0; a2 < adviceLayouts.length; a2++) {
        adviceRels.push(rel);
        rel += adviceLayouts[a2].height + 12;
      }
      rel += 4;
      var rowsHeadRel = rel; rel += 30;
      var rowsRel = rel; rel += Content.IDIOMS.length * 46 - 6 + 16;
      var extraRel = rel; rel += 48 + 8;
      var resetRel = rel; rel += 48 + 7;
      var resetNoteRel = rel; rel += resetNoteLines.length * 18 + 12;
      var boundaryRel = rel; rel += boundaryLines.length * 18 + 20 + safeBottom;
      var contentH = rel + 14;
      var max = Math.max(0, contentH - viewH);
      scrollMax[sk] = max;
      var s = clamp(getScroll(sk), 0, max);
      scroll[sk] = s;
      var off = sheetTop + 22 - s;
      var clip = { top: sheetTop + 1, bottom: sheetBottom };
      zone(sk, 0, sheetTop, SW, viewH);

      ctx.save();
      ctx.beginPath(); ctx.rect(0, sheetTop, SW, viewH); ctx.clip();

      D.text(ctx, '家长 / 老师小站', px, off + kickerRel + 8, { size: 12.6, weight: 800, color: COL.coral });
      D.text(ctx, '今天的陪演小结', px, off + titleRel + 16, { size: 25, weight: 800, color: COL.ink });
      for (var sl = 0; sl < subLines.length; sl++) {
        D.text(ctx, subLines[sl], px, off + subRel + sl * 22 + 11, { size: 13.8, weight: 500, color: COL.body, maxWidth: pw - 38 });
      }

      // 今天的进度摘要
      var sy = off + pillRel;
      D.fillRound(ctx, px, sy, pw, 36, 14, '#E4F3EF', null);
      D.icon(ctx, 'clock', px + 20, sy + 18, 16, COL.tealDark, 2);
      var sumW = pw - 44;
      var sumSize = D.fitSize(ctx, summaryText, sumW, 12.8, 10.4, 700);
      D.text(ctx, summaryText, px + 36, sy + 18.3, { size: sumSize, weight: 700, color: COL.tealDark, maxWidth: sumW });

      // 四个统计盒
      var gy = off + gridRel;
      var gap = 8;
      var bw = (pw - gap * 3) / 4;
      var nums = [stats.learned + '/' + stats.total, String(stats.mastered), String(info.dueCount), String(stats.stars)];
      var labels = ['已学成语', '很熟（4 星+）', '到期复习', '印章星总数'];
      for (var bi = 0; bi < 4; bi++) {
        var bx = px + bi * (bw + gap);
        D.fillRound(ctx, bx, gy, bw, 72, 17, '#FFF9EF', '#EADFCB', 1.1);
        D.text(ctx, nums[bi], bx + bw / 2, gy + 27, { size: 23, weight: 800, color: COL.ink, align: 'center' });
        var labSize = D.fitSize(ctx, labels[bi], bw - 8, 11.3, 9.4, 600);
        D.text(ctx, labels[bi], bx + bw / 2, gy + 53, { size: labSize, weight: 600, color: COL.muted, align: 'center', maxWidth: bw - 6 });
      }

      D.text(ctx, '怎么陪，才更有用？', px, off + adviceHeadRel + 13, { size: 18.2, weight: 800, color: COL.ink });
      var dotColors = ['#FBE3DA', '#DCEFEB', '#F9E8C5'];
      var numColors = ['#B84632', '#175E56', '#7A4E0D'];
      for (var ad = 0; ad < advice.length; ad++) {
        var ay = off + adviceRels[ad];
        D.fillRound(ctx, px + 1, ay + 2, 24, 24, 12, dotColors[ad], null);
        D.text(ctx, String(ad + 1), px + 13, ay + 14.3, { size: 12.5, weight: 800, color: numColors[ad], align: 'center' });
        D.drawRuns(ctx, adviceLayouts[ad], px + 35, ay, { weight: 500, color: COL.body });
      }

      D.text(ctx, '九枚锦囊的印章', px, off + rowsHeadRel + 13, { size: 18.2, weight: 800, color: COL.ink });
      for (var ri = 0; ri < Content.IDIOMS.length; ri++) {
        var it = Content.IDIOMS[ri];
        var p = state.progress && state.progress[it.id];
        var ry = off + rowsRel + ri * 46;
        D.fillRound(ctx, px, ry, pw, 40, 12, '#FFF9EF', '#EADFCB', 1.1);
        D.text(ctx, it.word, px + 12, ry + 20.5, { size: 14.5, weight: 800, color: p ? COL.ink : '#8E8374' });
        var sx = px + 12 + Math.max(66, D.measure(ctx, it.word, 14.5, 800) + 20);
        D.stars(ctx, sx, ry + 20, p ? (p.level || 0) : 0, 5, 12.6, '#D99B1D', '#E5D8C4');
        var stateText;
        if (!p) stateText = '还没学';
        else if (p.nextDue <= today()) stateText = '今天复习';
        else stateText = Core.diffDays(today(), p.nextDue) + ' 天后复习';
        var stSize = D.fitSize(ctx, stateText, 88, 12.4, 10.5, 600);
        D.text(ctx, stateText, px + pw - 12, ry + 20.5, { size: stSize, weight: 600, color: COL.muted, align: 'right' });
      }

      // 加演与重置
      var ey = off + extraRel;
      if (info.canExtra) {
        D.button(ctx, px, ey, pw, 48, '加演一场', { variant: 'soft', size: 16, icon: 'plus', iconSize: 17, radius: 16 });
        reg('parent-extra', px, ey, pw, 48, 'parent-extra', null, clip, sk);
      } else {
        D.button(ctx, px, ey, pw, 48, '今天没有可加演的内容啦', { variant: 'disabled', size: 15.5, icon: 'check', iconSize: 17, radius: 16, disabled: true });
      }
      var rry = off + resetRel;
      var armed = resetArmedUntil && Date.now() < resetArmedUntil;
      D.button(ctx, px, rry, pw, 48, armed ? '再点一次，确认清空' : '重置学习记录', {
        variant: armed ? 'warn' : 'paper', size: 15.5, icon: 'refresh', iconSize: 17, radius: 16
      });
      reg('parent-reset-arm', px, rry, pw, 48, 'parent-reset-arm', null, clip, sk);
      for (var rl = 0; rl < resetNoteLines.length; rl++) {
        D.text(ctx, resetNoteLines[rl], px + 2, off + resetNoteRel + rl * 18 + 8.5, { size: 12.2, weight: 500, color: COL.muted });
      }
      for (var bl = 0; bl < boundaryLines.length; bl++) {
        D.text(ctx, boundaryLines[bl], px, off + boundaryRel + bl * 18 + 9, { size: 12.2, weight: 500, color: COL.muted });
      }
      ctx.restore();

      // 固定的关闭按钮
      var cbx = SW - 54, cby = sheetTop + 16;
      D.fillRound(ctx, cbx, cby, 38, 38, 19, '#FBF4E8', '#E2D3BE', 1.1);
      D.icon(ctx, 'close', cbx + 19, cby + 19, 17, COL.ink, 2);
      reg('parent-close', cbx, cby, 38, 38, 'close-gate', null, { top: sheetTop, bottom: sheetBottom }, sk);
    }

    return {
      start: start,
      render: render,
      handleTap: handleTap,
      ensureTarget: ensureTarget,
      getTargets: getTargets,
      getDebug: getDebug,
      resize: function () { win = readWindowInfo(); resizeCanvas(); render(); }
    };
  }

  module.exports = { createGame: createGame };
}());
