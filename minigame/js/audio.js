/*
 * 原生小游戏音频：4 个短提示音（WAV）+ 27 段离线朗读旁白（MP3，随包内置），不访问网络、不申请麦克风。
 * 朗读为预录打包音频（edge-tts 神经语音合成一次、随包内置，无实时语音合成）；
 * 点击各场景的「听一遍」按钮播放 narration-{成语id}-{teach|quiz|review}.mp3。
 */
module.exports = function createAudio(wx) {
  var enabled = true;
  var cache = {};
  var played = [];

  function get(name, ext) {
    if (!wx || typeof wx.createInnerAudioContext !== 'function') return null;
    var key = name + '.' + ext;
    if (!cache[key]) {
      var ctx = wx.createInnerAudioContext();
      ctx.src = 'audio/' + name + '.' + ext;
      ctx.volume = 0.62;
      if (typeof ctx.onError === 'function') ctx.onError(function () { /* 设备静音或音频不可用时不影响游戏 */ });
      cache[key] = ctx;
    }
    return cache[key];
  }

  function play(name, ext) {
    if (!enabled) return;
    played.push(name + '.' + ext);
    var ctx = get(name, ext);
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
    click: function () { play('click', 'wav'); },
    correct: function () { play('correct', 'wav'); },
    retry: function () { play('retry', 'wav'); },
    success: function () { play('success', 'wav'); },
    narration: function (idiomId, scene) { play('narration-' + idiomId + '-' + scene, 'mp3'); },
    _played: played
  };
};
