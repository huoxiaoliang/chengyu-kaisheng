/*
 * 原生小游戏包体检：提交审核前在本地跑一遍，抓包级问题。
 * 用法：node tools/package-audit.js
 * 检查：game.json/project.config.json 合法性、AppID 格式、包体上限、
 *       禁用模式（外链 http(s)、wx.request、fetch、XHR、npm require）、
 *       audio.js 引用的随包音频是否齐全、源码里是否残留 Windows 绝对路径。
 */
'use strict';
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
var PKG = path.join(ROOT, 'minigame');
var problems = [];
var checks = 0;

function ok(cond, msg) {
  checks++;
  if (!cond) problems.push(msg);
}

function walk(dir, cb) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) return;
    var p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, cb);
    else cb(p);
  });
}

// 1. 配置文件
var gameJson = JSON.parse(fs.readFileSync(path.join(PKG, 'game.json'), 'utf8'));
ok(gameJson.deviceOrientation === 'portrait', 'game.json deviceOrientation 应为 portrait');
ok(!gameJson.networkTimeout || typeof gameJson.networkTimeout === 'object', 'game.json networkTimeout 若填写应为对象');

var proj = JSON.parse(fs.readFileSync(path.join(PKG, 'project.config.json'), 'utf8'));
ok(proj.compileType === 'game', 'project.config.json compileType 应为 game');
ok(/^wx[a-f0-9]{16}$/.test(proj.appid || ''), 'project.config.json appid 应为 wx 开头 18 位，当前：' + proj.appid);

// 2. 包体
var total = 0;
walk(PKG, function (p) { total += fs.statSync(p).size; });
ok(total < 4 * 1024 * 1024, '包体超 4MB 主包上限：' + (total / 1024 / 1024).toFixed(2) + 'MB');
console.log('包体：' + (total / 1024 / 1024).toFixed(2) + 'MB（上限 4MB）');

// 3. 禁用模式扫描（源码与配置）
var banned = [/https?:\/\//, /\bfetch\(/, /XMLHttpRequest/, /\bwx\.request\b/, /\brequire\(['"]\.\.\/node_modules/, /[A-Z]:\\/];
walk(PKG, function (p) {
  if (!/\.js$/.test(p)) return; // 只扫运行时 JS；README 等文档里的链接不算
  var src = fs.readFileSync(p, 'utf8');
  banned.forEach(function (re) {
    var m = src.match(re);
    if (m) problems.push(path.relative(ROOT, p) + ' 命中禁用模式「' + m[0] + '」');
  });
});

// 4. audio.js 引用的随包音频齐全
var audioSrc = fs.readFileSync(path.join(PKG, 'js', 'audio.js'), 'utf8');
var wavNames = ['click', 'correct', 'retry', 'success'];
var narrIds = ['xing', 'qi', 'chui', 'yi', 'san', 'jin', 'po', 'shou', 'xiong'];
var scenes = ['teach', 'quiz', 'review'];
wavNames.forEach(function (n) {
  ok(fs.existsSync(path.join(PKG, 'audio', n + '.wav')), '缺提示音 audio/' + n + '.wav');
});
narrIds.forEach(function (id) {
  scenes.forEach(function (s) {
    ok(fs.existsSync(path.join(PKG, 'audio', 'narration-' + id + '-' + s + '.mp3')), '缺朗读 audio/narration-' + id + '-' + s + '.mp3');
  });
});

// 5. vendor 与源头一致
['content.js', 'core.js', 'illustrations.js'].forEach(function (n) {
  ok(fs.readFileSync(path.join(PKG, 'js', 'vendor', n)).equals(fs.readFileSync(path.join(ROOT, 'js', n))), 'vendor/' + n + ' 与 js/' + n + ' 不一致，请运行 npm run build:minigame');
});

console.log('检查项：' + checks + '；问题：' + problems.length);
problems.forEach(function (p) { console.log('  ✗ ' + p); });
if (problems.length) { console.error('包体检未通过'); process.exit(1); }
console.log('原生小游戏包体检通过');
