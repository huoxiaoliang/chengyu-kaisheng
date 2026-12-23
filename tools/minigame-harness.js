/*
 * 成语开演啦 · 原生小游戏浏览器兼容层（仅开发验收用）
 *
 * 这里不重写任何游戏逻辑：用最小的 wx 兼容对象 + CommonJS 载入器，
 * 把 minigame/game.js 指向的真实原生代码原样执行，让 Playwright 用真实指针事件点按画布。
 */
(function () {
  'use strict';

  var qs = new URLSearchParams(location.search);
  var W = Math.max(320, Math.min(520, Number(qs.get('w')) || 390));
  var H = Math.max(560, Math.min(960, Number(qs.get('h')) || 844));
  var DPR = window.devicePixelRatio || 1;
  var PREFIX = 'cyk_mg_store::';
  var stage = document.getElementById('stage');
  var canvas = null;
  var listeners = { start: [], move: [], end: [], cancel: [], resize: [] };
  var audioPlays = [];
  var down = false;
  var lastPoint = null;

  function localPoint(e) {
    var r = canvas.getBoundingClientRect();
    return {
      clientX: Math.max(0, Math.min(W, e.clientX - r.left)),
      clientY: Math.max(0, Math.min(H, e.clientY - r.top))
    };
  }
  function emit(kind, touches, changed) {
    var list = listeners[kind] || [];
    var ev = { touches: touches || [], changedTouches: changed || [] };
    for (var i = 0; i < list.length; i++) {
      try { list[i](ev); } catch (err) { setTimeout(function () { throw err; }, 0); }
    }
  }
  function attachPointer() {
    canvas.addEventListener('pointerdown', function (e) {
      if (down) return;
      down = true;
      lastPoint = localPoint(e);
      try { if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId); } catch (ignored) {}
      emit('start', [lastPoint], [lastPoint]);
      e.preventDefault();
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      lastPoint = localPoint(e);
      emit('move', [lastPoint], [lastPoint]);
      e.preventDefault();
    });
    window.addEventListener('pointerup', function (e) {
      if (!down) return;
      down = false;
      lastPoint = localPoint(e);
      emit('end', [], [lastPoint]);
      e.preventDefault();
    });
    window.addEventListener('pointercancel', function () {
      if (!down) return;
      down = false;
      emit('cancel', [], []);
    });
  }
  function fakeAudio() {
    var audio = {
      src: '', volume: 1, _onError: null,
      play: function () { if (audio.src) audioPlays.push(audio.src); },
      stop: function () {}, seek: function () {}, pause: function () {},
      onError: function (fn) { audio._onError = fn; }
    };
    return audio;
  }

  var wx = {
    getWindowInfo: function () {
      return {
        windowWidth: W, windowHeight: H, pixelRatio: DPR,
        safeArea: { left: 0, top: 0, right: W, bottom: H, width: W, height: H }
      };
    },
    getSystemInfoSync: function () { return wx.getWindowInfo(); },
    createCanvas: function () {
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'game-canvas';
        canvas.setAttribute('role', 'application');
        canvas.setAttribute('aria-label', '成语开演啦小游戏画布');
        canvas.style.width = W + 'px';
        canvas.style.height = H + 'px';
        stage.appendChild(canvas);
        attachPointer();
      }
      return canvas;
    },
    getStorageSync: function (key) {
      var raw = localStorage.getItem(PREFIX + key);
      if (raw === null) return '';
      try { return JSON.parse(raw); } catch (err) { return raw; }
    },
    setStorageSync: function (key, value) {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    },
    removeStorageSync: function (key) { localStorage.removeItem(PREFIX + key); },
    onTouchStart: function (fn) { listeners.start.push(fn); },
    onTouchMove: function (fn) { listeners.move.push(fn); },
    onTouchEnd: function (fn) { listeners.end.push(fn); },
    onTouchCancel: function (fn) { listeners.cancel.push(fn); },
    onWindowResize: function (fn) { listeners.resize.push(fn); },
    createInnerAudioContext: function () { return fakeAudio(); },
    __cykExpose: function (game) { window.__CYK_MG__ = game; window.__CYK_MG_READY__ = true; }
  };
  window.wx = wx;
  window.__CYK_HARNESS__ = {
    width: W, height: H, dpr: DPR,
    storePrefix: PREFIX,
    audioPlays: audioPlays
  };

  var cache = Object.create(null);
  function normalize(baseDir, req) {
    var parts = baseDir ? baseDir.split('/').filter(Boolean) : [];
    String(req).replace(/\\/g, '/').split('/').forEach(function (seg) {
      if (!seg || seg === '.') return;
      if (seg === '..') parts.pop();
      else parts.push(seg);
    });
    var p = parts.join('/');
    if (!/\.js$/.test(p)) p += '.js';
    return p;
  }
  function loadModule(file) {
    if (cache[file]) return cache[file].exports;
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/' + file, false);
    xhr.send(null);
    if (xhr.status < 200 || xhr.status >= 300) throw new Error('无法载入模块 ' + file + '（HTTP ' + xhr.status + '）');
    var module = { exports: {} };
    cache[file] = module;
    var baseDir = file.indexOf('/') >= 0 ? file.slice(0, file.lastIndexOf('/')) : '';
    function localRequire(req) { return loadModule(normalize(baseDir, req)); }
    var factory;
    try {
      factory = new Function('require', 'module', 'exports', 'wx', xhr.responseText + '\n//# sourceURL=/' + file);
    } catch (err) {
      throw new Error('解析模块失败 ' + file + '：' + (err && err.message ? err.message : err));
    }
    factory(localRequire, module, module.exports, wx);
    return module.exports;
  }
  try {
    loadModule('minigame/game.js');
  } catch (err) {
    window.__CYK_MG_ERROR__ = String(err && err.stack ? err.stack : err);
    var pre = document.createElement('pre');
    pre.style.cssText = 'position:fixed;left:12px;top:12px;right:12px;z-index:99;max-height:90vh;overflow:auto;background:#fff;padding:14px;border:2px solid #c22;white-space:pre-wrap;font:13px/1.6 monospace;';
    pre.textContent = '原生小游戏载入失败：\n' + window.__CYK_MG_ERROR__;
    document.body.appendChild(pre);
  }
}());
