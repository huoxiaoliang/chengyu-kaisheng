/*
 * 成语开演啦 · 轻量声音层
 * 只用 Web Audio 合成轻柔提示音，不加载任何音频文件；朗读使用浏览器自带语音。
 */
(function (root) {
  'use strict';
  root.CYK = root.CYK || {};

  var enabled = true;
  var ctx = null;
  var speaking = false;
  var speechSupported = typeof root.speechSynthesis !== 'undefined' && typeof root.SpeechSynthesisUtterance !== 'undefined';

  function ensureContext() {
    if (!enabled) return null;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      try { ctx = new AC(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') {
      try { ctx.resume(); } catch (e) { /* ignore */ }
    }
    return ctx;
  }

  function tone(freq, startOffset, duration, volume, type) {
    var c = ensureContext();
    if (!c) return;
    var osc = c.createOscillator();
    var gain = c.createGain();
    var t0 = c.currentTime + startOffset;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  function click() {
    if (!enabled) return;
    tone(660, 0, 0.07, 0.025, 'sine');
  }

  function correct() {
    if (!enabled) return;
    tone(523.25, 0.00, 0.16, 0.05, 'sine');
    tone(659.25, 0.09, 0.18, 0.055, 'sine');
    tone(783.99, 0.18, 0.30, 0.06, 'sine');
  }

  function retry() {
    if (!enabled) return;
    tone(392, 0.00, 0.14, 0.035, 'sine');
    tone(329.63, 0.11, 0.20, 0.035, 'sine');
  }

  function success() {
    if (!enabled) return;
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) {
      tone(notes[i], i * 0.105, i === notes.length - 1 ? 0.5 : 0.2, 0.055, 'sine');
    }
    tone(783.99, 0.42, 0.45, 0.028, 'triangle');
  }

  function stopSpeak() {
    if (speechSupported) {
      try { root.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    }
    speaking = false;
  }

  function speak(text, onEnd) {
    if (!enabled) return { ok: false, reason: 'muted' };
    if (!speechSupported) return { ok: false, reason: 'unsupported' };
    try {
      root.speechSynthesis.cancel();
      var u = new root.SpeechSynthesisUtterance(String(text || ''));
      u.lang = 'zh-CN';
      u.rate = 0.88;
      u.pitch = 1.06;
      u.volume = 1;
      speaking = true;
      u.onend = function () { speaking = false; if (typeof onEnd === 'function') onEnd('end'); };
      u.onerror = function () { speaking = false; if (typeof onEnd === 'function') onEnd('error'); };
      root.speechSynthesis.speak(u);
      return { ok: true };
    } catch (e) {
      speaking = false;
      return { ok: false, reason: 'error' };
    }
  }

  root.CYK.Audio = {
    setEnabled: function (next) {
      enabled = !!next;
      if (!enabled) stopSpeak();
    },
    isEnabled: function () { return enabled; },
    click: click,
    correct: correct,
    retry: retry,
    success: success,
    speak: speak,
    stopSpeak: stopSpeak,
    isSpeechSupported: function () { return speechSupported; }
  };
}(typeof globalThis !== 'undefined' ? globalThis : this));
