// 原生微信小游戏运行时启动：获取全屏 Canvas，创建游戏并挂上触摸事件。
var createGame = require('./game.js').createGame;

var canvas = wx.createCanvas();
var game = createGame({ wx: wx, canvas: canvas });
game.start();

// 仅测试兼容层会提供这个函数；微信运行时没有该属性，不产生任何行为。
if (typeof wx.__cykExpose === 'function') wx.__cykExpose(game);
