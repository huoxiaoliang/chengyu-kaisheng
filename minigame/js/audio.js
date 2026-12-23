/*
 * 原生小游戏提示音：只播放随包自带的 4 个短 WAV，不访问网络、不申请麦克风。
 * 本版本不包含语音朗读或语音识别；相关按钮不出现，避免给孩子“点了没反应”的假入口。
 */
module.exports = function createAudio(wx) {
  var enabled = true;
  var cache = {};
  var played = [];

  function get(name) {
    if (!wx || typeof wx.createInnerAudioContext !== 'function') return null;
    if (!cache[name]) {
      var ctx = wx.createInnerAudioContext();
      ctx.src = 'audio/' + name + '.wav';
      ctx.volume = 0.62;
      if (typeof ctx.onError === 'function') ctx.onError(function () { /* 设备静音或音频不可用时不影响游戏 */ });
      cache[name] = ctx;
    }
    return cache[name];
  }

  function play(name) {
    if (!enabled) return;
    played.push(name);
    var ctx = get(name);
    if (!ctx) return;
    try {
      if (typeof ctx.stop === 'function') ctx.stop();
      if (typeof ctx.seek === 'function') ctx.seek(0);
      ctx.play();
    } catch (err) { /* 忽略音频播放异常 */ }
  }

  return {
    setEnabled: function (next) { enabled = !!next; },
    isEnabled: function () { return enabled; },
    click: function () { play('click'); },
    correct: function () { play('correct'); },
    retry: function () { play('retry'); },
    success: function () { play('success'); },
    _played: played
  };
};
