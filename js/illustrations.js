/*
 * 成语开演啦 · 原创矢量场景（27 个）
 * 所有画面均在 100 × 54 的逻辑坐标中绘制；不包含文字、外部图片或网络请求。
 * 可单独用于预览册，也由微信/浏览器共用的界面层调用。
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.CYK = root.CYK || {};
    root.CYK.Illustrations = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VW = 100;
  var VH = 54;
  var INK = '#26354A';
  var CREAM = '#FFF8EC';
  var WHITE = '#FFFFFF';
  var SKIN = '#F4C5A3';
  var SKIN2 = '#E2A681';
  var BLUSH = '#F19C96';
  var HAIR = '#30354D';
  var RED = '#E5654E';
  var ORANGE = '#F2A154';
  var YELLOW = '#F4C95D';
  var TEAL = '#2F9288';
  var MINT = '#A8DADC';
  var SKY = '#CDEBFA';
  var BLUE = '#4F7CAC';
  var PINK = '#F3A5B8';
  var PURPLE = '#8C72D6';
  var GREEN = '#72B77D';
  var DARK_GREEN = '#3F8464';
  var WOOD = '#B9875D';
  var WOOD2 = '#9A6C48';

  // ---------- 基础绘图 ----------

  function rrPath(ctx, x, y, w, h, r) {
    var radius = Math.max(0, Math.min(r == null ? 0 : r, Math.abs(w) / 2, Math.abs(h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  // fill: 颜色 | null；stroke: undefined 用默认墨线，null 不描边。
  function rr(ctx, x, y, w, h, r, fill, stroke, lw) {
    rrPath(ctx, x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke !== null) {
      ctx.strokeStyle = stroke || INK;
      ctx.lineWidth = lw == null ? 0.5 : lw;
      ctx.stroke();
    }
  }

  function circ(ctx, cx, cy, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(0, r), 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke !== null) {
      ctx.strokeStyle = stroke || INK;
      ctx.lineWidth = lw == null ? 0.5 : lw;
      ctx.stroke();
    }
  }

  function oval(ctx, cx, cy, rx, ry, fill, stroke, lw) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke !== null) {
      ctx.strokeStyle = stroke || INK;
      ctx.lineWidth = lw == null ? 0.5 : lw;
      ctx.stroke();
    }
  }

  function poly(ctx, pts, fill, stroke, lw) {
    ctx.beginPath();
    pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw == null ? 0.5 : lw;
      ctx.stroke();
    }
  }

  function ln(ctx, pts, color, lw) {
    ctx.beginPath();
    pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
    ctx.strokeStyle = color || INK;
    ctx.lineWidth = lw == null ? 0.5 : lw;
    ctx.stroke();
  }

  function quad(ctx, x0, y0, cx, cy, x1, y1, color, lw) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.strokeStyle = color || INK;
    ctx.lineWidth = lw == null ? 0.5 : lw;
    ctx.stroke();
  }

  function dot(ctx, x, y, r, color) {
    circ(ctx, x, y, r, color, null);
  }

  // 场景内部用当前画布绘制背景与地面；draw() 会在调用场景前设置 activeCtx。
  var activeCtx = null;

  function bg(fill) {
    activeCtx.fillStyle = fill;
    activeCtx.fillRect(0, 0, VW, VH);
  }

  function ground(y, fill) {
    activeCtx.fillStyle = fill;
    activeCtx.fillRect(0, y, VW, VH - y);
  }

  function cloud(ctx, x, y, s, fill) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    circ(ctx, -4.2, 0.6, 3.1, fill || WHITE, null);
    circ(ctx, 0, -0.8, 4.2, fill || WHITE, null);
    circ(ctx, 4.3, 0.7, 3.0, fill || WHITE, null);
    rr(ctx, -5.7, 0.3, 11.5, 3.4, 1.7, fill || WHITE, null);
    ctx.restore();
  }

  function sun(ctx, x, y, r, fill, ring) {
    if (ring) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      circ(ctx, x, y, r * 1.8, fill || '#FFD15C', null);
      ctx.restore();
    }
    circ(ctx, x, y, r, fill || '#FFD15C', null);
  }

  function sparkle(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
    ctx.closePath();
    ctx.fillStyle = color || YELLOW;
    ctx.fill();
  }

  function star(ctx, cx, cy, r, fill, stroke, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      var rad = i % 2 === 0 ? r : r * 0.45;
      var px = Math.cos(ang) * rad;
      var py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill || YELLOW;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 0.5; ctx.stroke(); }
    ctx.restore();
  }

  function heart(ctx, cx, cy, s, fill) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 2.9);
    ctx.bezierCurveTo(-4.6, -0.4, -3.2, -4.2, -1.1, -3.4);
    ctx.bezierCurveTo(-0.4, -3.2, 0, -2.6, 0, -2.2);
    ctx.bezierCurveTo(0, -2.6, 0.4, -3.2, 1.1, -3.4);
    ctx.bezierCurveTo(3.2, -4.2, 4.6, -0.4, 0, 2.9);
    ctx.closePath();
    ctx.fillStyle = fill || RED;
    ctx.fill();
    ctx.restore();
  }

  function note(ctx, x, y, s, fill, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.rotate(-0.15);
    var c = color || INK;
    oval(ctx, -1.4, 2.2, 2.1, 1.5, fill || PURPLE, c, 0.45);
    ln(ctx, [[0.4, 2.0], [0.4, -3.6], [4.2, -2.2], [4.2, 1.4]], c, 0.9);
    oval(ctx, 2.4, 1.6, 2.0, 1.45, fill || PURPLE, c, 0.45);
    ctx.restore();
  }

  function bunting(ctx, y, colors) {
    quad(ctx, 0, y - 1, 50, y + 6, 100, y, '#C99A68', 0.45);
    for (var i = 0; i < 13; i++) {
      var t = (i + 0.5) / 13;
      var cx = 100 * t;
      var cy = y - 1 + 4 * t * (1 - t) * 4.8;
      var col = colors[i % colors.length];
      poly(ctx, [[cx - 2.25, cy], [cx + 2.25, cy], [cx, cy + 4.2]], col, null);
    }
  }

  function drops(ctx, pts, color, lw) {
    pts.forEach(function (p) {
      ln(ctx, [[p[0], p[1]], [p[0] - p[2] * 0.3, p[1] + p[2]]], color || '#7BBBE8', lw || 0.55);
    });
  }

  function petalConfetti(ctx, pts, colors) {
    pts.forEach(function (p, i) {
      ctx.save();
      ctx.translate(p[0], p[1]);
      ctx.rotate(p[2] || i * 0.7);
      rr(ctx, -1.4, -0.7, 2.8, 1.4, 0.5, colors[i % colors.length], null);
      ctx.restore();
    });
  }

  function buntingOrNotice(ctx, x, y) {
    rr(ctx, x, y, 9, 5, 1, CREAM, INK, 0.4);
    ln(ctx, [[x + 2, y + 1.7], [x + 7, y + 1.7]], '#D5A65A', 0.55);
    ln(ctx, [[x + 2, y + 3.2], [x + 5.4, y + 3.2]], '#D5A65A', 0.55);
  }

  function plant(ctx, x, y, s, leaf, pot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    quad(ctx, 0, -4, -1, -7, -3.5, -10, leaf || GREEN, 1.2);
    quad(ctx, 0, -4, 1.5, -8, 4.2, -9.2, leaf || GREEN, 1.2);
    quad(ctx, 0, -4, 0.3, -7, 0.4, -11.5, leaf || GREEN, 1.2);
    poly(ctx, [[-3.8, -5], [3.8, -5], [2.8, 0], [-2.8, 0]], pot || '#D68A62', INK, 0.4);
    rr(ctx, -4.4, -5.7, 8.8, 1.7, 0.6, pot || '#D68A62', INK, 0.4);
    ctx.restore();
  }

  function tree(ctx, x, y, s, trunk, leaf, outline) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    rr(ctx, -2.8, -15, 5.6, 18, 1.4, trunk || '#9A6C48', INK, 0.5);
    circ(ctx, -6.5, -19, 6.1, leaf || '#75B987', null);
    circ(ctx, 6.4, -19.5, 6.6, leaf || '#75B987', null);
    circ(ctx, 0, -23.5, 7.4, '#8BCC98', null);
    circ(ctx, -3, -17.5, 5.3, leaf || '#75B987', null);
    if (outline) {
      ln(ctx, [[-1.2, -2], [-1.2, -9]], '#7B5438', 0.6);
      ln(ctx, [[1.2, -4], [1.2, -10]], '#7B5438', 0.6);
    }
    ctx.restore();
  }

  function clock(ctx, cx, cy, r, minute, hour, rim, face) {
    circ(ctx, cx, cy, r, rim || '#E6B86B', INK, 0.55);
    circ(ctx, cx, cy, r * 0.8, face || CREAM, INK, 0.35);
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      ln(ctx, [[cx + Math.cos(a) * r * 0.64, cy + Math.sin(a) * r * 0.64], [cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72]], INK, 0.3);
    }
    // 12 点方向为 0，顺时针。
    var ma = (minute - 90) * Math.PI / 180;
    var ha = (hour * 30 - 90) * Math.PI / 180;
    ln(ctx, [[cx, cy], [cx + Math.cos(ha) * r * 0.38, cy + Math.sin(ha) * r * 0.38]], INK, 0.75);
    ln(ctx, [[cx, cy], [cx + Math.cos(ma) * r * 0.6, cy + Math.sin(ma) * r * 0.6]], INK, 0.52);
    dot(ctx, cx, cy, 0.55, RED);
  }

  function openBook(ctx, cx, cy, w, h, cover, page) {
    ctx.save();
    ctx.translate(cx, cy);
    poly(ctx, [[-w / 2 - 0.8, -h / 2 - 0.7], [0.2, -h / 2 + 0.1], [w / 2 + 0.8, -h / 2 - 0.7], [w / 2 + 0.8, h / 2 + 0.4], [0, h / 2 + 0.8], [-w / 2 - 0.8, h / 2 + 0.4]], cover || TEAL, INK, 0.5);
    poly(ctx, [[-w / 2 + 0.2, -h / 2], [0, -h / 2 + 0.5], [0, h / 2], [-w / 2 + 0.2, h / 2 + 0.2]], page || CREAM, INK, 0.4);
    poly(ctx, [[w / 2 - 0.2, -h / 2], [0, -h / 2 + 0.5], [0, h / 2], [w / 2 - 0.2, h / 2 + 0.2]], page || CREAM, INK, 0.4);
    ln(ctx, [[-w / 2 + 1.1, -h / 2 + 1.4], [-1.1, -h / 2 + 1.7]], '#BDAA91', 0.35);
    ln(ctx, [[-w / 2 + 1.1, -h / 2 + 2.7], [-1.2, -h / 2 + 3.0]], '#BDAA91', 0.35);
    ln(ctx, [[1.2, -h / 2 + 1.7], [w / 2 - 1.1, -h / 2 + 1.4]], '#BDAA91', 0.35);
    ln(ctx, [[1.2, -h / 2 + 3.0], [w / 2 - 1.1, -h / 2 + 2.7]], '#BDAA91', 0.35);
    ctx.restore();
  }

  function bubble(ctx, x, y, w, h, r, fill, tail) {
    rr(ctx, x, y, w, h, r, fill || CREAM, INK, 0.45);
    if (tail !== 'none') {
      var tx = tail === 'left' ? x + w * 0.25 : x + w * 0.75;
      poly(ctx, [[tx - 3, y + h - 0.4], [tx + 2.4, y + h - 0.4], [tx - 1.6, y + h + 4]], fill || CREAM, INK, 0.45);
      // 用内色盖住尾巴与气泡之间的线。
      ln(ctx, [[tx - 1.9, y + h - 0.5], [tx + 1.8, y + h - 0.5]], fill || CREAM, 0.8);
    }
  }

  function sweat(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s || 1, s || 1);
    ctx.beginPath();
    ctx.moveTo(0, -2.6);
    ctx.quadraticCurveTo(2.3, 0.3, 0, 2.2);
    ctx.quadraticCurveTo(-2.3, 0.3, 0, -2.6);
    ctx.closePath();
    ctx.fillStyle = '#8ED4F2';
    ctx.fill();
    ctx.strokeStyle = '#3A90C0';
    ctx.lineWidth = 0.35;
    ctx.stroke();
    ctx.restore();
  }

  function waveNoise(ctx, x, y, dir) {
    arc(ctx, x, y, 3.0, -0.6, 0.6, '#D3A346', 0.55, dir);
    arc(ctx, x, y, 5.0, -0.6, 0.6, '#D3A346', 0.55, dir);
  }

  function arc(ctx, cx, cy, r, a0, a1, color, lw, flip) {
    ctx.beginPath();
    if (flip) ctx.arc(cx, cy, r, Math.PI - a1, Math.PI - a0);
    else ctx.arc(cx, cy, r, a0, a1);
    ctx.strokeStyle = color || INK;
    ctx.lineWidth = lw == null ? 0.5 : lw;
    ctx.stroke();
  }

  // ---------- 角色系统 ----------

  var CAST = {
    xiaoman: { shirt: '#F4C451', pants: '#2B8C86', shoe: '#FFF8EC', hairStyle: 'buns', hairColor: HAIR },
    xiaoan: { shirt: '#4B84D1', pants: '#344767', shoe: '#F4C95D', hairStyle: 'short', hairColor: HAIR },
    mom: { shirt: '#E36F5B', pants: '#3C4B68', shoe: '#FFF2DF', hairStyle: 'bob', hairColor: '#49383F', scale: 1.08 },
    dad: { shirt: '#3B9C95', pants: '#735A48', shoe: '#FFF2DF', hairStyle: 'short', hairColor: '#3B3232', scale: 1.12 },
    teacher: { shirt: '#D8A94A', pants: '#5C4C7E', shoe: '#5F4034', hairStyle: 'bun', hairColor: '#4A352E', glasses: true, scale: 1.04 },
    grandma: { shirt: '#B399D0', pants: '#6E5B82', shoe: '#795845', hairStyle: 'bun', hairColor: '#D8D4D1', glasses: true, scale: 0.93 },
    grandpa: { shirt: '#7E9D73', pants: '#6A594C', shoe: '#5C473A', hairStyle: 'short', hairColor: '#D8D4D0', glasses: true, scale: 1.02 },
    friendA: { shirt: '#EA8FA5', pants: '#5E5878', shoe: '#FFF2DF', hairStyle: 'ponytail', hairColor: '#4C362D' },
    friendB: { shirt: '#75B77B', pants: '#3A5363', shoe: '#FFF2DF', hairStyle: 'short', hairColor: '#6A432D' },
    classmate: { shirt: '#F0A357', pants: '#475A78', shoe: '#FFF2DF', hairStyle: 'bob', hairColor: '#3D3132' }
  };

  var ARMS = {
    down: { L: [-8.3, -13.2, -8.8, -17.5], R: [8.3, -13.2, 8.8, -17.5] },
    up: { L: [-11.2, -31, -11.2, -25.5], R: [11.2, -31, 11.2, -25.5] },
    cheer: { L: [-11, -29, -11, -24.4], R: [11.2, -32.2, 11.2, -26] },
    wave: { L: [-8.3, -13.2, -8.8, -17.5], R: [11.4, -33.2, 11.4, -27] },
    waveL: { L: [-11.4, -33.2, -11.4, -27], R: [8.3, -13.2, 8.8, -17.5] },
    hold: { L: [-5.2, -14.8, -7.6, -18.5], R: [5.2, -14.8, 7.6, -18.5] },
    front: { L: [-2.3, -15.3, -6.8, -18], R: [2.3, -15.3, 6.8, -18] },
    hips: { L: [-7.6, -14.4, -9.6, -17.8], R: [7.6, -14.4, 9.6, -17.8] },
    run: { L: [-9.6, -16, -9.2, -19.2], R: [9.6, -23.2, 9.2, -20] },
    reachR: { L: [-8.3, -13.2, -8.8, -17.5], R: [11, -16, 10, -19.4] },
    reachL: { L: [-11, -16, -10, -19.4], R: [8.3, -13.2, 8.8, -17.5] },
    worry: { L: [-3.1, -23.8, -7.2, -21.2], R: [3.1, -23.8, 7.2, -21.2] },
    open: { L: [-10.2, -19, -8.8, -21.2], R: [10.2, -19, 8.8, -21.2] },
    pointR: { L: [-8.3, -13.2, -8.8, -17.5], R: [11.6, -25, 10.5, -21.4] },
    pointL: { L: [-11.6, -25, -10.5, -21.4], R: [8.3, -13.2, 8.8, -17.5] },
    holdR: { L: [-8.3, -13.2, -8.8, -17.5], R: [7.7, -17.6, 8.6, -19.4] },
    holdL: { L: [-7.7, -17.6, -8.6, -19.4], R: [8.3, -13.2, 8.8, -17.5] },
    chin: { L: [-2.2, -26.1, -6.5, -22.2], R: [2.2, -26.1, 6.5, -22.2] },
    pencilR: { L: [-8.3, -13.2, -8.8, -17.5], R: [6.5, -16.3, 7.8, -18.2] },
    pencilL: { L: [-6.5, -16.3, -7.8, -18.2], R: [8.3, -13.2, 8.8, -17.5] },
    coverMouth: { L: [-2.4, -25.6, -6.5, -22.3], R: [2.4, -25.6, 6.5, -22.3] },
    tada: { L: [-11, -27, -10.8, -23], R: [11, -27, 10.8, -23] }
  };

  function armsMix(base, left, right) {
    var a = base && typeof base === 'object' ? base : ARMS[base || 'down'];
    return { L: left || a.L, R: right || a.R };
  }

  function drawArm(ctx, sx, sy, p, shirt, skin) {
    var ex = p[0], ey = p[1];
    var cx = p.length > 3 ? p[2] : (sx + ex) / 2 + (ex >= sx ? 2 : -2);
    var cy = p.length > 3 ? p[3] : (sy + ey) / 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.0;
    ctx.stroke();
    ctx.strokeStyle = shirt;
    ctx.lineWidth = 2.15;
    ctx.stroke();
    circ(ctx, ex, ey, 1.55, skin, INK, 0.4);
  }

  function hairBack(ctx, o) {
    var hair = o.hairColor || HAIR;
    var style = o.hairStyle || 'short';
    if (style === 'bob') {
      rr(ctx, -8.2, -34.8, 16.4, 16.5, 7.4, hair, INK, 0.55);
    } else if (style === 'ponytail') {
      circ(ctx, 6.9, -33.0, 3.3, hair, INK, 0.5);
      circ(ctx, 9.0, -29.8, 2.7, hair, INK, 0.5);
      circ(ctx, 8.2, -26.8, 1.8, hair, INK, 0.45);
    } else if (style === 'buns') {
      circ(ctx, -5.6, -34.6, 2.9, hair, INK, 0.5);
      circ(ctx, 5.6, -34.6, 2.9, hair, INK, 0.5);
    } else if (style === 'bun' || style === 'longBun') {
      circ(ctx, 0, -37.2, 2.75, hair, INK, 0.5);
      if (style === 'longBun') rr(ctx, -7.7, -33.5, 15.4, 14.5, 6.6, hair, INK, 0.5);
    }
  }

  function hairFront(ctx, o) {
    var hair = o.hairColor || HAIR;
    var style = o.hairStyle || 'short';
    ctx.beginPath();
    ctx.moveTo(-6.5, -29.3);
    ctx.bezierCurveTo(-7.4, -37.4, 7.4, -37.4, 6.5, -29.3);
    if (style === 'buns' || style === 'ponytail' || style === 'bob') {
      ctx.bezierCurveTo(5.9, -31.3, 4.2, -32.5, 2.0, -31.9);
      ctx.bezierCurveTo(-0.8, -33.1, -4.4, -32.7, -6.5, -29.3);
    } else if (style === 'bun' || style === 'longBun') {
      ctx.bezierCurveTo(5.9, -31.1, 3.8, -32.5, 1.4, -32.2);
      ctx.bezierCurveTo(-1.2, -32.7, -4.2, -32.4, -6.5, -29.3);
    } else {
      ctx.bezierCurveTo(5.7, -31.8, 4.5, -32.3, 2.0, -31.6);
      ctx.bezierCurveTo(-0.3, -33.2, -4.2, -32.7, -6.5, -29.3);
    }
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.52;
    ctx.stroke();
    if (style === 'buns') {
      dot(ctx, -4.2, -33.5, 0.85, RED);
      dot(ctx, 4.2, -33.5, 0.85, RED);
    } else if (style === 'ponytail') {
      dot(ctx, 5.35, -32.4, 0.85, YELLOW);
    } else if (style === 'short') {
      quad(ctx, 2.4, -35.8, 3.6, -38.0, 4.9, -35.2, hair, 0.9);
    } else if (style === 'bun' && o.hairColor !== '#D8D8D5') {
      ln(ctx, [[-3.0, -37.0], [3.0, -37.0]], RED, 0.75);
    }
  }

  function drawFace(ctx, o) {
    var face = o.face || 'smile';
    var c = INK;
    var eyesX = 2.25;
    var eyesY = -29.45;
    // 腮红
    oval(ctx, -3.95, -27.55, 1.45, 0.82, 'rgba(241,156,150,0.72)', null);
    oval(ctx, 3.95, -27.55, 1.45, 0.82, 'rgba(241,156,150,0.72)', null);

    if (face === 'happy' || face === 'excited') {
      if (face === 'excited') {
        circ(ctx, -eyesX, eyesY, 0.85, c, null);
        circ(ctx, eyesX, eyesY, 0.85, c, null);
        dot(ctx, -eyesX - 0.25, eyesY - 0.28, 0.25, WHITE);
        dot(ctx, eyesX - 0.25, eyesY - 0.28, 0.25, WHITE);
      } else {
        quad(ctx, -eyesX - 0.95, eyesY + 0.35, -eyesX, eyesY - 1.05, -eyesX + 0.95, eyesY + 0.35, c, 0.6);
        quad(ctx, eyesX - 0.95, eyesY + 0.35, eyesX, eyesY - 1.05, eyesX + 0.95, eyesY + 0.35, c, 0.6);
      }
      ctx.beginPath();
      ctx.moveTo(-2.2, -27.25);
      ctx.quadraticCurveTo(0, face === 'excited' ? -23.7 : -24.6, 2.2, -27.25);
      ctx.closePath();
      ctx.fillStyle = '#9E3F45';
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 0.5;
      ctx.stroke();
      if (face === 'excited') oval(ctx, 0, -25.2, 1.1, 0.5, '#F18E91', null);
    } else if (face === 'sad') {
      circ(ctx, -eyesX, eyesY + 0.2, 0.58, c, null);
      circ(ctx, eyesX, eyesY + 0.2, 0.58, c, null);
      ln(ctx, [[-3.3, -31.1], [-1.25, -30.25]], c, 0.55);
      ln(ctx, [[1.25, -30.25], [3.3, -31.1]], c, 0.55);
      quad(ctx, -1.7, -26.1, 0, -27.65, 1.7, -26.1, c, 0.58);
    } else if (face === 'worry') {
      circ(ctx, -eyesX, eyesY + 0.1, 0.62, c, null);
      circ(ctx, eyesX, eyesY + 0.1, 0.62, c, null);
      dot(ctx, -eyesX - 0.2, eyesY - 0.15, 0.18, WHITE);
      dot(ctx, eyesX - 0.2, eyesY - 0.15, 0.18, WHITE);
      ln(ctx, [[-3.25, -31.15], [-1.3, -30.35]], c, 0.55);
      ln(ctx, [[1.3, -30.35], [3.25, -31.15]], c, 0.55);
      ctx.beginPath();
      ctx.moveTo(-1.5, -26.35);
      ctx.quadraticCurveTo(-0.75, -27.15, 0, -26.5);
      ctx.quadraticCurveTo(0.75, -25.85, 1.5, -26.65);
      ctx.strokeStyle = c;
      ctx.lineWidth = 0.55;
      ctx.stroke();
    } else if (face === 'surprise') {
      circ(ctx, -eyesX, eyesY, 1.0, WHITE, c, 0.48);
      circ(ctx, eyesX, eyesY, 1.0, WHITE, c, 0.48);
      dot(ctx, -eyesX + 0.15, eyesY + 0.15, 0.48, c);
      dot(ctx, eyesX - 0.15, eyesY + 0.15, 0.48, c);
      oval(ctx, 0, -26.1, 0.95, 1.35, '#9E3F45', c, 0.5);
      ln(ctx, [[-3.0, -32.0], [-1.4, -32.6]], c, 0.55);
      ln(ctx, [[1.4, -32.6], [3.0, -32.0]], c, 0.55);
    } else if (face === 'focus') {
      quad(ctx, -eyesX - 0.9, eyesY + 0.15, -eyesX, eyesY + 0.6, -eyesX + 0.9, eyesY + 0.15, c, 0.58);
      quad(ctx, eyesX - 0.9, eyesY + 0.15, eyesX, eyesY + 0.6, eyesX + 0.9, eyesY + 0.15, c, 0.58);
      dot(ctx, -eyesX, eyesY + 0.15, 0.35, c);
      dot(ctx, eyesX, eyesY + 0.15, 0.35, c);
      ln(ctx, [[-3.3, -31.0], [-1.45, -30.55]], c, 0.48);
      ln(ctx, [[1.45, -30.55], [3.3, -31.0]], c, 0.48);
      quad(ctx, -1.25, -26.55, 0, -25.65, 1.35, -26.55, c, 0.55);
    } else if (face === 'calm') {
      quad(ctx, -eyesX - 0.85, eyesY + 0.1, -eyesX, eyesY + 0.75, -eyesX + 0.85, eyesY + 0.1, c, 0.58);
      quad(ctx, eyesX - 0.85, eyesY + 0.1, eyesX, eyesY + 0.75, eyesX + 0.85, eyesY + 0.1, c, 0.58);
      quad(ctx, -1.35, -26.65, 0, -25.8, 1.35, -26.65, c, 0.55);
    } else if (face === 'distracted') {
      circ(ctx, -eyesX, eyesY, 1.0, WHITE, c, 0.45);
      circ(ctx, eyesX, eyesY, 1.0, WHITE, c, 0.45);
      dot(ctx, -eyesX + 0.42, eyesY + 0.12, 0.48, c);
      dot(ctx, eyesX + 0.42, eyesY + 0.12, 0.48, c);
      oval(ctx, 0.3, -26.4, 0.65, 0.5, '#9E3F45', c, 0.42);
    } else if (face === 'determined') {
      circ(ctx, -eyesX, eyesY + 0.15, 0.63, c, null);
      circ(ctx, eyesX, eyesY + 0.15, 0.63, c, null);
      dot(ctx, -eyesX - 0.2, eyesY - 0.1, 0.2, WHITE);
      dot(ctx, eyesX - 0.2, eyesY - 0.1, 0.2, WHITE);
      ln(ctx, [[-3.45, -31.25], [-1.3, -30.45]], c, 0.6);
      ln(ctx, [[1.3, -30.45], [3.45, -31.25]], c, 0.6);
      quad(ctx, -1.7, -27.0, 0, -25.6, 1.85, -27.3, c, 0.6);
    } else if (face === 'tired') {
      ln(ctx, [[-3.0, eyesY + 0.2], [-1.4, eyesY + 0.2]], c, 0.55);
      ln(ctx, [[1.4, eyesY + 0.2], [3.0, eyesY + 0.2]], c, 0.55);
      ln(ctx, [[-1.25, -26.45], [1.25, -26.45]], c, 0.5);
    } else { // smile
      circ(ctx, -eyesX, eyesY, 0.62, c, null);
      circ(ctx, eyesX, eyesY, 0.62, c, null);
      dot(ctx, -eyesX - 0.18, eyesY - 0.2, 0.2, WHITE);
      dot(ctx, eyesX - 0.18, eyesY - 0.2, 0.2, WHITE);
      quad(ctx, -1.7, -27.0, 0, -25.6, 1.7, -27.0, c, 0.58);
    }

    if (o.moustache) {
      quad(ctx, -1.9, -26.2, -0.8, -27.2, 0, -26.2, '#E5E0DB', 0.9);
      quad(ctx, 1.9, -26.2, 0.8, -27.2, 0, -26.2, '#E5E0DB', 0.9);
    }
    if (o.glasses) {
      var gc = '#5B4337';
      circ(ctx, -eyesX, eyesY, 2.05, null, gc, 0.45);
      circ(ctx, eyesX, eyesY, 2.05, null, gc, 0.45);
      quad(ctx, -0.2, eyesY - 0.1, 0, eyesY - 0.5, 0.2, eyesY - 0.1, gc, 0.45);
      ln(ctx, [[-4.3, eyesY - 0.1], [-6.3, eyesY - 0.8]], gc, 0.42);
      ln(ctx, [[4.3, eyesY - 0.1], [6.3, eyesY - 0.8]], gc, 0.42);
    }
  }

  /**
   * 画一个角色。x/y 为“脚底中心”。opts: dir ±1, scale, face, arms(预设名或对象), lean(弧度)
   */
  function drawCharacter(ctx, name, x, y, opts) {
    opts = opts || {};
    var base = CAST[name] || CAST.xiaoman;
    var o = {};
    Object.keys(base).forEach(function (k) { o[k] = base[k]; });
    Object.keys(opts).forEach(function (k) { o[k] = opts[k]; });
    var scale = o.scale || 1;
    var dir = o.dir || 1;
    var skin = o.skin || SKIN;
    var shirt = o.shirt || BLUE;
    var pants = o.pants || '#3E4F66';
    var shoe = o.shoe || CREAM;
    var pose = typeof o.arms === 'string' ? ARMS[o.arms] : (o.arms || ARMS.down);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * dir, scale);
    if (o.lean) ctx.rotate(o.lean);

    // 腿与鞋
    rr(ctx, -3.9, -11, 3.1, 9.2, 1.45, pants, INK, 0.5);
    rr(ctx, 0.8, -11, 3.1, 9.2, 1.45, pants, INK, 0.5);
    oval(ctx, -2.5, -1.35, 2.65, 1.55, shoe, INK, 0.45);
    oval(ctx, 2.5, -1.35, 2.65, 1.55, shoe, INK, 0.45);

    hairBack(ctx, o);

    // 身体
    rr(ctx, -5.2, -23.4, 10.4, 13.4, 3.5, shirt, INK, 0.55);
    // 小领口与一颗纽扣，增加细节
    quad(ctx, -1.8, -22.8, 0, -21.5, 1.8, -22.8, 'rgba(255,255,255,0.55)', 0.5);
    dot(ctx, 0, -18.4, 0.48, 'rgba(255,255,255,0.7)');

    // 手臂（在身体前）
    drawArm(ctx, -4.35, -20.7, pose.L, shirt, skin);
    drawArm(ctx, 4.35, -20.7, pose.R, shirt, skin);

    // 脖子与头
    rr(ctx, -1.55, -25.2, 3.1, 2.7, 1.0, SKIN2, INK, 0.4);
    circ(ctx, -6.0, -29.1, 1.25, skin, INK, 0.45);
    circ(ctx, 6.0, -29.1, 1.25, skin, INK, 0.45);
    circ(ctx, 0, -29.8, 6.2, skin, INK, 0.58);
    hairFront(ctx, o);
    drawFace(ctx, o);
    ctx.restore();
  }

  function drawSmallHead(ctx, x, y, s, hair, shirt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    rr(ctx, -6.5, 3.2, 13, 8, 3.8, shirt || '#5B6A83', null);
    circ(ctx, 0, 0, 5.3, SKIN, INK, 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = hair || HAIR;
    ctx.fill();
    ctx.restore();
  }

  function flowerAward(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      circ(ctx, Math.cos(a) * 1.25, Math.sin(a) * 1.25, 1.05, '#F25C4B', INK, 0.22);
    }
    circ(ctx, 0, 0, 0.85, '#FFD15C', INK, 0.22);
    poly(ctx, [[-0.55, 1.7], [-2.0, 4.7], [-0.4, 4.0]], '#3D9A7A', null);
    poly(ctx, [[0.55, 1.7], [2.0, 4.7], [0.4, 4.0]], '#3D9A7A', null);
    ctx.restore();
  }

  function kite(ctx, x, y, s, c1, c2) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.16);
    // 尾巴
    ctx.beginPath();
    ctx.moveTo(0, 5.5 * s);
    ctx.bezierCurveTo(-8 * s, 10 * s, -1 * s, 14 * s, -10 * s, 19 * s);
    ctx.strokeStyle = '#8A5E42';
    ctx.lineWidth = 0.45;
    ctx.stroke();
    [[-3.4, 8.2, RED], [-4.8, 11.5, YELLOW], [-7.2, 15.2, TEAL]].forEach(function (p) {
      poly(ctx, [[p[0] - 1.2, p[1]], [p[0], p[1] - 0.7], [p[0] + 1.2, p[1]], [p[0], p[1] + 0.7]], p[2], INK, 0.25);
    });
    poly(ctx, [[0, -8.2 * s], [6.1 * s, 0], [0, 8.2 * s], [-6.1 * s, 0]], c1 || RED, INK, 0.55);
    poly(ctx, [[0, -8.2 * s], [6.1 * s, 0], [0, 0]], c2 || YELLOW, INK, 0.4);
    poly(ctx, [[0, 8.2 * s], [-6.1 * s, 0], [0, 0]], c2 || YELLOW, INK, 0.4);
    ln(ctx, [[0, -8.2 * s], [0, 8.2 * s]], INK, 0.38);
    ln(ctx, [[-6.1 * s, 0], [6.1 * s, 0]], INK, 0.38);
    ctx.restore();
  }

  // ---------- 场景：第一幕 · 心情小天气 ----------

  var SCENES = {};

  SCENES.xing_teach = function (ctx) {
    bg('#FFE6AD');
    sun(ctx, 86, 10, 5.2, '#FFD15C', true);
    cloud(ctx, 66, 9, 0.62, '#FFF9E8');
    bunting(ctx, 0.5, [RED, TEAL, YELLOW, PURPLE]);
    // 起伏的草地
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.quadraticCurveTo(28, 33, 58, 38);
    ctx.quadraticCurveTo(82, 42, 100, 36);
    ctx.lineTo(100, 54);
    ctx.lineTo(0, 54);
    ctx.closePath();
    ctx.fillStyle = '#8CC7A0';
    ctx.fill();
    oval(ctx, 51, 49.5, 53, 6.5, '#9DD3AB', null);
    // 小满举着小红花跑向妈妈
    ln(ctx, [[73, 35], [82, 32.5]], '#FFF9E8', 1.0);
    ln(ctx, [[74, 40], [85, 39]], '#FFF9E8', 1.0);
    drawCharacter(ctx, 'mom', 25, 47.5, {
      dir: 1, face: 'happy', arms: { L: [-11.6, -22.2, -10.5, -23.5], R: [11.3, -23.0, 10.5, -23.5] }
    });
    drawCharacter(ctx, 'xiaoman', 64, 47.8, {
      dir: -1, scale: 1.02, face: 'excited', lean: -0.055,
      arms: { L: [-10.8, -30.8, -11, -26], R: [11.2, -32.8, 11, -27] }
    });
    flowerAward(ctx, 52.2, 14.8, 3.1);
    sparkle(ctx, 45.5, 12.2, 2.2, '#FFF9E8');
    sparkle(ctx, 81, 20, 1.6, RED);
    sparkle(ctx, 36, 13, 1.3, YELLOW);
    petalConfetti(ctx, [[74, 20, 0.3], [79, 27, 1.2], [42, 24, -0.5], [58, 9, 0.8], [90, 29, 0.4], [16, 19, 1.0]], [RED, TEAL, PURPLE, YELLOW, ORANGE]);
  };

  SCENES.xing_quiz = function (ctx) {
    bg('#C8EAF8');
    sun(ctx, 88, 9, 4.6, '#FFD15C', true);
    cloud(ctx, 22, 10, 0.82, WHITE);
    cloud(ctx, 70, 16, 0.5, WHITE);
    // 教学楼
    rr(ctx, 66, 23, 30, 22, 1.8, '#F8E1BE', INK, 0.5);
    poly(ctx, [[64, 23], [81, 14.5], [98, 23]], '#D9705C', INK, 0.5);
    for (var i = 0; i < 3; i++) {
      rr(ctx, 70 + i * 8, 27, 4.8, 6, 0.8, '#9DD2E6', INK, 0.35);
      rr(ctx, 70 + i * 8, 36.4, 4.8, 6, 0.8, '#9DD2E6', INK, 0.35);
    }
    ground(ctx, 42, '#A9D8A4');
    oval(ctx, 50, 50, 60, 9, '#E9C18D', null);
    oval(ctx, 50, 50, 54, 6.6, '#F1CFA2', null);
    // 旗杆与红旗
    ln(ctx, [[43, 7], [43, 48.5]], '#8793A1', 1.1);
    dot(ctx, 43, 6.5, 1.2, '#F4C95D');
    ctx.beginPath();
    ctx.moveTo(43.5, 7.5);
    ctx.quadraticCurveTo(51, 6.4, 58.5, 8.7);
    ctx.lineTo(57.6, 17.2);
    ctx.quadraticCurveTo(50, 14.8, 43.5, 16.2);
    ctx.closePath();
    ctx.fillStyle = RED;
    ctx.fill();
    ctx.strokeStyle = '#B44138';
    ctx.lineWidth = 0.4;
    ctx.stroke();
    star(ctx, 47, 11.8, 1.5, '#FFE18A', null, 0.2);
    // 小安当升旗手，挥手
    drawCharacter(ctx, 'xiaoan', 51, 48.5, {
      dir: 1, scale: 1.03, face: 'excited',
      arms: { L: [-8.2, -19.0, -8.7, -21.2], R: [11.4, -33.2, 11.4, -27.4] }
    });
    // 台下伙伴的头顶
    drawSmallHead(ctx, 18, 51.4, 0.68, '#4A332B', '#EA8FA5');
    drawSmallHead(ctx, 29, 53.2, 0.74, HAIR, '#F0A357');
    drawSmallHead(ctx, 84, 52.4, 0.72, '#5B3A2B', '#75B77B');
    waveNoise(ctx, 63.2, 17.6, 1);
    sparkle(ctx, 34, 15, 1.9, '#FFF8EC');
    sparkle(ctx, 63, 30, 1.3, YELLOW);
    petalConfetti(ctx, [[30, 23, 0.5], [61, 10, 1.0], [64, 26, -0.4]], [RED, YELLOW, TEAL]);
  };

  SCENES.xing_review = function (ctx) {
    bg('#C2E9F5');
    sun(ctx, 86, 9, 5.0, '#FFD15C', true);
    cloud(ctx, 20, 10, 0.8, WHITE);
    cloud(ctx, 53, 16, 0.55, WHITE);
    ctx.beginPath();
    ctx.moveTo(0, 43);
    ctx.quadraticCurveTo(25, 35, 50, 41);
    ctx.quadraticCurveTo(74, 46, 100, 37);
    ctx.lineTo(100, 54);
    ctx.lineTo(0, 54);
    ctx.closePath();
    ctx.fillStyle = '#93CDA3';
    ctx.fill();
    ground(ctx, 46.5, '#9FD5AC');
    tree(ctx, 11, 47, 0.92, '#91684B', '#73B789', true);
    tree(ctx, 94, 47.5, 0.62, '#91684B', '#69AD82', false);
    // 风筝线
    quad(ctx, 46.5, 29.4, 62, 37, 78, 18.2, '#F8F2E8', 0.55);
    // 外公
    drawCharacter(ctx, 'grandpa', 24, 48, { dir: 1, face: 'happy', arms: 'up', lean: -0.03 });
    // 小满牵线
    drawCharacter(ctx, 'xiaoman', 38.5, 48, { dir: 1, face: 'excited', arms: armsMix('down', null, [11.2, -21.2, 10.4, -23]) });
    kite(ctx, 78.5, 12.2, 1.0, RED, YELLOW);
    // 远处飞鸟
    quad(ctx, 60, 8.5, 62.3, 6.2, 64.6, 8.5, '#5E8FA4', 0.45);
    quad(ctx, 64.5, 8.5, 66.5, 6.7, 68.5, 8.6, '#5E8FA4', 0.45);
    sparkle(ctx, 68, 28, 1.3, '#FFF8EC');
    sparkle(ctx, 83, 26, 1.6, '#FFF8EC');
  };

  SCENES.qi_teach = function (ctx) {
    bg('#D9F2F6');
    // 游泳馆墙砖
    for (var r = 0; r < 3; r++) {
      ln(ctx, [[0, 10 + r * 10], [100, 10 + r * 10]], 'rgba(255,255,255,0.55)', 0.45);
    }
    for (var c = 0; c < 8; c++) {
      ln(ctx, [[c * 15 + 4, 0], [c * 15 + 4, 10]], 'rgba(255,255,255,0.45)', 0.35);
    }
    // 池水
    rr(ctx, 0, 42, 100, 12, 0, '#5DBBD6', null);
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.quadraticCurveTo(9, 40.5, 18, 42);
    ctx.quadraticCurveTo(30, 43.6, 42, 42);
    ctx.quadraticCurveTo(58, 40.4, 73, 42);
    ctx.quadraticCurveTo(88, 43.5, 100, 41.8);
    ctx.lineTo(100, 54); ctx.lineTo(0, 54); ctx.closePath();
    ctx.fillStyle = '#6DC6DD';
    ctx.fill();
    quad(ctx, 55, 46, 62, 44.6, 69, 46, '#BCE9F1', 0.65);
    quad(ctx, 76, 49.5, 82, 48.5, 88, 49.5, '#BCE9F1', 0.55);
    quad(ctx, 62, 51, 68, 50, 74, 51, 'rgba(255,255,255,0.55)', 0.5);
    // 泳道浮标
    for (var i = 0; i < 8; i++) {
      dot(ctx, 52 + i * 6.2, 51.2 - i * 0.08, 1.35, i % 2 ? '#F4C95D' : '#F28A78');
    }
    ln(ctx, [[49, 51.1], [97, 50.6]], '#6A99AE', 0.3);
    // 跳台支架与台面
    rr(ctx, 45, 30, 6.4, 17, 1.3, '#B6C9D2', INK, 0.45);
    rr(ctx, 5, 38.2, 49, 2.3, 1.1, '#EDF3F5', INK, 0.45);
    rr(ctx, 10, 40, 38, 2.2, 0.8, '#C5D6DC', INK, 0.4);
    // 扶梯
    ln(ctx, [[57.5, 26], [57.5, 50]], '#7D9BA8', 0.7);
    ln(ctx, [[62, 26], [62, 50]], '#7D9BA8', 0.7);
    ln(ctx, [[57.5, 30], [62, 30]], '#7D9BA8', 0.6);
    ln(ctx, [[57.5, 35], [62, 35]], '#7D9BA8', 0.6);
    ln(ctx, [[57.5, 40], [62, 40]], '#7D9BA8', 0.6);
    // 小满站在跳台边，低头看水
    drawCharacter(ctx, 'xiaoman', 28, 38.6, {
      dir: 1, scale: 0.86, face: 'worry', lean: 0.06, arms: 'worry'
    });
    sweat(ctx, 36.4, 15.8, 1.25);
    // 紧张的小气泡
    bubble(ctx, 46.5, 5.5, 14.5, 10.5, 4.6, '#F4FEFF', 'right');
    ln(ctx, [[50.5, 11.5], [52.4, 9.2], [54.2, 12.2], [56.1, 9.6]], '#4B7D97', 0.65);
    // 池边小旗
    ln(ctx, [[84, 29], [86, 45]], '#8A9DA8', 0.5);
    poly(ctx, [[84.3, 29.4], [91, 31.5], [84.3, 34]], TEAL, null);
    quad(ctx, 7, 46.6, 14, 45.4, 21, 46.7, '#C5EDF4', 0.5);
  };

  SCENES.qi_quiz = function (ctx) {
    bg('#2F3A60');
    // 舞台幕布
    ctx.fillStyle = '#8D2F3D';
    ctx.fillRect(0, 0, 100, 54);
    // 聚光
    poly(ctx, [[49, -2], [35, 46], [68, 46]], 'rgba(255,238,177,0.27)', null);
    // 舞台后墙与地板
    rr(ctx, 20, 8, 60, 37, 2, '#F3D5B0', null);
    poly(ctx, [[20, 45], [80, 45], [100, 54], [0, 54]], '#AE7658', null);
    for (var i = 0; i < 6; i++) {
      ln(ctx, [[14 + i * 14, 47.4], [4 + i * 18.4, 54]], 'rgba(80,43,34,0.35)', 0.38);
    }
    // 两侧红幕
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(25, 0);
    ctx.quadraticCurveTo(18, 10, 21.5, 21);
    ctx.quadraticCurveTo(15, 34, 16, 45);
    ctx.lineTo(0, 47); ctx.closePath();
    ctx.fillStyle = '#C74443'; ctx.fill();
    ctx.strokeStyle = '#8D2F3D'; ctx.lineWidth = 0.5; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(100, 0); ctx.lineTo(75, 0);
    ctx.quadraticCurveTo(82, 10, 78.5, 21);
    ctx.quadraticCurveTo(85, 34, 84, 45);
    ctx.lineTo(100, 47); ctx.closePath();
    ctx.fillStyle = '#C74443'; ctx.fill();
    ctx.strokeStyle = '#8D2F3D'; ctx.stroke();
    for (var f = 0; f < 4; f++) {
      quad(ctx, 4 + f * 5, 3, 2 + f * 5.5, 22, 5 + f * 3.2, 44, 'rgba(103,28,42,0.42)', 0.55);
      quad(ctx, 96 - f * 5, 3, 98 - f * 5.5, 22, 95 - f * 3.2, 44, 'rgba(103,28,42,0.42)', 0.55);
    }
    // 顶部帷幔
    for (var v = 0; v < 8; v++) {
      oval(ctx, 6.25 + v * 12.5, 1.0, 7.2, 4.7, '#C74443', '#8D2F3D', 0.45);
    }
    rr(ctx, 0, 0, 100, 2.2, 0, '#A3333F', null);
    // 小安站在台上
    drawCharacter(ctx, 'xiaoan', 49, 44.3, { dir: 1, scale: 1.0, face: 'worry', arms: 'front' });
    sweat(ctx, 58.3, 16.8, 1.22);
    // 麦克风
    ln(ctx, [[40.5, 43.5], [40.5, 27.5]], '#5D6375', 0.8);
    dot(ctx, 40.5, 26.5, 1.5, '#C6CAD3', INK, 0.4);
    oval(ctx, 40.5, 43.0, 4.2, 1.1, '#4C5063', null);
    // 台下观众（前景剪影）
    drawSmallHead(ctx, 11, 54.7, 0.92, '#1A233D', '#1F2A47');
    drawSmallHead(ctx, 28, 56.2, 1.04, '#1A233D', '#243253');
    drawSmallHead(ctx, 70, 56.0, 1.02, '#1A233D', '#243253');
    drawSmallHead(ctx, 88, 54.6, 0.9, '#1A233D', '#1F2A47');
    // 额头的小汗珠与小抖动线
    ln(ctx, [[64.2, 20.3], [66.2, 19.6]], '#F7D98A', 0.48);
    ln(ctx, [[65.1, 23.2], [67.2, 23.4]], '#F7D98A', 0.48);
  };

  SCENES.qi_review = function (ctx) {
    bg('#2B3A5E');
    ground(ctx, 45, '#22314F');
    // 温馨的小台灯
    ctx.save();
    ctx.globalAlpha = 0.2;
    circ(ctx, 15, 31, 15, '#FFE19A', null);
    ctx.restore();
    rr(ctx, 3, 40.5, 21, 2.2, 0.9, '#8C6C84', INK, 0.45);
    rr(ctx, 6, 42.5, 2, 7, 0.7, '#6E536D', INK, 0.4);
    rr(ctx, 19, 42.5, 2, 7, 0.7, '#6E536D', INK, 0.4);
    poly(ctx, [[11.5, 38], [18.5, 38], [21.3, 31.5], [8.7, 31.5]], '#F4C95D', INK, 0.45);
    ln(ctx, [[15, 38.2], [15, 40.5]], '#6E536D', 0.8);
    // 雨夜窗户
    rr(ctx, 49.5, 5.5, 43, 30.5, 2.2, '#3B5B91', INK, 0.6);
    rr(ctx, 52, 8, 38, 25.5, 1.4, '#557BB6', null);
    // 窗外月亮与城市剪影
    circ(ctx, 80, 14.2, 4.1, '#F8E5A2', null);
    circ(ctx, 82.0, 12.8, 3.7, '#557BB6', null);
    poly(ctx, [[52, 33.5], [52, 28], [58, 25.5], [58, 33.5]], '#334873', null);
    poly(ctx, [[62, 33.5], [62, 23], [66, 21], [72, 23.5], [72, 33.5]], '#334873', null);
    poly(ctx, [[77, 33.5], [77, 25], [83, 23], [90, 26], [90, 33.5]], '#334873', null);
    dot(ctx, 64, 25.7, 0.7, '#FFD97C'); dot(ctx, 68, 25.7, 0.7, '#FFD97C'); dot(ctx, 80, 27.5, 0.7, '#FFD97C'); dot(ctx, 86, 27.5, 0.7, '#FFD97C');
    drops(ctx, [[55, 11, 2.8], [59, 18, 2.4], [66, 12, 2.8], [71, 17, 2.2], [76, 11.5, 2.6], [86, 17, 2.6], [88, 10, 2.0], [62, 23, 2.2], [74, 22, 2.2]], '#A9D6F2', 0.58);
    // 窗框十字
    ln(ctx, [[71, 8], [71, 33.8]], '#EADBC3', 1.25);
    ln(ctx, [[52, 20.5], [90, 20.5]], '#EADBC3', 1.25);
    rr(ctx, 47, 35.6, 48, 2.6, 1.2, '#EADBC3', INK, 0.45);
    // 两侧窗帘
    ctx.beginPath();
    ctx.moveTo(46, 4); ctx.lineTo(53.5, 4);
    ctx.quadraticCurveTo(51, 17, 53.2, 36);
    ctx.lineTo(45, 36); ctx.closePath();
    ctx.fillStyle = '#725D93'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 0.45; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(88.5, 4); ctx.lineTo(96, 4);
    ctx.lineTo(96, 36); ctx.lineTo(88.2, 36);
    ctx.quadraticCurveTo(90.5, 18, 88.5, 4); ctx.closePath();
    ctx.fillStyle = '#725D93'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 0.45; ctx.stroke();
    // 小满趴在窗边
    drawCharacter(ctx, 'xiaoman', 32, 48, { dir: 1, scale: 0.97, face: 'worry', lean: 0.04, arms: 'front' });
    bubble(ctx, 36, 5, 18, 13, 6, '#F8F3E8', 'left');
    heart(ctx, 45, 11.4, 1.5, '#E77682');
    ln(ctx, [[39, 12], [42, 12]], '#D49B9B', 0.45);
    // 窗台上的小盆栽
    plant(ctx, 56, 35.8, 0.6, '#6EB48A', '#E1A375');
    // 地板上的小地毯
    oval(ctx, 31, 50, 27, 4.3, '#3B4E7A', null);
  };

  SCENES.chui_teach = function (ctx) {
    bg('#B9D3DF');
    cloud(ctx, 72, 10, 0.9, '#E8F1F5');
    cloud(ctx, 88, 17, 0.55, '#DCE9EF');
    ground(ctx, 39.5, '#95BDA4');
    oval(ctx, 72, 48.2, 18, 2.8, '#ABD5E0', null);
    oval(ctx, 27, 50.5, 13, 2.0, '#A6D2DD', null);
    // 小屋与门
    rr(ctx, -1, 10, 37, 37, 2, '#EEDCC3', INK, 0.55);
    poly(ctx, [[-3, 11], [17, -1], [37, 11]], '#B66A58', INK, 0.55);
    rr(ctx, 7, 20, 20, 27, 10, '#6D5B56', INK, 0.6);
    rr(ctx, 9.5, 22.5, 15, 22, 8, '#8B756B', INK, 0.45);
    dot(ctx, 21.2, 36, 0.9, '#F4C95D', INK, 0.3);
    rr(ctx, 2, 23, 3.2, 8, 0.6, '#BDE2EC', INK, 0.4);
    // 小满坐在门口台阶上
    drawCharacter(ctx, 'xiaoman', 49.5, 42.6, { dir: 1, scale: 0.96, face: 'sad', arms: 'down', lean: 0.10 });
    // 台阶遮住腿，形成坐姿
    rr(ctx, 36.5, 39.6, 27, 9.8, 1.8, '#B49C86', INK, 0.55);
    rr(ctx, 35.8, 38.5, 28.4, 2.6, 1.2, '#D3BDA6', INK, 0.45);
    // 倒下的花盆与小树苗
    ctx.save();
    ctx.translate(79.5, 42.8);
    ctx.rotate(1.17);
    poly(ctx, [[-4.3, -2.7], [4.3, -2.7], [3.1, 6.2], [-3.1, 6.2]], '#D68A62', INK, 0.5);
    rr(ctx, -5, -3.8, 10, 2, 0.8, '#E4A07A', INK, 0.45);
    ctx.restore();
    // 洒出来的泥土
    dot(ctx, 70.2, 46.5, 1.0, '#7D5B47'); dot(ctx, 68.4, 47.8, 0.7, '#7D5B47'); dot(ctx, 73.4, 47.7, 0.65, '#7D5B47'); dot(ctx, 75.5, 46.1, 0.45, '#7D5B47');
    // 被风吹倒的小苗
    quad(ctx, 67.3, 46.6, 62.7, 39.6, 58.8, 43.4, '#5C9D71', 1.1);
    oval(ctx, 60.1, 40.9, 2.9, 1.25, '#7AB988', INK, 0.35);
    oval(ctx, 62.4, 44.0, 2.9, 1.25, '#7AB988', INK, 0.35);
    // 风中斜线
    ln(ctx, [[55, 8], [58.5, 8]], '#EEF7FA', 0.55);
    ln(ctx, [[57, 11], [60.5, 11]], '#EEF7FA', 0.55);
    // 小桶
    rr(ctx, 85, 42, 6.8, 6, 1.3, '#6CA7B8', INK, 0.45);
    quad(ctx, 85.5, 42, 88.4, 37.6, 91.2, 42, '#4D7D8F', 0.6);
  };

  SCENES.chui_quiz = function (ctx) {
    bg('#C9E9F7');
    sun(ctx, 84, 10, 4.4, '#FFD15C', true);
    cloud(ctx, 76, 6.8, 0.74, '#A9B7C5');
    ground(ctx, 35, '#9AD29D');
    // 跑道
    ctx.beginPath();
    ctx.moveTo(0, 42.5);
    ctx.quadraticCurveTo(48, 36.8, 100, 41.4);
    ctx.lineTo(100, 54); ctx.lineTo(0, 54); ctx.closePath();
    ctx.fillStyle = '#E6A36F'; ctx.fill();
    quad(ctx, 0, 46.2, 48, 40.8, 100, 45.2, '#FFF8EC', 0.65);
    quad(ctx, 0, 49.7, 50, 44.1, 100, 48.9, '#FFF8EC', 0.55);
    // 终点线立柱与飘带
    ln(ctx, [[9, 34], [9, 47]], '#6F7F98', 0.9);
    ln(ctx, [[19, 33.2], [19, 46]], '#6F7F98', 0.9);
    ctx.beginPath();
    ctx.moveTo(9, 35.2); ctx.quadraticCurveTo(14, 33.0, 19, 34.2);
    ctx.strokeStyle = '#E5654E'; ctx.lineWidth = 0.9; ctx.stroke();
    // 远处完赛的小伙伴
    drawSmallHead(ctx, 67.5, 37.4, 0.58, '#5A3A2D', '#EA8FA5');
    drawCharacter(ctx, 'friendB', 78, 39.8, { dir: -1, scale: 0.51, face: 'smile', arms: 'down' });
    // 小安输了接力，低头走回队伍
    ln(ctx, [[62.5, 21], [68.5, 19.6]], '#F8F3E8', 0.65);
    ln(ctx, [[63.5, 25.3], [69.3, 24.6]], '#F8F3E8', 0.65);
    drawCharacter(ctx, 'xiaoan', 53, 47.8, {
      dir: 1, scale: 1.04, face: 'sad', lean: 0.095, arms: 'down'
    });
    // 接力棒垂在手里
    ctx.save();
    ctx.translate(61.9, 36.8);
    ctx.rotate(0.95);
    rr(ctx, -1.1, -4.3, 2.2, 8.6, 0.9, '#F2A154', INK, 0.4);
    ctx.restore();
    // 地上的小汗滴/失落小符号
    quad(ctx, 45.1, 15.1, 47.4, 17.2, 45.0, 19.0, '#6586AE', 0.65);
    bubble(ctx, 40, 6.6, 10.5, 7.2, 3.2, 'rgba(255,255,255,0.6)', 'none');
    ln(ctx, [[43, 11.5], [44.8, 9.5], [46.3, 11.6], [48, 9.7]], '#6586AE', 0.55);
  };

  SCENES.chui_review = function (ctx) {
    bg('#D8F0E5');
    cloud(ctx, 72, 9, 0.75, '#F8FCF7');
    // 大树
    rr(ctx, 7, 20, 7, 30, 2, '#956C4E', INK, 0.5);
    circ(ctx, 5, 13.5, 12.5, '#70B589', null);
    circ(ctx, 21, 13.8, 12.5, '#7FC496', null);
    circ(ctx, 12, 8.8, 12.2, '#8BD09E', null);
    circ(ctx, -1, 20, 8.5, '#7CC090', null);
    oval(ctx, 20, 27, 5, 3.4, '#6EB188', null);
    oval(ctx, 3, 29.5, 4.2, 2.8, '#7DC394', null);
    // 草地与远山
    ctx.beginPath();
    ctx.moveTo(0, 39);
    ctx.quadraticCurveTo(35, 34, 64, 38);
    ctx.quadraticCurveTo(84, 40.5, 100, 36.5);
    ctx.lineTo(100, 54); ctx.lineTo(0, 54); ctx.closePath();
    ctx.fillStyle = '#97D1A5'; ctx.fill();
    ground(ctx, 45, '#A5DAB1');
    // 纸飞机落在草丛里
    ctx.save();
    ctx.translate(65.5, 44.6);
    ctx.rotate(0.2);
    poly(ctx, [[-6.5, 0.5], [7, -3.4], [2.6, 2.3]], '#FFFDF7', INK, 0.5);
    poly(ctx, [[-6.5, 0.5], [7, -3.4], [0.4, 0.8]], '#E6DED2', INK, 0.45);
    ln(ctx, [[0.4, 0.8], [2.6, 2.3]], INK, 0.42);
    ctx.restore();
    // 小满垂头丧气地蹲下来捡飞机
    drawCharacter(ctx, 'xiaoman', 40.5, 47.0, {
      dir: 1, scale: 0.95, face: 'sad', lean: 0.22, arms: armsMix('down', null, [11.2, -16.2, 10.5, -19.2])
    });
    // 前景草丛遮住鞋子，形成蹲下拾取的感觉
    ctx.beginPath();
    ctx.moveTo(24, 50.5);
    ctx.quadraticCurveTo(33, 44.2, 48, 47.2);
    ctx.quadraticCurveTo(56, 48.5, 58, 54);
    ctx.lineTo(20, 54); ctx.closePath();
    ctx.fillStyle = '#8BCB9B'; ctx.fill();
    quad(ctx, 28, 49.7, 27.5, 46, 25.0, 45.2, '#5FA77B', 0.6);
    quad(ctx, 33, 49.8, 33.5, 46.4, 36.0, 45.6, '#5FA77B', 0.6);
    quad(ctx, 54.5, 50.5, 54, 47, 51.2, 45, '#62AA7D', 0.6);
    // 飘落的叶子
    ctx.save(); ctx.translate(57.2, 29); ctx.rotate(-0.55); oval(ctx, 0, 0, 2.2, 1.0, '#F4C95D', INK, 0.3); ctx.restore();
    ctx.save(); ctx.translate(51.7, 23.5); ctx.rotate(0.4); oval(ctx, 0, 0, 1.9, 0.85, '#F2A154', INK, 0.3); ctx.restore();
  };

  // ---------- 场景：第二幕 · 专心小舞台 ----------

  function pencil(ctx, x, y, len, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    rr(ctx, -len / 2, -0.75, len - 1.7, 1.5, 0.3, color || YELLOW, INK, 0.42);
    poly(ctx, [[len / 2 - 1.7, -0.75], [len / 2, 0], [len / 2 - 1.7, 0.75]], '#F0D2B0', INK, 0.35);
    rr(ctx, -len / 2, -0.75, 1.25, 1.5, 0.3, '#E88B9A', INK, 0.3);
    ctx.restore();
  }

  function paperSheet(ctx, x, y, w, h, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    rr(ctx, -w / 2, -h / 2, w, h, 1.0, '#FFFDF5', '#C9B89E', 0.4);
    ctx.restore();
  }

  function deskSetup(ctx, x, y, w, h, topColor, frontColor) {
    rr(ctx, x, y + 2.4, w, h + 9, 2.0, frontColor || '#BE875A', INK, 0.55);
    rr(ctx, x - 1.5, y, w + 3, 3.2, 1.4, topColor || '#DCAF7F', INK, 0.5);
  }

  function drawCat(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    var c = '#F2A154';
    var dark = '#D27C3C';
    // 尾巴
    ctx.beginPath();
    ctx.moveTo(6.0, -7.5);
    ctx.bezierCurveTo(14.0, -9.0, 15.0, -18.5, 10.2, -20.2);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    dot(ctx, 9.6, -19.2, 1.3, dark);
    // 身体
    oval(ctx, 0, -8.2, 8.6, 6.3, c, INK, 0.55);
    // 腿
    rr(ctx, -6.4, -5.4, 3.3, 5.6, 1.5, c, INK, 0.45);
    rr(ctx, 3.1, -5.4, 3.3, 5.6, 1.5, c, INK, 0.45);
    oval(ctx, -4.8, -0.3, 2.3, 1.05, '#FFF4E4', INK, 0.35);
    oval(ctx, 4.8, -0.3, 2.3, 1.05, '#FFF4E4', INK, 0.35);
    // 条纹
    quad(ctx, -1.6, -13.2, -0.2, -11.3, -1.6, -9.7, dark, 1.0);
    quad(ctx, 2.3, -13.2, 3.6, -11.2, 2.4, -9.8, dark, 1.0);
    // 头
    circ(ctx, 0, -16.2, 5.55, c, INK, 0.55);
    poly(ctx, [[-5.0, -19.2], [-4.4, -24.2], [-1.2, -21.2]], c, INK, 0.5);
    poly(ctx, [[5.0, -19.2], [4.4, -24.2], [1.2, -21.2]], c, INK, 0.5);
    poly(ctx, [[-4.1, -20.6], [-4.0, -23.0], [-2.2, -21.4]], '#F5B5AF', null);
    poly(ctx, [[4.1, -20.6], [4.0, -23.0], [2.2, -21.4]], '#F5B5AF', null);
    ln(ctx, [[-3.2, -19.3], [-1.8, -18.7]], dark, 0.7);
    ln(ctx, [[0, -20.1], [0, -18.8]], dark, 0.7);
    ln(ctx, [[1.8, -18.7], [3.2, -19.3]], dark, 0.7);
    // 眼睛、鼻子与嘴
    circ(ctx, -2.15, -16.3, 0.85, '#FFFDF8', INK, 0.3);
    circ(ctx, 2.15, -16.3, 0.85, '#FFFDF8', INK, 0.3);
    dot(ctx, -2.3, -16.25, 0.48, INK);
    dot(ctx, 2.0, -16.25, 0.48, INK);
    oval(ctx, 0, -14.6, 1.55, 1.0, '#FFF5E7', null);
    poly(ctx, [[-0.55, -15.0], [0.55, -15.0], [0, -14.2]], '#E78686', INK, 0.25);
    quad(ctx, -0.9, -13.7, 0, -13.0, 0.9, -13.7, INK, 0.35);
    ln(ctx, [[-2.0, -14.2], [-5.7, -14.7]], INK, 0.3);
    ln(ctx, [[2.0, -14.2], [5.7, -14.7]], INK, 0.3);
    ln(ctx, [[-2.1, -13.6], [-5.4, -13.2]], INK, 0.3);
    ln(ctx, [[2.1, -13.6], [5.4, -13.2]], INK, 0.3);
    ctx.restore();
  }

  function yarnBall(ctx, x, y, r, color) {
    circ(ctx, x, y, r, color || '#8C72D6', INK, 0.5);
    arc(ctx, x, y, r * 0.74, -2.8, -1.1, 'rgba(255,255,255,0.6)', 0.45);
    arc(ctx, x, y, r * 0.55, 0.1, 1.8, 'rgba(255,255,255,0.6)', 0.45);
    arc(ctx, x, y, r * 0.78, 0.9, 2.5, 'rgba(45,50,77,0.35)', 0.42);
  }

  SCENES.yi_teach = function (ctx) {
    bg('#FBEAD0');
    ground(ctx, 43.5, '#D9B58F');
    // 窗与窗帘
    rr(ctx, 62, 5.5, 32, 22, 2, '#BFE7F2', INK, 0.55);
    rr(ctx, 64.4, 7.9, 27.2, 17.2, 1.2, '#CFF0F7', null);
    sun(ctx, 86, 11.5, 2.4, '#FFD15C', null);
    cloud(ctx, 73, 14, 0.5, WHITE);
    ln(ctx, [[78.4, 8], [78.4, 25]], '#FFF9EE', 1.05);
    ln(ctx, [[64.3, 16.6], [91.6, 16.6]], '#FFF9EE', 1.05);
    rr(ctx, 60, 27.2, 36, 2, 0.8, '#FFF9EE', INK, 0.4);
    // 窗帘
    ctx.beginPath(); ctx.moveTo(59, 4); ctx.lineTo(64.2, 4);
    ctx.quadraticCurveTo(62.4, 13, 64.0, 26.5); ctx.lineTo(58, 26.5); ctx.closePath();
    ctx.fillStyle = '#F1A5A2'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.45; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(92, 4); ctx.lineTo(97, 4); ctx.lineTo(97, 26.5); ctx.lineTo(92.4, 26.5);
    ctx.quadraticCurveTo(94, 14, 92, 4); ctx.closePath();
    ctx.fillStyle = '#F1A5A2'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.45; ctx.stroke();
    // 小椅子靠背
    rr(ctx, 24.5, 24.8, 21.0, 19, 6.5, '#D49B62', INK, 0.55);
    // 小满坐在书桌前画画
    drawCharacter(ctx, 'xiaoman', 35.5, 53.5, { dir: 1, scale: 0.93, face: 'focus', arms: 'pencilR' });
    // 书桌
    deskSetup(ctx, 15, 38.2, 80, 12.5, '#DCAF7F', '#C18B5F');
    // 画纸与小猫涂色画
    ctx.save();
    ctx.translate(55.5, 34.3);
    ctx.rotate(-0.06);
    rr(ctx, -12.8, -4.7, 25.6, 9.4, 1, '#FFFDF6', '#C8B79E', 0.4);
    // 小猫简笔画：圆头、耳朵、还没涂完的色块
    circ(ctx, 0.5, -0.5, 2.9, '#FFF4DF', '#8D715D', 0.38);
    poly(ctx, [[-2.2, -2.4], [-1.8, -5.0], [-0.1, -3.3]], '#F4C451', '#8D715D', 0.35);
    poly(ctx, [[3.2, -2.4], [2.8, -5.0], [1.1, -3.3]], '#F4C451', '#8D715D', 0.35);
    dot(ctx, -0.6, -0.9, 0.32, '#6F5749'); dot(ctx, 1.6, -0.9, 0.32, '#6F5749');
    quad(ctx, -0.4, 0.4, 0.5, 1.1, 1.4, 0.4, '#8D715D', 0.32);
    ln(ctx, [[-0.2, 0.5], [-4.2, -0.2]], '#8D715D', 0.25); ln(ctx, [[1.2, 0.5], [5.2, -0.1]], '#8D715D', 0.25);
    // 未涂完的太阳和青草
    arc(ctx, -8.1, -1.4, 2.1, 0, Math.PI * 2, '#F2A154', 0.55);
    ln(ctx, [[-8.1, -1.4], [-6.5, -2.6]], '#F2A154', 0.55);
    quad(ctx, -10.5, 2.7, -6, 1.2, -2.2, 2.8, '#7AB988', 0.6);
    quad(ctx, 5.2, 2.7, 8.0, 1.0, 10.7, 2.8, '#7AB988', 0.6);
    // 彩色蜡笔
    rr(ctx, 6.5, -3.7, 4.2, 0.9, 0.35, '#8C72D6', '#756051', 0.3);
    rr(ctx, 5.6, -2.3, 5.2, 0.9, 0.35, '#F2A154', '#756051', 0.3);
    ctx.restore();
    // 握蜡笔的手（盖在桌面上，形成前后关系）
    circ(ctx, 43.7, 35.8, 1.55, SKIN, INK, 0.42);
    pencil(ctx, 48.4, 34.1, 8.4, -0.5, ORANGE);
    // 笔筒
    rr(ctx, 22.8, 34.2, 6.2, 5.4, 1.1, '#77B6B1', INK, 0.45);
    pencil(ctx, 24.0, 31.9, 7.2, -0.15, RED);
    pencil(ctx, 25.8, 31.5, 7.5, 0.05, BLUE);
    pencil(ctx, 27.5, 32.0, 7.0, 0.24, YELLOW);
    // 台灯
    oval(ctx, 85.0, 38.0, 5.2, 1.25, '#3C8C87', INK, 0.45);
    ln(ctx, [[85, 37.6], [84, 30.2]], '#3C8C87', 1.0);
    poly(ctx, [[79.2, 30.4], [89.6, 30.4], [87.8, 24.8], [81.0, 24.8]], '#F4C95D', INK, 0.48);
    // 小盆栽与墙面小星星
    plant(ctx, 12.5, 39.0, 0.65, '#6EB38A', '#D99069');
    sparkle(ctx, 48, 12, 1.25, '#E9BA56');
    sparkle(ctx, 53, 19, 1.0, '#E9BA56');
  };

  SCENES.yi_quiz = function (ctx) {
    bg('#E6F0E3');
    ground(ctx, 43.5, '#CFB28F');
    // 黑板
    rr(ctx, 5, 6, 35.5, 24, 1.6, '#3F6B61', INK, 0.6);
    rr(ctx, 7.5, 8.5, 30.5, 19, 0.6, '#49786D', null);
    // 黑板上的圆点“题目”
    for (var b = 0; b < 5; b++) dot(ctx, 12 + b * 4.3, 15.2, 1.15, b < 3 ? '#F8E3A1' : 'rgba(255,255,255,0.25)');
    ln(ctx, [[11.5, 20.3], [34, 20.3]], 'rgba(248,227,161,0.75)', 0.55);
    circ(ctx, 16.5, 24, 2.1, null, 'rgba(248,227,161,0.65)', 0.48);
    circ(ctx, 24.0, 24, 2.1, null, 'rgba(248,227,161,0.65)', 0.48);
    ln(ctx, [[18.8, 24], [21.7, 24]], 'rgba(248,227,161,0.65)', 0.45);
    // 窗外嬉戏
    rr(ctx, 66.5, 5.5, 31, 25.5, 2.2, '#FFF8EC', INK, 0.55);
    rr(ctx, 68.7, 7.8, 26.6, 20.9, 1.2, '#BEE8F5', null);
    sun(ctx, 91, 11.3, 2.2, '#FFD15C', null);
    cloud(ctx, 73.5, 12, 0.45, WHITE);
    oval(ctx, 82, 28.3, 15, 2.6, '#A7D6A6', null);
    drawCharacter(ctx, 'friendA', 76.2, 28.2, { dir: 1, scale: 0.35, face: 'happy', arms: 'up' });
    drawCharacter(ctx, 'friendB', 84.2, 28.2, { dir: -1, scale: 0.37, face: 'excited', arms: 'up' });
    circ(ctx, 80.6, 20.6, 2.0, '#F2A154', INK, 0.38);
    quad(ctx, 77.6, 20.2, 79.5, 19.2, 82.6, 20.2, INK, 0.28);
    ln(ctx, [[79.1, 7.8], [79.1, 28.7]], '#FFF8EC', 1.1);
    ln(ctx, [[68.6, 18.2], [95.4, 18.2]], '#FFF8EC', 1.1);
    rr(ctx, 64.5, 30.6, 35.3, 2.1, 0.8, '#FFF8EC', INK, 0.4);
    // 窗外的欢呼声
    arc(ctx, 65.6, 20.0, 4.0, 2.55, 3.72, '#D5A547', 0.55);
    arc(ctx, 65.6, 20.0, 7.2, 2.58, 3.7, '#D5A547', 0.55);
    // 座椅靠背
    rr(ctx, 24.5, 24.8, 22, 19, 6.4, '#B5A27C', INK, 0.55);
    // 小安专心做题
    drawCharacter(ctx, 'xiaoan', 36.0, 53.5, { dir: 1, scale: 0.93, face: 'focus', arms: 'pencilR' });
    deskSetup(ctx, 15, 38.2, 78.5, 12.5, '#D7A878', '#B98458');
    // 练习纸与“点子图”
    ctx.save();
    ctx.translate(49.6, 34.6);
    ctx.rotate(-0.035);
    rr(ctx, -11.2, -5.1, 23.8, 9.7, 1, '#FFFDF6', '#C7B69C', 0.4);
    for (var r = 0; r < 2; r++) {
      for (var c = 0; c < 5; c++) {
        circ(ctx, -7.8 + c * 2.35, -2.0 + r * 3.5, 0.72, (r === 0 && c < 3) ? '#F2A154' : '#8DBFD0', '#7B6857', 0.22);
      }
    }
    ln(ctx, [[4.2, -2.2], [7.8, -2.2]], '#8A7767', 0.5);
    ctx.beginPath(); ctx.arc(7.8, 1.2, 1.55, 0, Math.PI * 1.72); ctx.strokeStyle = '#8A7767'; ctx.lineWidth = 0.55; ctx.stroke();
    dot(ctx, -4.8, 3.0, 0.45, '#E5654E'); dot(ctx, -1.3, 3.0, 0.45, '#E5654E');
    ctx.restore();
    circ(ctx, 44.3, 35.8, 1.55, SKIN, INK, 0.42);
    pencil(ctx, 49.0, 34.0, 8.5, -0.52, '#6CA56D');
    // 文具
    rr(ctx, 73.0, 35.2, 9.4, 2.2, 0.85, '#F3A5B8', INK, 0.42);
    rr(ctx, 73.0, 35.2, 4.3, 2.2, 0.85, '#8C72D6', INK, 0.36);
    // 地上盆栽
    plant(ctx, 9.5, 48.0, 0.85, '#63AC80', '#DA916C');
    sparkle(ctx, 60, 10, 1.2, '#E8B955');
  };

  SCENES.yi_review = function (ctx) {
    bg('#F7E6CE');
    ground(ctx, 43.5, '#D5AD85');
    oval(ctx, 49, 49, 38, 4.2, '#E8C2A3', null);
    // 阳台外的天空
    rr(ctx, 5.5, 5.5, 25, 29.5, 2, '#BDE6F2', INK, 0.55);
    rr(ctx, 7.8, 7.8, 20.4, 24.7, 1.2, '#CBF0F8', null);
    cloud(ctx, 16.5, 15, 0.65, WHITE);
    sun(ctx, 25.2, 10.8, 2.1, '#FFD15C', null);
    quad(ctx, 0, 31.5, 8, 25.0, 16, 31.8, '#A8D2A2', 1.0);
    quad(ctx, 13, 33.5, 22, 26.8, 35, 33.5, '#97C99A', 1.0);
    ln(ctx, [[18.0, 7.8], [18.0, 32.5]], '#FFF8EC', 1.0);
    rr(ctx, 3.5, 34.4, 29, 2.2, 0.8, '#FFF8EC', INK, 0.45);
    plant(ctx, 12.2, 36.4, 0.62, '#6EB487', '#D5946C');
    // 扶手椅靠背
    rr(ctx, 21, 22.5, 28, 24.5, 8, '#C8796C', INK, 0.55);
    rr(ctx, 18.8, 32.5, 5.3, 14.8, 2.4, '#B8685F', INK, 0.5);
    rr(ctx, 45.7, 32.5, 5.3, 14.8, 2.4, '#B8685F', INK, 0.5);
    // 奶奶专心织毛衣
    drawCharacter(ctx, 'grandma', 35, 48.3, {
      dir: 1, scale: 0.96, face: 'focus',
      arms: { L: [-5.6, -17.3, -8.2, -19.0], R: [5.6, -17.3, 8.2, -19.0] }
    });
    // 腿上的毛衣与毛线
    rr(ctx, 29.3, 36.3, 11.5, 8.8, 1.6, '#8C72D6', INK, 0.45);
    for (var s = 0; s < 3; s++) ln(ctx, [[30.6, 38.2 + s * 2.3], [39.4, 38.2 + s * 2.3]], 'rgba(255,255,255,0.28)', 0.45);
    // 毛线针交叉
    ln(ctx, [[26.2, 32.2], [43.8, 39.3]], '#E2C59B', 0.65);
    ln(ctx, [[44.0, 32.0], [26.5, 39.3]], '#E2C59B', 0.65);
    dot(ctx, 26.2, 32.2, 0.75, '#E5654E'); dot(ctx, 44.0, 32.0, 0.75, '#E5654E');
    quad(ctx, 40.2, 41.8, 47.5, 47.0, 50.0, 46.2, '#8C72D6', 0.55);
    yarnBall(ctx, 52.2, 47.2, 3.0, '#8C72D6');
    // 电视柜与电视
    rr(ctx, 65.5, 38.2, 30.5, 8.8, 1.6, '#9B775C', INK, 0.5);
    rr(ctx, 69.5, 45.0, 3.0, 4.5, 0.8, '#7B5B46', INK, 0.4);
    rr(ctx, 88.5, 45.0, 3.0, 4.5, 0.8, '#7B5B46', INK, 0.4);
    rr(ctx, 64.5, 15.3, 32.2, 22.4, 2.6, '#333E51', INK, 0.6);
    rr(ctx, 67.0, 17.8, 27.2, 17.1, 1.3, '#68B172', null);
    // 电视里的球赛：草地、白线、足球
    ln(ctx, [[80.6, 17.9], [80.6, 34.8]], 'rgba(255,255,255,0.55)', 0.45);
    circ(ctx, 80.6, 26.3, 4.1, null, 'rgba(255,255,255,0.65)', 0.42);
    ln(ctx, [[67.2, 26.3], [94.0, 26.3]], 'rgba(255,255,255,0.55)', 0.42);
    circ(ctx, 86.4, 24.0, 2.35, WHITE, INK, 0.4);
    poly(ctx, [[85.5, 23.0], [87.2, 23.0], [87.9, 24.8], [86.5, 25.8], [84.9, 25.0]], INK, null);
    ln(ctx, [[86.6, 21.8], [85.8, 23.0]], INK, 0.3);
    // 电视声音（传向奶奶，但她没分心）
    arc(ctx, 66.0, 26.5, 3.2, 2.2, 3.68, '#D5A547', 0.5);
    arc(ctx, 66.0, 26.5, 5.6, 2.22, 3.68, '#D5A547', 0.5);
    // 电视柜上的小摆件
    plant(ctx, 74.2, 38.1, 0.55, '#6EB287', '#E1A275');
    rr(ctx, 88.8, 35.8, 4.2, 2.6, 0.5, '#F4C95D', INK, 0.35);
    // 墙上的小挂画
    rr(ctx, 43.5, 7.0, 13.0, 10.0, 1.0, '#FFF5E3', INK, 0.45);
    poly(ctx, [[46.0, 14.0], [50.0, 9.4], [54.0, 14.0]], '#8FC5A0', null);
    dot(ctx, 52.6, 10.2, 1.2, '#F4C95D');
  };

  SCENES.san_teach = function (ctx) {
    bg('#F9E8CD');
    ground(ctx, 43.5, '#DAB18A');
    // 窗外云朵与飞鸟
    rr(ctx, 65, 5.5, 31.5, 24.5, 2, '#FFF8EC', INK, 0.55);
    rr(ctx, 67.2, 7.8, 27.1, 19.9, 1.2, '#BDE7F4', null);
    cloud(ctx, 74.5, 13.5, 0.62, WHITE);
    cloud(ctx, 86.0, 18.0, 0.45, WHITE);
    quad(ctx, 78.3, 11.5, 80.4, 9.7, 82.5, 11.5, '#618CA0', 0.45);
    quad(ctx, 82.3, 11.5, 84.3, 9.9, 86.3, 11.6, '#618CA0', 0.45);
    ln(ctx, [[80.5, 7.8], [80.5, 27.6]], '#FFF8EC', 1.1);
    rr(ctx, 63, 30.0, 35.8, 2, 0.8, '#FFF8EC', INK, 0.4);
    // 墙上的挂钟：时间慢慢过去
    clock(ctx, 12.5, 14.4, 7.0, 8, 5, '#E3B45F', '#FFF8EA');
    // 文具角
    rr(ctx, 2.5, 31.8, 10.5, 2.0, 0.7, '#D2A477', INK, 0.4);
    rr(ctx, 4.0, 23.8, 2.1, 8.2, 0.7, '#77B7AF', INK, 0.38);
    rr(ctx, 7.8, 25.0, 2.3, 7.0, 0.7, '#F3A6B7', INK, 0.38);
    rr(ctx, 4.0, 21.8, 2.2, 5.2, 0.8, '#F4C95D', INK, 0.38);
    // 椅子与小安
    rr(ctx, 27.5, 24.8, 22.0, 19, 6.4, '#CAA26C', INK, 0.55);
    drawCharacter(ctx, 'xiaoan', 40.2, 53.5, { dir: 1, scale: 0.92, face: 'distracted', arms: 'pencilR' });
    deskSetup(ctx, 15.5, 38.2, 80, 12.5, '#D9AB7A', '#BE895B');
    // 作业纸：写了一部分，又画起了小星星
    ctx.save();
    ctx.translate(51.2, 34.4);
    ctx.rotate(0.045);
    rr(ctx, -12.5, -4.8, 25.2, 9.6, 1, '#FFFDF6', '#C7B69C', 0.4);
    ln(ctx, [[-9.4, -2.5], [-1.5, -2.5]], '#9A8B7D', 0.45);
    ln(ctx, [[-9.4, -0.5], [-3.4, -0.5]], '#9A8B7D', 0.45);
    ln(ctx, [[-9.4, 1.5], [-0.9, 1.5]], '#9A8B7D', 0.45);
    // 涂鸦星星与云
    star(ctx, 5.2, -1.3, 2.7, null, '#8A7767', 0.2);
    quad(ctx, 2.6, 2.4, 4.4, 0.7, 6.2, 2.4, '#8A7767', 0.42);
    quad(ctx, 6.1, 2.4, 7.8, 0.9, 9.6, 2.4, '#8A7767', 0.42);
    ctx.restore();
    // 橡皮在纸边滚来滚去
    ctx.save(); ctx.translate(63.6, 36.3); ctx.rotate(0.32);
    rr(ctx, -2.2, -1.2, 4.4, 2.4, 0.6, '#F3A5B8', INK, 0.4);
    rr(ctx, -1.4, -1.2, 2.8, 2.4, 0.4, '#7EAEDB', null);
    ctx.restore();
    quad(ctx, 65.8, 32.8, 68.4, 31.6, 70.4, 33.0, '#B58A62', 0.45);
    circ(ctx, 44.5, 35.8, 1.55, SKIN, INK, 0.42);
    pencil(ctx, 46.8, 33.4, 8.4, -0.95, '#7EAEDB');
    // 小脑袋里的两个念头：玩具和窗外的云
    bubble(ctx, 22.0, 2.8, 15.2, 10.2, 4.8, '#FFF8EC', 'left');
    // 小飞机
    poly(ctx, [[25.0, 9.8], [33.2, 6.5], [29.8, 11.0]], RED, INK, 0.38);
    poly(ctx, [[25.0, 9.8], [33.2, 6.5], [28.5, 8.8]], '#F4C95D', INK, 0.32);
    bubble(ctx, 41.5, 2.6, 17.4, 10.0, 5.0, '#FFF8EC', 'left');
    // 云朵
    circ(ctx, 46.2, 8.5, 1.6, '#A8D5EC', INK, 0.3);
    circ(ctx, 49.4, 7.3, 2.25, '#A8D5EC', INK, 0.3);
    circ(ctx, 53.0, 8.6, 1.55, '#A8D5EC', INK, 0.3);
    rr(ctx, 45.0, 8.2, 9.5, 2.0, 1.0, '#A8D5EC', INK, 0.3);
    // 思绪小泡泡
    dot(ctx, 48.0, 15.0, 0.85, '#FFF8EC');
    dot(ctx, 45.1, 18.4, 0.55, '#FFF8EC');
    dot(ctx, 26.8, 15.4, 0.85, '#FFF8EC');
    sparkle(ctx, 60.0, 10.6, 1.1, '#E8B955');
    sparkle(ctx, 31.2, 20.3, 0.9, '#E8B955');
  };

  SCENES.san_quiz = function (ctx) {
    bg('#F7E5C9');
    ground(ctx, 43.5, '#D9B28B');
    // 打饭窗口与墙砖
    rr(ctx, 0, 0, 100, 12, 0, '#F3E3C9', null);
    for (var t = 0; t < 6; t++) ln(ctx, [[t * 20 + 8, 0], [t * 20 + 8, 10]], 'rgba(205,170,128,0.45)', 0.4);
    rr(ctx, 3, 10, 26, 27, 2, '#BFDDE3', INK, 0.5);
    rr(ctx, 5.2, 12.2, 21.6, 22.8, 1.2, '#D5EDF2', null);
    // 冒热气的大汤锅
    rr(ctx, 2.0, 31.2, 30, 12.2, 2, '#B6C4CD', INK, 0.55);
    rr(ctx, 0.5, 29.8, 33, 2.8, 1.2, '#E6EEF1', INK, 0.5);
    rr(ctx, 7.2, 25.5, 18.8, 5.2, 2.0, '#D8E3E8', INK, 0.45);
    oval(ctx, 16.6, 25.4, 9.2, 1.4, '#F0B25F', INK, 0.4);
    dot(ctx, 12.5, 25.1, 0.65, '#79B46F'); dot(ctx, 20.3, 25.2, 0.55, '#F3D676');
    quad(ctx, 10.0, 22.0, 8.8, 19.2, 10.6, 17.0, '#FFFFFF', 0.65);
    quad(ctx, 16.0, 21.8, 17.4, 18.8, 15.4, 16.0, '#FFFFFF', 0.65);
    quad(ctx, 22.0, 22.2, 20.8, 19.4, 22.7, 17.4, '#FFFFFF', 0.65);
    // 窗口边的一摞餐盘
    for (var p = 0; p < 3; p++) rr(ctx, 4.8 + p * 0.6, 39.0 + p * 1.4, 10.5, 1.2, 0.6, '#EFC68C', INK, 0.36);
    // 打饭台
    rr(ctx, 0, 35.8, 35.8, 3.0, 1.1, '#E9C48F', INK, 0.5);
    // 小满在后面笑着打招呼
    drawCharacter(ctx, 'xiaoman', 77.5, 48.2, {
      dir: -1, scale: 0.96, face: 'happy', lean: -0.03,
      arms: armsMix('down', null, [10.8, -31.2, 11, -26])
    });
    quad(ctx, 69.3, 20.8, 71.6, 19.4, 73.8, 21.0, '#7E6D63', 0.48);
    quad(ctx, 68.2, 24.0, 70.5, 22.8, 72.8, 24.1, '#7E6D63', 0.48);
    // 小安端着汤，却回头聊天
    drawCharacter(ctx, 'xiaoan', 43.0, 49.8, {
      dir: 1, scale: 1.0, face: 'surprise', lean: 0.02,
      arms: { L: [-5.1, -15.9, -8.1, -19.3], R: [5.1, -15.9, 8.1, -19.3] }
    });
    sweat(ctx, 53.0, 15.9, 1.15);
    // 托盘与倾斜的汤碗
    ctx.save();
    ctx.translate(45.2, 34.3);
    ctx.rotate(-0.035);
    rr(ctx, -13.8, -1.5, 27.6, 3.8, 1.7, '#E7A46C', INK, 0.48);
    ctx.restore();
    ctx.save();
    ctx.translate(44.8, 30.9);
    ctx.rotate(0.23);
    // 碗
    ctx.beginPath();
    ctx.moveTo(-5.6, -1.1); ctx.quadraticCurveTo(-5.0, 4.2, 0, 4.4);
    ctx.quadraticCurveTo(5.0, 4.2, 5.6, -1.1); ctx.closePath();
    ctx.fillStyle = '#FFF9F0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.48; ctx.stroke();
    oval(ctx, 0, -1.0, 5.6, 1.65, '#F2B25D', INK, 0.42);
    rr(ctx, -5.7, -1.7, 11.4, 1.05, 0.4, '#76B4C2', INK, 0.3);
    dot(ctx, 1.0, -1.0, 0.6, '#79B46F');
    ctx.restore();
    // 洒出来的汤滴与晃动线
    oval(ctx, 52.5, 30.0, 1.25, 0.7, '#F2B25D', INK, 0.32);
    oval(ctx, 55.2, 31.8, 0.95, 0.55, '#F2B25D', INK, 0.3);
    dot(ctx, 57.0, 34.3, 0.55, '#F2B25D');
    oval(ctx, 50.3, 32.3, 0.7, 0.45, '#F2B25D', null);
    ln(ctx, [[37.6, 25.8], [34.5, 24.6]], '#F3D28B', 0.5);
    ln(ctx, [[38.0, 29.3], [34.6, 29.9]], '#F3D28B', 0.5);
    // 远处课桌的一角
    rr(ctx, 0, 43.0, 8.5, 11.0, 1.5, '#C99466', INK, 0.4);
  };

  SCENES.san_review = function (ctx) {
    bg('#DDF2DF');
    cloud(ctx, 38, 8, 0.68, '#F9FCF8');
    // 花园树冠与篱笆
    circ(ctx, 92, 5, 11.5, '#77BB8C', null);
    circ(ctx, 79, 3, 8.2, '#8CCB9B', null);
    rr(ctx, 3, 34.5, 49, 2.0, 0.8, '#D9BC93', INK, 0.35);
    for (var f = 0; f < 8; f++) rr(ctx, 4 + f * 6.2, 30.8, 2.1, 9.2, 1.0, '#E9D1AC', '#C8A77B', 0.35);
    ground(ctx, 38, '#99D2A5');
    // 池塘
    ctx.beginPath();
    ctx.moveTo(60, 45.5);
    ctx.quadraticCurveTo(67, 38.5, 78, 41.2);
    ctx.quadraticCurveTo(89, 38.5, 100, 42.5);
    ctx.lineTo(100, 54); ctx.lineTo(61, 54); ctx.closePath();
    ctx.fillStyle = '#78C7DA'; ctx.fill();
    ctx.strokeStyle = '#4B9AB4'; ctx.lineWidth = 0.5; ctx.stroke();
    oval(ctx, 80, 43, 8, 1.6, null, '#BCEAF2', 0.5);
    oval(ctx, 86, 49.2, 9.4, 1.8, null, '#BFEAF2', 0.45);
    // 池塘边的芦苇与石头
    ctx.fillStyle = '#A6C5B8'; oval(ctx, 58.5, 45.3, 4.2, 2.3, '#B4CFC2', INK, 0.35);
    oval(ctx, 96.5, 44.5, 4.8, 2.1, '#B4CFC2', INK, 0.35);
    quad(ctx, 95.0, 41.5, 93.0, 34.0, 95.6, 28.5, '#5D9B75', 0.75);
    quad(ctx, 97.0, 42.0, 97.2, 35.0, 99.0, 31.0, '#5D9B75', 0.7);
    oval(ctx, 95.6, 28.8, 1.2, 3.0, '#A8704F', INK, 0.35);
    // 小鱼
    ctx.save();
    ctx.translate(82.5, 46.0);
    ctx.rotate(-0.15);
    poly(ctx, [[-4.2, 0], [-8.1, -2.5], [-7.2, 0], [-8.1, 2.5]], '#F28B55', INK, 0.42);
    oval(ctx, 0, 0, 4.6, 2.4, '#F7A05B', INK, 0.45);
    dot(ctx, 1.9, -0.4, 0.55, WHITE); dot(ctx, 2.1, -0.35, 0.28, INK);
    quad(ctx, -0.4, -2.1, 0.4, -3.1, 1.4, -2.1, '#E5654E', INK, 0.28);
    ctx.restore();
    // 蝴蝶
    ctx.save();
    ctx.translate(20.5, 15.0);
    ctx.rotate(-0.25);
    oval(ctx, -2.2, -1.1, 2.2, 3.0, '#F3A5B8', INK, 0.38);
    oval(ctx, 2.2, -1.1, 2.2, 3.0, '#F3A5B8', INK, 0.38);
    oval(ctx, -1.5, 2.0, 1.5, 2.0, '#F4C95D', INK, 0.35);
    oval(ctx, 1.5, 2.0, 1.5, 2.0, '#F4C95D', INK, 0.35);
    ln(ctx, [[0, -2.8], [0, 4.0]], INK, 0.55);
    quad(ctx, 0, -2.8, -1.6, -4.6, -2.6, -4.0, INK, 0.3);
    quad(ctx, 0, -2.8, 1.6, -4.6, 2.6, -4.0, INK, 0.3);
    ctx.restore();
    // 三心二意的小猫：身体朝着蝴蝶，魂儿又飞到池塘
    // 左侧扑蝴蝶的残影弧线
    arc(ctx, 36, 37, 9.5, 3.5, 5.1, 'rgba(229,101,78,0.6)', 0.65);
    arc(ctx, 36, 37, 12.2, 3.55, 4.9, 'rgba(229,101,78,0.32)', 0.55);
    // 右侧望向鱼的残影弧线
    arc(ctx, 65, 38, 9.0, -1.1, 0.45, 'rgba(47,146,136,0.62)', 0.65);
    arc(ctx, 65, 38, 11.8, -1.0, 0.36, 'rgba(47,146,136,0.32)', 0.55);
    // 地面小爪印，朝两个方向分散
    [[31.5, 47.2, -0.4], [34.2, 49.6, 0.1], [61.0, 46.3, 0.5], [64.8, 48.8, 0.85]].forEach(function (p) {
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(p[2]);
      dot(ctx, 0, 0, 1.0, '#72B487'); dot(ctx, -1.4, -1.1, 0.55, '#72B487'); dot(ctx, 0, -1.7, 0.55, '#72B487'); dot(ctx, 1.4, -1.1, 0.55, '#72B487');
      ctx.restore();
    });
    // 小猫主体
    drawCat(ctx, 51, 49.6, 1.13);
    // 额头旁的小问号与小汗珠，强化“忙来忙去没捉到”
    arc(ctx, 56.8, 18.5, 2.3, -1.9, 0.55, '#6D7C8E', 0.62);
    ln(ctx, [[57.4, 19.2], [57.8, 21.0]], '#6D7C8E', 0.62);
    dot(ctx, 57.9, 22.6, 0.55, '#6D7C8E');
    // 草与小雏菊
    quad(ctx, 8, 48, 9, 43.5, 8.0, 41.5, '#5EA77A', 0.65);
    quad(ctx, 12, 48, 12.5, 44, 14.3, 42.4, '#5EA77A', 0.65);
    [[7.5, 43.0, WHITE], [15.2, 43.8, PINK], [38.0, 52.6, YELLOW], [74.5, 51.8, WHITE]].forEach(function (p) {
      circ(ctx, p[0], p[1], 1.25, p[2], null);
      dot(ctx, p[0], p[1], 0.55, '#F4C95D');
    });
  };

  function watermelonSlice(ctx, x, y, s, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.scale(s, s);
    // 红瓤
    ctx.beginPath();
    ctx.arc(0, 0, 6.0, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#F06B64'; ctx.fill();
    ctx.strokeStyle = '#8F3D43'; ctx.lineWidth = 0.45; ctx.stroke();
    // 绿皮
    ctx.beginPath();
    ctx.arc(0, 0.8, 6.7, Math.PI, 0);
    ctx.strokeStyle = '#3C8C62'; ctx.lineWidth = 1.9; ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0.2, 6.55, Math.PI, 0);
    ctx.strokeStyle = '#D9E6BC'; ctx.lineWidth = 0.8; ctx.stroke();
    // 瓜籽
    oval(ctx, -2.8, -2.1, 0.5, 0.9, INK, null);
    oval(ctx, -0.6, -3.2, 0.5, 0.9, INK, null);
    oval(ctx, 2.0, -2.4, 0.5, 0.9, INK, null);
    oval(ctx, 3.7, -1.4, 0.45, 0.78, INK, null);
    ctx.restore();
  }

  SCENES.jin_teach = function (ctx) {
    bg('#FFF0D6');
    ground(ctx, 42.5, '#DDB790');
    // 厨房墙砖与吊灯
    for (var i = 0; i < 4; i++) ln(ctx, [[0, 30.0 + i * 3.2], [100, 30.0 + i * 3.2]], 'rgba(220,181,137,0.45)', 0.38);
    for (var j = 0; j < 10; j++) ln(ctx, [[j * 11 + 2, 30.0], [j * 11 + 2, 42.5]], 'rgba(220,181,137,0.35)', 0.34);
    ln(ctx, [[50, 0], [50, 7]], '#B38C66', 0.7);
    poly(ctx, [[44.5, 7], [55.5, 7], [52.0, 12.5], [48.0, 12.5]], '#E7A75D', INK, 0.5);
    // 墙上的小搁架
    rr(ctx, 80, 12.5, 16, 2.0, 0.7, '#D8AA76', INK, 0.4);
    rr(ctx, 82, 8.4, 3.0, 4.1, 0.6, '#8C72D6', INK, 0.35);
    rr(ctx, 86, 7.6, 3.1, 4.9, 0.6, '#E77B6B', INK, 0.35);
    rr(ctx, 90.4, 9.3, 3.0, 3.2, 0.6, '#77B8B0', INK, 0.35);
    // 奶奶端来热汤面
    drawCharacter(ctx, 'grandma', 15.5, 46.2, {
      dir: 1, scale: 0.97, face: 'happy', arms: 'open'
    });
    // 小满坐在餐桌后，期待地捧起碗
    drawCharacter(ctx, 'xiaoman', 42.8, 47.3, { dir: 1, scale: 0.95, face: 'happy', arms: 'hold' });
    // 餐桌
    rr(ctx, 31.5, 39.0, 63.5, 3.4, 1.6, '#DAA673', INK, 0.48);
    rr(ctx, 33.0, 42.4, 60.5, 11.6, 2.0, '#C69062', INK, 0.5);
    // 大汤碗
    ctx.save();
    ctx.translate(53.4, 35.3);
    ctx.beginPath();
    ctx.moveTo(-13.0, -3.2); ctx.quadraticCurveTo(-12.0, 5.2, 0, 5.7);
    ctx.quadraticCurveTo(12.0, 5.2, 13.0, -3.2); ctx.closePath();
    ctx.fillStyle = '#FFF9EF'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.58; ctx.stroke();
    oval(ctx, 0, -3.2, 13.0, 2.8, '#F6D68C', INK, 0.5);
    // 汤面、鸡蛋与青菜
    oval(ctx, 0, -2.8, 10.8, 2.0, '#F0B460', null);
    quad(ctx, -7.5, -2.4, -4.8, -4.6, -1.2, -2.6, '#F7E5A5', 0.8);
    quad(ctx, -3.0, -2.2, 1.0, -4.3, 4.6, -2.2, '#F7E5A5', 0.8);
    quad(ctx, 2.5, -2.8, 5.7, -4.2, 8.2, -2.6, '#F7E5A5', 0.8);
    oval(ctx, 4.6, -3.1, 3.1, 1.7, '#FFF7E8', INK, 0.3);
    circ(ctx, 4.8, -3.1, 1.1, '#F4C451', null);
    oval(ctx, -5.2, -3.5, 2.1, 1.2, '#78B774', INK, 0.3);
    oval(ctx, 7.5, -2.4, 1.9, 0.85, '#7CBD7E', INK, 0.3);
    // 碗边小花纹
    ln(ctx, [[-8.8, 0.2], [8.8, 0.2]], '#E7B75D', 0.55);
    ctx.restore();
    // 筷子夹起一绺面条，递向小满
    ln(ctx, [[51.5, 32.8], [38.2, 26.7]], '#A56B47', 0.85);
    ln(ctx, [[52.6, 32.2], [39.3, 25.5]], '#A56B47', 0.85);
    quad(ctx, 43.3, 30.2, 42.2, 24.6, 43.1, 20.8, '#F4D37D', 0.75);
    quad(ctx, 45.0, 30.5, 45.8, 25.6, 44.1, 21.6, '#F4D37D', 0.75);
    quad(ctx, 46.7, 31.0, 48.2, 27.3, 45.7, 23.2, '#F4D37D', 0.75);
    // 握筷子的手与另一只扶碗的小手
    circ(ctx, 51.3, 31.9, 1.7, SKIN, INK, 0.42);
    circ(ctx, 41.4, 37.2, 1.65, SKIN, INK, 0.42);
    // 热腾腾的蒸汽
    quad(ctx, 39.4, 27.6, 36.4, 24.2, 39.0, 20.0, 'rgba(255,255,255,0.95)', 0.95);
    quad(ctx, 55.2, 27.8, 58.4, 23.8, 55.3, 19.6, 'rgba(255,255,255,0.95)', 0.95);
    quad(ctx, 62.2, 29.5, 64.8, 26.2, 62.7, 23.0, 'rgba(255,255,255,0.9)', 0.85);
    // 小满吃得很香的闪光
    sparkle(ctx, 35.2, 16.2, 1.7, '#F1B746');
    sparkle(ctx, 64.0, 17.0, 1.15, '#F1B746');
    sparkle(ctx, 55.0, 12.8, 0.95, '#F1B746');
    // 小菜碟
    oval(ctx, 82.2, 37.3, 6.5, 1.6, '#FFF9EF', INK, 0.4);
    oval(ctx, 80.2, 36.4, 1.5, 1.0, '#71B675', INK, 0.28);
    oval(ctx, 83.7, 36.1, 1.65, 1.05, '#E9846D', INK, 0.28);
  };

  SCENES.jin_quiz = function (ctx) {
    bg('#F2E3CC');
    ground(ctx, 43.5, '#D4B18C');
    // 弧形书架与书
    rr(ctx, 3.5, 4.5, 93, 31.5, 2.2, '#C9A47A', INK, 0.55);
    rr(ctx, 6, 7, 88, 26, 0.8, '#E7CBA5', null);
    var bookColors = ['#E77A69', '#F2B356', '#6FAE9E', '#8C78C7', '#E895A8', '#77A8D5', '#97BE79'];
    for (var row = 0; row < 2; row++) {
      var shelfY = 17.2 + row * 12.8;
      ln(ctx, [[6.5, shelfY], [93.5, shelfY]], '#B38B63', 0.9);
      var x = 8.3;
      var k = row * 4;
      while (x < 91.2) {
        var bw = 2.4 + ((k * 7) % 5) * 0.36;
        var bh = 6.0 + ((k * 11 + row * 5) % 7) * 0.62;
        if (k % 9 === 6) {
          // 偶尔横放的一摞书
          rr(ctx, x, shelfY - 4.0, 7.2, 1.5, 0.35, bookColors[k % bookColors.length], INK, 0.3);
          rr(ctx, x + 0.6, shelfY - 5.8, 6.3, 1.5, 0.35, bookColors[(k + 2) % bookColors.length], INK, 0.3);
          x += 8.7;
        } else {
          rr(ctx, x, shelfY - bh - 0.3, bw, bh, 0.35, bookColors[k % bookColors.length], INK, 0.3);
          ln(ctx, [[x + 0.45, shelfY - bh + 1.2], [x + bw - 0.45, shelfY - bh + 1.2]], 'rgba(255,255,255,0.55)', 0.3);
          x += bw + 0.5;
        }
        k++;
      }
    }
    // 地毯与豆袋沙发
    oval(ctx, 50, 49.3, 37, 4.3, '#D99B82', null);
    rr(ctx, 37.5, 20, 12, 28, 4.5, '#D89476', INK, 0.55);
    rr(ctx, 34, 19, 9.5, 31, 4.0, '#E6A78A', INK, 0.52);
    rr(ctx, 56.5, 19, 9.5, 31, 4.0, '#E6A78A', INK, 0.52);
    // 小安窝在沙发里读故事
    drawCharacter(ctx, 'xiaoan', 46.2, 45.0, {
      dir: 1, scale: 0.94, face: 'happy',
      arms: { L: [-5.8, -17.6, -8.4, -19.5], R: [5.8, -17.6, 8.4, -19.5] }
    });
    // 豆袋前沿盖住腿，形成窝坐的姿势
    oval(ctx, 48.4, 47.3, 24.0, 6.7, '#E7A98D', INK, 0.55);
    quad(ctx, 31.5, 45.8, 40.5, 41.5, 49.2, 45.6, '#D89176', 0.55);
    quad(ctx, 49.2, 45.6, 58.5, 41.5, 68.0, 46.0, '#D89176', 0.55);
    // 打开的故事书
    openBook(ctx, 47.8, 33.3, 21.2, 10.6, '#3D8C84', '#FFF8E8');
    star(ctx, 43.4, 32.1, 1.3, '#F4C95D', null, 0.2);
    // 小手下缘
    circ(ctx, 37.4, 35.4, 1.55, SKIN, INK, 0.4);
    circ(ctx, 58.2, 35.4, 1.55, SKIN, INK, 0.4);
    // 思绪泡泡：故事里的火箭冒险
    bubble(ctx, 64.5, 2.8, 28.5, 15.8, 7.2, '#FFF9EE', 'left');
    ctx.save();
    ctx.translate(80.2, 10.6);
    ctx.rotate(0.38);
    // 火箭
    poly(ctx, [[0, -5.8], [3.2, 1.4], [2.4, 4.0], [-2.4, 4.0], [-3.2, 1.4]], '#FFF9EE', INK, 0.55);
    poly(ctx, [[-3.2, 1.2], [-6.3, 4.5], [-2.6, 4.0]], '#E77A69', INK, 0.45);
    poly(ctx, [[3.2, 1.2], [6.3, 4.5], [2.6, 4.0]], '#E77A69', INK, 0.45);
    circ(ctx, 0, -0.8, 1.5, '#8FC7DF', INK, 0.38);
    poly(ctx, [[-1.7, 4.2], [0, 8.6], [1.7, 4.2]], '#F4C95D', null);
    poly(ctx, [[-0.8, 4.2], [0, 6.6], [0.8, 4.2]], '#E5654E', null);
    ctx.restore();
    // 火箭周围的小星星与小行星
    sparkle(ctx, 70.8, 8.3, 1.25, '#F1B746');
    sparkle(ctx, 91.5, 11.8, 1.0, '#F1B746');
    circ(ctx, 73.2, 14.6, 1.45, '#B59AD9', INK, 0.35);
    quad(ctx, 89.0, 7.2, 91.8, 5.3, 94.2, 7.3, '#C5B1E2', 0.85);
    // 思绪连接的小泡泡
    dot(ctx, 58.0, 11.6, 1.25, '#FFF9EE');
    dot(ctx, 54.0, 15.0, 1.0, '#FFF9EE');
    dot(ctx, 50.7, 18.2, 0.75, '#FFF9EE');
    // 小台灯
    rr(ctx, 9.2, 42.3, 12.2, 2.2, 0.8, '#9B775C', INK, 0.4);
    ln(ctx, [[15.3, 42.2], [15.3, 35.4]], '#9B775C', 0.9);
    poly(ctx, [[10.8, 35.5], [19.8, 35.5], [18.2, 29.8], [12.4, 29.8]], '#F4C95D', INK, 0.48);
    ctx.save(); ctx.globalAlpha = 0.18; poly(ctx, [[12.4, 36], [18.2, 36], [23.2, 46], [7.4, 46]], '#FFE8A6', null); ctx.restore();
  };

  SCENES.jin_review = function (ctx) {
    bg('#FAEBD5');
    ground(ctx, 43.5, '#D9B690');
    oval(ctx, 50, 50.2, 43, 4.2, '#E9C6A4', null);
    // 沙发与抱枕
    rr(ctx, 48, 28.0, 46, 21.5, 8.0, '#8EB9A5', INK, 0.55);
    rr(ctx, 53.0, 25.7, 13.0, 13.0, 3.6, '#F1B55F', INK, 0.48);
    rr(ctx, 79.5, 26.0, 11.0, 12.0, 3.3, '#E99A9B', INK, 0.45);
    rr(ctx, 45.0, 34.5, 6.0, 19.0, 2.6, '#7EA793', INK, 0.48);
    rr(ctx, 90.0, 34.5, 6.0, 19.0, 2.6, '#7EA793', INK, 0.48);
    // 爷爷讲《西游记》，讲得眉飞色舞
    drawCharacter(ctx, 'grandpa', 21.5, 48.0, {
      dir: 1, scale: 0.98, face: 'happy', lean: -0.025,
      arms: { L: [-9.5, -20.0, -9.4, -22.4], R: [12.2, -29.5, 10.8, -24.8] }
    });
    // 爷爷手里的书（讲故事的道具）
    ctx.save();
    ctx.translate(30.8, 29.8);
    ctx.rotate(0.3);
    rr(ctx, -3.7, -4.3, 7.4, 8.8, 1.0, '#E26F5C', INK, 0.48);
    ln(ctx, [[-2.3, -2.0], [2.2, -2.0]], '#F9E5A6', 0.55);
    ln(ctx, [[-2.3, 0.3], [1.0, 0.3]], '#F9E5A6', 0.55);
    star(ctx, 0.7, 2.4, 1.2, '#F4C95D', null, 0.1);
    ctx.restore();
    // 思绪泡泡里的孙悟空
    bubble(ctx, 35.0, 2.9, 23.8, 16.2, 7.5, '#FFF9EE', 'left');
    // 金色祥云
    ctx.save();
    ctx.translate(46.8, 14.5);
    circ(ctx, -5.6, 0, 2.6, '#F6D27A', null);
    circ(ctx, -2.0, -0.5, 3.2, '#F6D27A', null);
    circ(ctx, 2.4, 0.1, 2.8, '#F6D27A', null);
    circ(ctx, 5.8, 0.2, 2.0, '#F6D27A', null);
    rr(ctx, -6.0, -0.2, 12.0, 2.8, 1.4, '#F6D27A', null);
    // 金箍棒
    ln(ctx, [[6.8, -6.4], [10.2, 3.8]], '#E5654E', 1.15);
    dot(ctx, 6.8, -6.4, 0.9, '#F4C95D'); dot(ctx, 10.2, 3.8, 0.9, '#F4C95D');
    // 悟空的小脸
    circ(ctx, -1.0, -6.9, 4.2, '#B77A50', INK, 0.45);
    circ(ctx, -4.3, -7.7, 1.3, '#B77A50', INK, 0.38);
    circ(ctx, 2.3, -7.7, 1.3, '#B77A50', INK, 0.38);
    ctx.beginPath();
    ctx.ellipse(-1.0, -6.5, 3.0, 2.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#F7D8B6'; ctx.fill();
    // 金箍
    ctx.beginPath(); ctx.arc(-1.0, -7.2, 4.35, Math.PI * 1.06, Math.PI * 1.94);
    ctx.strokeStyle = '#F4C95D'; ctx.lineWidth = 1.2; ctx.stroke();
    dot(ctx, -2.1, -6.6, 0.45, INK); dot(ctx, 0.3, -6.6, 0.45, INK);
    quad(ctx, -2.2, -5.0, -1.0, -4.2, 0.4, -5.0, INK, 0.42);
    ctx.restore();
    sparkle(ctx, 40.2, 7.6, 1.1, '#EFB544');
    sparkle(ctx, 55.0, 10.2, 0.95, '#EFB544');
    // 小满抱着西瓜，听得津津有味
    drawCharacter(ctx, 'xiaoman', 70.0, 47.2, {
      dir: -1, scale: 0.97, face: 'happy',
      arms: { L: [-5.1, -17.0, -8.0, -19.5], R: [5.1, -17.0, 8.0, -19.5] }
    });
    watermelonSlice(ctx, 60.6, 35.1, 1.15, 1.17);
    circ(ctx, 63.0, 36.0, 1.65, SKIN, INK, 0.42);
    // 西瓜汁的小水滴与好吃的小闪光
    oval(ctx, 56.2, 42.7, 0.65, 0.42, '#F18A7C', null);
    sparkle(ctx, 87.5, 25.1, 1.4, '#F0B542');
    sparkle(ctx, 64.2, 25.6, 1.05, '#F0B542');
    // 小茶几上的水果盘
    rr(ctx, 79.5, 39.2, 19.0, 2.4, 1.0, '#D7A06F', INK, 0.42);
    rr(ctx, 81.5, 41.4, 2.0, 8.5, 0.7, '#C48E62', INK, 0.38);
    rr(ctx, 94.5, 41.4, 2.0, 8.5, 0.7, '#C48E62', INK, 0.38);
    oval(ctx, 88.9, 37.3, 6.4, 1.8, '#FFF7E8', INK, 0.4);
    circ(ctx, 86.1, 35.7, 2.2, '#F2A154', INK, 0.36);
    circ(ctx, 89.2, 35.1, 2.35, '#E98070', INK, 0.36);
    circ(ctx, 92.0, 35.9, 1.95, '#F4CF5B', INK, 0.36);
    quad(ctx, 86.1, 33.4, 86.4, 31.9, 87.0, 32.0, '#6DA979', 0.65);
    quad(ctx, 89.2, 32.7, 89.0, 31.5, 88.3, 31.4, '#6DA979', 0.55);
    // 墙上的全家福小相框
    rr(ctx, 4.5, 8.5, 14.0, 12.2, 1.2, '#FFF5E3', INK, 0.45);
    circ(ctx, 8.7, 14.6, 1.7, '#F4C5A3', INK, 0.35);
    circ(ctx, 13.8, 14.8, 1.6, '#F4C5A3', INK, 0.35);
    quad(ctx, 7.0, 17.0, 8.7, 15.5, 10.3, 17.0, '#8C72D6', 0.65);
    quad(ctx, 12.2, 17.0, 13.8, 15.8, 15.3, 17.0, '#E77A69', 0.65);
  };

  // ---------- 场景：第三幕 · 行动小锦囊 ----------

  function football(ctx, x, y, r) {
    circ(ctx, x, y, r, '#FFFDF7', INK, 0.55);
    poly(ctx, [[x, y - r * 0.6], [x + r * 0.55, y - r * 0.2], [x + r * 0.35, y + r * 0.5], [x - r * 0.35, y + r * 0.5], [x - r * 0.55, y - r * 0.2]], INK, null);
    ln(ctx, [[x, y - r * 0.6], [x, y - r]], INK, 0.35);
    ln(ctx, [[x + r * 0.55, y - r * 0.2], [x + r * 0.95, y - r * 0.3]], INK, 0.35);
    ln(ctx, [[x - r * 0.55, y - r * 0.2], [x - r * 0.95, y - r * 0.3]], INK, 0.35);
    ln(ctx, [[x + r * 0.35, y + r * 0.5], [x + r * 0.65, y + r * 0.86]], INK, 0.35);
    ln(ctx, [[x - r * 0.35, y + r * 0.5], [x - r * 0.65, y + r * 0.86]], INK, 0.35);
  }

  function pencilSet(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    var colors = ['#E5654E', '#F2A154', '#F4C95D', '#72B77D', '#4F7CAC', '#8C72D6', '#F3A5B8'];
    var angles = [-1.02, -0.72, -0.46, -0.22, 0.06, 0.36, 0.68];
    colors.forEach(function (c, i) {
      ctx.save();
      ctx.rotate(angles[i]);
      rr(ctx, -1.15, -14.5, 2.3, 14.7, 0.25, c, INK, 0.42);
      poly(ctx, [[-1.15, -14.5], [0, -17.2], [1.15, -14.5]], '#F4D9BA', INK, 0.38);
      ln(ctx, [[-0.35, -15.8], [-0.35, -16.7]], '#7D6352', 0.32);
      rr(ctx, -1.15, -4.3, 2.3, 1.9, 0.2, '#FFF8EC', INK, 0.28);
      ctx.restore();
    });
    ctx.restore();
  }

  SCENES.po_teach = function (ctx) {
    bg('#F8E7CB');
    ground(ctx, 43.5, '#D8AE86');
    // 教室后墙与窗外的操场
    rr(ctx, 3.5, 5.0, 46, 23.5, 2.0, '#FFF7E9', INK, 0.5);
    // 挂钟：快放学了
    clock(ctx, 15.2, 14.5, 7.2, 56, 2.92, '#E3B45F', '#FFF8EA');
    arc(ctx, 23.6, 9.8, 2.8, -1.0, 0.15, '#D5A547', 0.5);
    arc(ctx, 24.3, 11.0, 4.7, -0.95, 0.15, '#D5A547', 0.5);
    // 墙上的小课程表
    rr(ctx, 31, 8, 10.5, 12.5, 1, '#FFF7E9', INK, 0.4);
    ln(ctx, [[33, 11.2], [39.5, 11.2]], '#D4AB70', 0.45);
    ln(ctx, [[33, 13.9], [38.4, 13.9]], '#D4AB70', 0.45);
    ln(ctx, [[33, 16.6], [40.0, 16.6]], '#D4AB70', 0.45);
    // 窗外：绿色的球场与球门
    rr(ctx, 55.5, 5.5, 40.2, 24.5, 2.2, '#FFF8EC', INK, 0.55);
    rr(ctx, 57.7, 7.8, 35.8, 20, 1.1, '#BDE7F4', null);
    sun(ctx, 88.5, 11.5, 2.3, '#FFD15C', null);
    cloud(ctx, 64.5, 11.3, 0.5, WHITE);
    oval(ctx, 75.6, 28.0, 20.0, 3.2, '#9ED3A0', null);
    // 小球门
    rr(ctx, 78.0, 21.3, 12.5, 7.0, 0.8, null, '#FFF8EC', 1.0);
    for (var n = 0; n < 5; n++) ln(ctx, [[78.5 + n * 3.0, 21.5], [78.5 + n * 3.0, 28.1]], 'rgba(255,255,255,0.72)', 0.35);
    for (var m = 0; m < 3; m++) ln(ctx, [[78.0, 22.9 + m * 2.1], [90.5, 22.9 + m * 2.1]], 'rgba(255,255,255,0.72)', 0.35);
    football(ctx, 93.2, 28.0, 2.15);
    ln(ctx, [[75.1, 7.9], [75.1, 28.3]], '#FFF8EC', 1.1);
    ln(ctx, [[57.6, 18.4], [93.7, 18.4]], '#FFF8EC', 1.1);
    rr(ctx, 53.5, 29.6, 44.0, 2.1, 0.8, '#FFF8EC', INK, 0.4);
    // 小安的书包已经收拾好，球拍/足球露出边角
    rr(ctx, 33.8, 29.6, 17.8, 18.0, 5.2, '#F2A154', INK, 0.58);
    rr(ctx, 37.5, 35.8, 10.6, 7.4, 2.5, '#F8C270', INK, 0.45);
    quad(ctx, 36.0, 32.2, 42.8, 29.8, 49.4, 32.0, '#D9863B', 0.65);
    football(ctx, 52.2, 39.1, 3.0);
    // 人已经等不住啦
    ln(ctx, [[22.0, 38.5], [28.0, 36.5]], '#FFF8EC', 0.8);
    ln(ctx, [[20.8, 42.3], [27.2, 41.1]], '#FFF8EC', 0.8);
    drawCharacter(ctx, 'xiaoan', 37.2, 49.2, {
      dir: 1, scale: 0.96, face: 'excited', lean: 0.08,
      arms: { L: [-8.0, -15.2, -8.6, -18.2], R: [11.4, -25.4, 10.4, -21.6] }
    });
    // 脚已经迈向门口
    ctx.save(); ctx.translate(42.8, 48.2); ctx.rotate(-0.18);
    oval(ctx, 0, 0, 3.2, 1.6, '#F4C95D', INK, 0.42);
    ctx.restore();
    // 课桌一角：作业本和铅笔盒都收好了
    rr(ctx, 61.0, 41.5, 38.5, 12.5, 2.2, '#C58F61', INK, 0.52);
    rr(ctx, 59.0, 39.1, 41.5, 3.2, 1.4, '#E0B282', INK, 0.48);
    rr(ctx, 67.0, 34.8, 13.0, 4.6, 1.0, '#74B8B0', INK, 0.45);
    ln(ctx, [[67.5, 37.1], [79.5, 37.1]], INK, 0.38);
    rr(ctx, 83.2, 34.1, 8.1, 5.3, 0.9, '#8C72D6', INK, 0.45);
    ln(ctx, [[84.7, 34.2], [84.7, 39.2]], '#F4C95D', 0.55);
    sparkle(ctx, 61.0, 16.0, 1.0, '#F0B542');
  };

  SCENES.po_quiz = function (ctx) {
    bg('#FFE7C1');
    bunting(ctx, 0.5, [RED, TEAL, YELLOW, PURPLE, PINK]);
    sun(ctx, 91, 25, 7, '#FFD67A', null);
    cloud(ctx, 18, 12, 0.55, '#FFF9EE');
    function balloon(x, y, color, ex, ey) {
      quad(ctx, x, y + 4.6, x - 2, (y + ey) / 2, ex, ey, '#B48E78', 0.45);
      oval(ctx, x, y, 5.0, 6.0, color, INK, 0.5);
      poly(ctx, [[x - 1.0, y + 5.8], [x + 1.0, y + 5.8], [x, y + 7.2]], color, INK, 0.36);
      oval(ctx, x - 1.5, y - 2.0, 1.15, 1.8, 'rgba(255,255,255,0.35)', null);
    }
    balloon(14, 22, '#EE7B7B', 21, 46);
    balloon(23, 14.5, '#75B8C8', 26, 43);
    balloon(88, 25, '#F4C95D', 82, 46);
    balloon(80.5, 15, '#9A83D6', 79, 44);
    // 生日小主角在桌后举手欢呼
    drawCharacter(ctx, 'xiaoman', 49.5, 46.8, {
      dir: 1, scale: 1.0, face: 'excited', arms: 'cheer', lean: -0.035
    });
    // 生日桌
    rr(ctx, 5.5, 40.4, 89, 15, 2.4, '#E4B382', INK, 0.55);
    ctx.save();
    ctx.beginPath(); ctx.rect(6, 41, 88, 14); ctx.clip();
    for (var a = 0; a < 18; a++) ln(ctx, [[8 + a * 5.2, 41], [6 + a * 5.2, 55]], 'rgba(255,255,255,0.3)', 0.55);
    for (var b = 0; b < 5; b++) ln(ctx, [[5.5, 43 + b * 3.3], [94.5, 43 + b * 3.3]], 'rgba(255,255,255,0.25)', 0.55);
    ctx.restore();
    // 小蛋糕
    oval(ctx, 20.0, 39.9, 12.3, 2.1, '#FFF9EF', INK, 0.42);
    rr(ctx, 12.6, 32.3, 14.8, 7.7, 1.6, '#F2A5A5', INK, 0.5);
    rr(ctx, 12.0, 35.8, 16.0, 1.9, 0.9, '#FFF8EC', INK, 0.32);
    ctx.beginPath();
    ctx.moveTo(12.7, 32.5);
    ctx.quadraticCurveTo(14.8, 35.4, 17.4, 32.5);
    ctx.quadraticCurveTo(20.0, 35.5, 22.7, 32.5);
    ctx.quadraticCurveTo(25.2, 35.3, 27.2, 32.5);
    ctx.closePath();
    ctx.fillStyle = '#FFF9EF'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.4; ctx.stroke();
    // 小草莓
    circ(ctx, 21.0, 30.2, 2.1, '#E5654E', INK, 0.38);
    quad(ctx, 21.0, 27.9, 21.8, 26.6, 22.5, 27.5, '#65A86F', 0.62);
    // 小蜡烛
    rr(ctx, 15.2, 27.1, 1.3, 5.3, 0.3, '#75B7C6', INK, 0.32);
    rr(ctx, 25.5, 27.1, 1.3, 5.3, 0.3, '#F4C95D', INK, 0.32);
    oval(ctx, 15.85, 25.7, 0.85, 1.4, '#F7C85B', null);
    oval(ctx, 26.15, 25.7, 0.85, 1.4, '#F7C85B', null);
    // 打开的礼物盒
    rr(ctx, 45.5, 33.9, 21.0, 10.4, 1.8, '#3F9B94', INK, 0.58);
    rr(ctx, 44.6, 32.2, 22.7, 3.6, 1.2, '#55B2A9', INK, 0.5);
    rr(ctx, 54.7, 32.2, 3.5, 12.1, 0.5, '#F4C95D', INK, 0.35);
    oval(ctx, 56.5, 33.5, 8.5, 1.1, '#2C6F70', INK, 0.35);
    pencilSet(ctx, 56.5, 35.6, 0.9);
    // 飞出去的盒盖和蝴蝶结
    ctx.save();
    ctx.translate(72.4, 23.8);
    ctx.rotate(0.54);
    rr(ctx, -8.0, -2.5, 16.0, 5.0, 1.3, '#55B2A9', INK, 0.52);
    rr(ctx, -1.7, -2.5, 3.4, 5.0, 0.5, '#F4C95D', INK, 0.35);
    ctx.beginPath(); ctx.ellipse(-2.8, -3.4, 3.1, 1.9, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#F4C95D'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.4; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(2.8, -3.4, 3.1, 1.9, 0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#F4C95D'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.4; ctx.stroke();
    circ(ctx, 0, -3.2, 1.3, '#E5654E', INK, 0.35);
    ctx.restore();
    // 彩带与纸屑
    quad(ctx, 59.5, 29.2, 64.5, 26.2, 70.0, 29.2, '#E5654E', 0.65);
    quad(ctx, 33.2, 30.0, 37.5, 25.8, 41.8, 27.8, '#F4C95D', 0.65);
    petalConfetti(ctx, [[39, 15, 0.4], [64, 12.5, -0.5], [79, 18, 0.9], [87, 11, 0.2], [32, 21, 1.1], [71, 32, 0.6], [92, 33, -0.3], [8, 32, 0.8]], [RED, TEAL, PURPLE, YELLOW, ORANGE, PINK]);
    sparkle(ctx, 37.0, 20.6, 1.9, '#FFF8EC');
    sparkle(ctx, 70.0, 11.2, 1.6, '#FFF8EC');
    sparkle(ctx, 44.0, 9.5, 1.25, '#F4C95D');
    sparkle(ctx, 60.2, 16.2, 1.15, '#FFF8EC');
    sparkle(ctx, 84.4, 32.0, 1.25, '#FFF8EC');
  };

  SCENES.po_review = function (ctx) {
    bg('#F5E6D2');
    ground(ctx, 43.5, '#D3AA84');
    for (var l = 0; l < 4; l++) ln(ctx, [[0, 46.8 + l * 2.2], [100, 46.8 + l * 2.2]], 'rgba(142,98,66,0.22)', 0.4);
    oval(ctx, 42, 50.6, 27, 3.7, '#D58F7A', null);
    // 门外透进来的暖光
    ctx.save();
    ctx.globalAlpha = 0.24;
    poly(ctx, [[79, 10], [97, 10], [100, 48], [66, 48]], '#FFE9A6', null);
    ctx.restore();
    // 门外站着外公
    rr(ctx, 77.5, 7.5, 21.0, 40.0, 1.8, '#BEE6F1', INK, 0.6);
    oval(ctx, 88.5, 46.3, 12.0, 2.8, '#A6D3A0', null);
    drawCharacter(ctx, 'grandpa', 88.5, 47.0, {
      dir: -1, scale: 0.76, face: 'happy',
      arms: armsMix('wave', [-8.6, -22.0, -8.3, -19.0], null)
    });
    // 外公手里的礼物袋
    rr(ctx, 93.8, 36.4, 5.5, 6.5, 1.0, '#E55C54', INK, 0.42);
    quad(ctx, 94.8, 36.6, 96.6, 32.2, 98.2, 36.6, '#B94741', 0.55);
    // 打开的门扇
    poly(ctx, [[68.0, 7.0], [78.2, 9.2], [78.2, 48.6], [67.0, 48.0]], '#9A755E', INK, 0.55);
    poly(ctx, [[69.7, 12.0], [76.5, 12.8], [76.5, 29.5], [69.2, 30.5]], '#B38A70', INK, 0.38);
    poly(ctx, [[69.2, 34.0], [76.5, 33.2], [76.5, 45.5], [68.9, 45.0]], '#B38A70', INK, 0.38);
    dot(ctx, 70.8, 35.8, 0.85, '#F4C95D', INK, 0.3);
    rr(ctx, 75.0, 6.3, 25.8, 2.4, 1.0, '#FFF8EC', INK, 0.42);
    // 被甩在身后的两只好玩拖鞋
    ctx.save(); ctx.translate(15.8, 48.7); ctx.rotate(-0.25);
    oval(ctx, 0, 0, 4.0, 2.0, '#F3A5B8', INK, 0.42);
    oval(ctx, -0.8, -0.4, 1.7, 1.4, '#F8C1CC', INK, 0.3);
    circ(ctx, -3.7, -1.0, 0.95, '#FFF4E8', INK, 0.25);
    ctx.restore();
    ctx.save(); ctx.translate(23.8, 51.0); ctx.rotate(0.3);
    oval(ctx, 0, 0, 4.0, 2.0, '#F3A5B8', INK, 0.42);
    oval(ctx, 0.8, -0.4, 1.7, 1.4, '#F8C1CC', INK, 0.3);
    circ(ctx, 3.7, -1.0, 0.95, '#FFF4E8', INK, 0.25);
    ctx.restore();
    // 跑向门口的小满
    ln(ctx, [[27.4, 29.5], [21.2, 27.8]], '#FFF8EC', 0.8);
    ln(ctx, [[26.0, 34.2], [19.8, 34.3]], '#FFF8EC', 0.8);
    ln(ctx, [[29.8, 39.3], [23.8, 40.5]], '#FFF8EC', 0.8);
    drawCharacter(ctx, 'xiaoman', 46.2, 47.6, {
      dir: 1, scale: 0.97, face: 'excited', lean: 0.09, arms: 'run', shoe: '#FFF8EC'
    });
    oval(ctx, 40.5, 46.9, 2.9, 1.45, '#FFF8EC', INK, 0.42);
    oval(ctx, 49.7, 47.6, 2.9, 1.45, '#FFF8EC', INK, 0.42);
    ln(ctx, [[56.2, 25.0], [61.4, 23.8]], '#FFF8EC', 0.65);
    ln(ctx, [[57.0, 30.8], [62.0, 30.1]], '#FFF8EC', 0.55);
    // 玄关小柜与花瓶
    rr(ctx, 3.5, 35.0, 13.0, 3.0, 1.2, '#B98B65', INK, 0.45);
    rr(ctx, 5.0, 38.0, 2.0, 8.5, 0.7, '#A57652', INK, 0.38);
    rr(ctx, 13.0, 38.0, 2.0, 8.5, 0.7, '#A57652', INK, 0.38);
    poly(ctx, [[7.9, 34.6], [12.3, 34.6], [11.2, 28.4], [8.9, 28.4]], '#75B6C0', INK, 0.42);
    quad(ctx, 10.1, 28.6, 8.0, 24.2, 7.2, 22.0, '#65A77A', 0.7);
    quad(ctx, 10.5, 28.6, 12.0, 24.4, 13.6, 22.8, '#65A77A', 0.7);
    oval(ctx, 7.2, 21.7, 1.8, 2.7, '#F3A5B8', INK, 0.35);
    oval(ctx, 13.8, 22.4, 1.8, 2.7, '#F4C95D', INK, 0.35);
    // 墙上的全家福
    rr(ctx, 36.3, 5.8, 13.0, 10.5, 1.2, '#FFF8EC', INK, 0.45);
    heart(ctx, 42.8, 11.1, 1.5, '#E77B7B');
    // 脚步带起的小尘线
    quad(ctx, 11.0, 44.6, 14.0, 43.3, 17.2, 44.8, '#E8C8A8', 0.5);
  };

  SCENES.shou_teach = function (ctx) {
    bg('#FBE8CE');
    ground(ctx, 42.5, '#D7AE87');
    // 墙砖
    for (var i = 0; i < 4; i++) ln(ctx, [[0, 30.2 + i * 3.1], [100, 30.2 + i * 3.1]], 'rgba(218,177,130,0.42)', 0.36);
    for (var j = 0; j < 10; j++) ln(ctx, [[j * 11 + 3, 30.2], [j * 11 + 3, 42.5]], 'rgba(218,177,130,0.32)', 0.32);
    // 窗
    rr(ctx, 63.5, 4.8, 31.5, 22.0, 2.1, '#FFF8EC', INK, 0.55);
    rr(ctx, 65.7, 7.0, 27.1, 17.5, 1.1, '#CFF1F7', null);
    cloud(ctx, 74.0, 12.4, 0.58, WHITE);
    sun(ctx, 89.8, 10.0, 2.1, '#FFD15C', null);
    ln(ctx, [[79.3, 7.1], [79.3, 24.4]], '#FFF8EC', 1.0);
    ln(ctx, [[65.9, 15.8], [92.6, 15.8]], '#FFF8EC', 1.0);
    rr(ctx, 61.5, 26.2, 35.5, 2.0, 0.8, '#FFF8EC', INK, 0.4);
    // 灶台与橱柜
    rr(ctx, 0, 38.0, 38.5, 16.0, 2.0, '#C3CCD1', INK, 0.55);
    rr(ctx, 0, 36.5, 39.5, 3.1, 1.2, '#E7EEF1', INK, 0.48);
    for (var d = 0; d < 2; d++) rr(ctx, 4.0 + d * 15.0, 42.2, 12.5, 8.6, 1.3, '#B4C0C6', INK, 0.4);
    // 平底锅与炉火
    oval(ctx, 21.0, 36.0, 10.5, 1.8, '#7F8E9A', INK, 0.4);
    ctx.beginPath();
    ctx.moveTo(11.8, 34.8); ctx.quadraticCurveTo(13.0, 39.6, 21.0, 39.8);
    ctx.quadraticCurveTo(29.0, 39.6, 30.2, 34.8); ctx.closePath();
    ctx.fillStyle = '#545D6A'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.52; ctx.stroke();
    oval(ctx, 21.0, 34.6, 9.5, 1.8, '#F2A154', INK, 0.38);
    dot(ctx, 17.5, 34.3, 1.0, GREEN); dot(ctx, 21.2, 34.0, 1.15, '#E77B5C'); dot(ctx, 24.6, 34.5, 0.9, GREEN); dot(ctx, 19.3, 34.9, 0.65, YELLOW);
    // 锅柄与锅里的热气
    rr(ctx, 28.3, 32.3, 9.2, 1.7, 0.8, '#5D4C45', INK, 0.45);
    poly(ctx, [[17.4, 38.4], [18.0, 36.3], [19.6, 37.5], [21.0, 35.5], [22.4, 37.5], [24.0, 36.3], [24.6, 38.4]], '#F18B4A', INK, 0.38);
    poly(ctx, [[19.4, 38.1], [21.0, 36.8], [22.6, 38.1]], '#FFD15C', null);
    quad(ctx, 14.0, 31.8, 13.0, 29.0, 14.6, 27.0, '#FFFFFF', 0.65);
    quad(ctx, 21.3, 31.2, 22.5, 28.6, 20.8, 26.0, '#FFFFFF', 0.65);
    quad(ctx, 27.0, 31.9, 26.3, 29.8, 27.8, 28.0, '#FFFFFF', 0.6);
    dot(ctx, 31.5, 30.5, 0.55, YELLOW); dot(ctx, 34.0, 27.8, 0.45, YELLOW); dot(ctx, 10.0, 30.0, 0.45, YELLOW);
    // 右边的橱柜、水壶与热气
    rr(ctx, 70.5, 38.0, 29.5, 16.0, 2.0, '#B58B66', INK, 0.52);
    rr(ctx, 69.0, 36.5, 32.5, 3.1, 1.2, '#E2BF97', INK, 0.45);
    rr(ctx, 73.0, 38.2, 12.0, 9.0, 1.4, '#CA9D73', INK, 0.4);
    rr(ctx, 89.0, 38.2, 7.4, 9.0, 1.4, '#CA9D73', INK, 0.4);
    ctx.beginPath();
    ctx.moveTo(76.0, 36.2); ctx.quadraticCurveTo(75.0, 29.5, 81.5, 27.3);
    ctx.quadraticCurveTo(88.0, 29.5, 87.0, 36.2); ctx.closePath();
    ctx.fillStyle = '#74B6BB'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.52; ctx.stroke();
    rr(ctx, 78.8, 25.5, 5.4, 2.2, 0.9, '#3B8588', INK, 0.42);
    quad(ctx, 76.4, 32.5, 72.5, 32.8, 72.2, 29.5, '#74B6BB', 1.5);
    ctx.beginPath(); ctx.arc(81.5, 30.3, 5.7, -2.85, -0.65); ctx.strokeStyle = INK; ctx.lineWidth = 1.55; ctx.stroke();
    ctx.beginPath(); ctx.arc(81.5, 30.3, 5.7, -2.85, -0.65); ctx.strokeStyle = '#74B6BB'; ctx.lineWidth = 0.85; ctx.stroke();
    quad(ctx, 81.0, 24.3, 79.3, 21.0, 82.2, 18.5, '#FFFFFF', 0.65);
    quad(ctx, 84.6, 24.9, 86.0, 22.4, 84.0, 20.0, '#FFFFFF', 0.6);
    // 妈妈一边炒菜、一边接电话
    drawCharacter(ctx, 'mom', 46.0, 47.0, {
      dir: 1, scale: 0.98, face: 'worry', lean: -0.035,
      arms: { L: [-10.6, -15.2, -10.4, -19.3], R: [6.7, -31.6, 9.1, -26.5] }
    });
    // 贴在耳边的手机
    ctx.save();
    ctx.translate(52.8, 17.0);
    ctx.rotate(-0.13);
    rr(ctx, -1.65, -3.8, 3.3, 7.6, 0.8, '#3B4658', INK, 0.42);
    rr(ctx, -1.05, -2.8, 2.1, 5.0, 0.32, '#9EDDE9', null);
    dot(ctx, 0, 2.9, 0.35, '#D8E0EA');
    ctx.restore();
    // 握锅柄的手
    circ(ctx, 33.8, 32.1, 1.7, SKIN, INK, 0.42);
    // 手机响声与汗珠
    arc(ctx, 56.5, 16.7, 2.4, -0.7, 0.45, '#D5A547', 0.52);
    arc(ctx, 56.5, 16.7, 4.3, -0.75, 0.5, '#D5A547', 0.52);
    sweat(ctx, 50.7, 15.6, 1.25);
    // 掉在灶台边的一小截葱
    ctx.save(); ctx.translate(38.2, 35.8); ctx.rotate(-0.35);
    rr(ctx, -2.7, -0.55, 5.4, 1.1, 0.5, '#79B671', INK, 0.3);
    ln(ctx, [[2.4, -0.2], [4.5, -0.8]], '#5A9A60', 0.4);
    ctx.restore();
    // 头顶的小惊叹号
    ln(ctx, [[45.3, 8.6], [44.9, 12.3]], '#E5654E', 1.0);
    dot(ctx, 44.8, 14.2, 0.75, '#E5654E');
  };

  SCENES.shou_quiz = function (ctx) {
    bg('#EDF2E5');
    ground(ctx, 43.5, '#D2B18E');
    // 教室黑板与挂钟
    rr(ctx, 4.2, 6.2, 31.0, 18.0, 1.4, '#3E6C62', INK, 0.55);
    rr(ctx, 6.3, 8.3, 26.8, 13.8, 0.6, '#4A796D', null);
    for (var a = 0; a < 4; a++) ln(ctx, [[9.0 + a * 6.0, 13.5], [12.5 + a * 6.0, 13.5]], 'rgba(250,226,160,0.58)', 0.45);
    ln(ctx, [[9.0, 17.2], [29.4, 17.2]], 'rgba(250,226,160,0.42)', 0.42);
    clock(ctx, 17.0, 33.2, 4.4, 5, 8.08, '#E3B45F', '#FFF8EA');
    // 窗
    rr(ctx, 66.0, 5.8, 31.0, 23.8, 2.0, '#FFF8EC', INK, 0.55);
    rr(ctx, 68.3, 8.0, 26.4, 19.4, 1.1, '#BDE6F3', null);
    cloud(ctx, 78.5, 12.0, 0.55, WHITE);
    sun(ctx, 90.2, 11.3, 2.0, '#FFD15C', null);
    ln(ctx, [[81.5, 8], [81.5, 27.4]], '#FFF8EC', 1.0);
    ln(ctx, [[68.2, 17.8], [94.8, 17.8]], '#FFF8EC', 1.0);
    rr(ctx, 64.2, 29.2, 34.2, 2.0, 0.8, '#FFF8EC', INK, 0.4);
    // 脑袋上的泡泡：三样还没找到的文具
    bubble(ctx, 39.0, 2.4, 48.0, 16.2, 7.2, '#FFF9EE', 'left');
    rr(ctx, 43.8, 7.4, 9.6, 8.0, 1.0, '#FFFDF6', '#A5937C', 0.5);
    ln(ctx, [[43.8, 10.5], [53.4, 10.5]], '#C4B49A', 0.4);
    ln(ctx, [[49.0, 7.4], [49.0, 8.2]], '#A5937C', 0.5);
    ln(ctx, [[48.2, 13.0], [51.0, 13.0]], '#B8A88E', 0.42);
    rr(ctx, 58.0, 9.2, 10.8, 5.2, 2.3, '#FFFDF6', '#A5937C', 0.5);
    ln(ctx, [[59.2, 9.2], [67.6, 9.2]], '#A5937C', 0.55);
    dot(ctx, 63.4, 11.7, 0.65, '#A5937C');
    rr(ctx, 74.0, 6.8, 9.4, 10.2, 2.0, '#FFFDF6', '#A5937C', 0.5);
    quad(ctx, 75.5, 7.0, 78.7, 3.9, 81.9, 7.0, '#A5937C', 0.55);
    function qmark(x, y) {
      arc(ctx, x, y, 1.45, -1.95, 0.45, '#D9923F', 0.55);
      ln(ctx, [[x + 0.4, y + 0.75], [x + 0.55, y + 1.65]], '#D9923F', 0.55);
      dot(ctx, x + 0.6, y + 2.65, 0.46, '#D9923F');
    }
    qmark(55.3, 8.7);
    qmark(70.5, 10.4);
    qmark(85.8, 8.5);
    // 小安在书包前手忙脚乱地翻找
    drawCharacter(ctx, 'xiaoan', 44.0, 49.5, {
      dir: 1, scale: 1.02, face: 'worry', lean: 0.055,
      arms: { L: [-4.4, -15.4, -8.0, -18.5], R: [4.4, -15.4, 8.0, -18.5] }
    });
    // 翻开的橙色大书包
    ctx.save();
    ctx.translate(45.5, 39.4);
    ctx.rotate(-0.07);
    rr(ctx, -13.5, -5.5, 27.0, 15.5, 5.0, '#E99A5C', INK, 0.58);
    ctx.beginPath(); ctx.moveTo(-12.4, -4.8); ctx.quadraticCurveTo(0, -11.2, 12.4, -4.8);
    ctx.closePath(); ctx.fillStyle = '#F5B272'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.48; ctx.stroke();
    rr(ctx, -8.0, 0.3, 16.0, 5.4, 2.0, '#F6BA7E', INK, 0.42);
    ln(ctx, [[-10.5, -2.1], [10.5, -2.1]], '#7D5B46', 0.55);
    dot(ctx, 0, -2.2, 0.7, '#FFF8EC', INK, 0.28);
    ctx.restore();
    // 翻出来的纸、笔和尺子
    function sheet(x, y, w, h, rot) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      rr(ctx, -w / 2, -h / 2, w, h, 1.0, '#FFFDF6', INK, 0.46);
      ln(ctx, [[-w / 2 + 1.4, -h / 2 + 2.0], [w / 2 - 1.4, -h / 2 + 2.0]], '#B9A88D', 0.4);
      ln(ctx, [[-w / 2 + 1.4, -h / 2 + 3.8], [w / 2 - 2.6, -h / 2 + 3.8]], '#B9A88D', 0.4);
      ln(ctx, [[-w / 2 + 1.4, -h / 2 + 5.6], [w / 2 - 3.6, -h / 2 + 5.6]], '#C8B89E', 0.36);
      ctx.restore();
    }
    function pencilCrayon(x, y, len, rot, color) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      rr(ctx, 0, -0.85, len, 1.7, 0.55, color, INK, 0.36);
      rr(ctx, len - 1.7, -0.85, 1.3, 1.7, 0.25, '#FFF8EC', INK, 0.25);
      poly(ctx, [[len, -0.85], [len + 2.0, 0], [len, 0.85]], '#F3D2B1', INK, 0.32);
      poly(ctx, [[len + 1.05, -0.35], [len + 2.0, 0], [len + 1.05, 0.35]], INK, null);
      ctx.restore();
    }
    sheet(25.0, 26.0, 11.8, 8.8, -0.45);
    sheet(66.5, 36.5, 10.5, 7.8, 0.55);
    pencilCrayon(31.5, 36.6, 10.8, 2.45, '#F4C95D');
    pencilCrayon(67.5, 44.8, 10.0, -0.18, '#8C72D6');
    ctx.save(); ctx.translate(25.0, 45.2); ctx.rotate(-0.12);
    rr(ctx, -7.0, -1.0, 14.0, 2.0, 0.45, '#76B5C2', INK, 0.4);
    for (var r = 0; r < 5; r++) ln(ctx, [[-5.5 + r * 2.5, -0.6], [-5.5 + r * 2.5, -0.1]], '#FFF8EC', 0.32);
    ctx.restore();
    // 动线、汗珠和问号
    arc(ctx, 31.6, 37.0, 6.6, 1.0, 2.3, '#D5A547', 0.55);
    arc(ctx, 59.3, 41.3, 6.2, -0.7, 0.45, '#D5A547', 0.55);
    arc(ctx, 59.5, 33.8, 4.6, -0.95, -0.2, '#D5A547', 0.45);
    sweat(ctx, 54.0, 16.1, 1.25);
    sweat(ctx, 36.7, 23.8, 0.95);
    arc(ctx, 62.8, 21.7, 1.8, -1.9, 0.35, '#6D7C8E', 0.55);
    ln(ctx, [[63.3, 22.2], [63.5, 23.4]], '#6D7C8E', 0.5);
    dot(ctx, 63.5, 24.6, 0.47, '#6D7C8E');
    // 地上的美术袋
    rr(ctx, 77.4, 43.4, 12.4, 7.4, 2.0, '#E88D72', INK, 0.52);
    quad(ctx, 79.4, 43.6, 83.6, 39.7, 87.8, 43.6, '#C66A54', 0.58);
    star(ctx, 83.6, 47.2, 2.0, '#F4C95D', INK, 0.35, 0.0);
  };

  SCENES.shou_review = function (ctx) {
    bg('#FAE9D2');
    ground(ctx, 43.5, '#D4AD88');
    oval(ctx, 54, 50.3, 42, 3.8, '#E7C4A4', null);
    // 远处门框
    rr(ctx, 42.0, 5.0, 19.0, 29.0, 2.0, '#EAD4B7', INK, 0.45);
    rr(ctx, 45.0, 5.0, 13.0, 28.5, 1.2, '#6F8C7E', null);
    ln(ctx, [[52.0, 41.0], [48.0, 44.0]], '#8C6B58', 0.7);
    // 餐桌
    rr(ctx, 60.0, 39.0, 40.0, 3.0, 1.2, '#DDAE7D', INK, 0.5);
    rr(ctx, 63.0, 42.0, 31.0, 12.0, 2.0, '#BC8B64', INK, 0.5);
    // 桌上摇摇欲坠的花瓶
    ctx.save();
    ctx.translate(88.6, 37.0);
    ctx.rotate(0.24);
    ctx.beginPath();
    ctx.moveTo(-2.1, -6.6); ctx.quadraticCurveTo(-1.0, -3.0, -3.6, 0.0);
    ctx.quadraticCurveTo(-4.6, 2.0, -3.4, 4.0); ctx.lineTo(3.4, 4.0);
    ctx.quadraticCurveTo(4.6, 2.0, 3.6, 0.0); ctx.quadraticCurveTo(1.0, -3.0, 2.1, -6.6);
    ctx.closePath(); ctx.fillStyle = '#77B5C0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.52; ctx.stroke();
    ln(ctx, [[-3.2, -2.6], [3.2, -2.6]], '#FFF8EC', 0.55);
    quad(ctx, 0.0, -6.4, -3.4, -11.0, -6.4, -10.4, '#5DA374', 0.62);
    quad(ctx, 0.0, -6.4, 3.6, -12.2, 6.4, -11.2, '#5DA374', 0.62);
    circ(ctx, -6.6, -12.2, 2.0, '#F3A5B8', INK, 0.35);
    circ(ctx, 6.6, -13.4, 2.0, '#F4C95D', INK, 0.35);
    circ(ctx, 0.2, -15.2, 2.2, '#FFF9EC', '#E3B374', 0.38);
    dot(ctx, 0.2, -15.2, 0.8, '#F4C95D');
    ctx.restore();
    arc(ctx, 81.8, 29.5, 3.8, -1.15, 0.24, '#D5A547', 0.5);
    arc(ctx, 80.0, 25.2, 5.2, -0.95, 0.32, '#D5A547', 0.48);
    ctx.save(); ctx.translate(72.3, 29.2); ctx.rotate(-0.32); oval(ctx, 0, 0, 2.2, 1.1, '#FFF9EF', INK, 0.35); ctx.restore();
    // 爷爷端着一大摞碗，摇摇晃晃
    drawCharacter(ctx, 'grandpa', 17.5, 48.2, {
      dir: 1, scale: 0.96, face: 'worry', lean: -0.04, arms: 'hold'
    });
    function bowlStack(y, w, wobble) {
      ctx.save();
      ctx.translate(17.5 + wobble, y);
      ctx.beginPath();
      ctx.moveTo(-w / 2, -1.6); ctx.quadraticCurveTo(-w / 2 + 0.5, 2.6, 0, 2.8);
      ctx.quadraticCurveTo(w / 2 - 0.5, 2.6, w / 2, -1.6); ctx.closePath();
      ctx.fillStyle = '#FFF9EF'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.45; ctx.stroke();
      oval(ctx, 0, -1.6, w / 2, 1.05, '#F2D599', INK, 0.36);
      ln(ctx, [[-w * 0.27, 0.35], [w * 0.27, 0.35]], '#6B9DBA', 0.45);
      ctx.restore();
    }
    bowlStack(41.0, 11.2, 0.0);
    bowlStack(38.1, 10.7, -0.45);
    bowlStack(35.2, 10.2, 0.35);
    bowlStack(32.3, 9.7, -0.3);
    bowlStack(29.4, 9.0, 0.5);
    arc(ctx, 11.8, 34.8, 3.5, 1.35, 2.35, '#D5A547', 0.48);
    arc(ctx, 24.2, 30.2, 3.5, -1.75, -0.75, '#D5A547', 0.48);
    // 小满张开双臂，想拦住小猫
    drawCharacter(ctx, 'xiaoman', 45.5, 48.0, {
      dir: 1, scale: 0.96, face: 'surprise', lean: 0.07, arms: 'open'
    });
    // 小猫腾空跃向餐桌
    ctx.save();
    ctx.translate(72.8, 34.0);
    ctx.rotate(-0.22);
    drawCat(ctx, 0, 0, 0.82);
    ctx.restore();
    arc(ctx, 62.0, 28.6, 7.0, 2.9, 4.0, 'rgba(229,101,78,0.55)', 0.6);
    arc(ctx, 62.0, 28.6, 10.2, 2.95, 3.95, 'rgba(229,101,78,0.3)', 0.55);
    ln(ctx, [[74.8, 25.6], [78.4, 24.4]], '#E5654E', 0.62);
    ln(ctx, [[75.2, 28.2], [79.6, 27.7]], '#E5654E', 0.62);
    // 小满头顶的惊叹与汗珠
    sweat(ctx, 53.2, 15.0, 1.15);
    ln(ctx, [[55.5, 8.7], [55.2, 12.5]], '#E5654E', 0.9);
    dot(ctx, 55.1, 14.5, 0.7, '#E5654E');
    // 飞起的小汤勺
    ctx.save(); ctx.translate(58.6, 34.2); ctx.rotate(0.6); oval(ctx, 0, 0, 2.3, 1.25, '#D4DCE2', INK, 0.35); ln(ctx, [[1.6, 0.7], [5.0, 2.3]], '#9BA7AE', 0.75); ctx.restore();
    // 地上掉落的小鱼干
    ctx.save(); ctx.translate(66.0, 44.8); ctx.rotate(-0.2); oval(ctx, 0, 0, 2.8, 1.1, '#9FC8D2', INK, 0.32); poly(ctx, [[-2.6, 0], [-4.2, -1.2], [-4.2, 1.2]], '#9FC8D2', INK, 0.3); dot(ctx, 1.1, -0.2, 0.25, INK); ctx.restore();
  };

  SCENES.xiong_teach = function (ctx) {
    bg('#EEE6F8');
    ground(ctx, 43.5, '#CFB2A1');
    oval(ctx, 48, 49.6, 40, 3.6, '#DEC2B5', null);
    // 夜晚的窗
    rr(ctx, 5.0, 6.0, 27.5, 24.0, 2.0, '#FFF8EC', INK, 0.55);
    rr(ctx, 7.3, 8.3, 22.9, 19.4, 1.2, '#40527E', null);
    circ(ctx, 24.3, 13.6, 2.7, '#F8E4A0', null);
    circ(ctx, 25.5, 12.7, 2.4, '#40527E', null);
    star(ctx, 12.0, 13.4, 1.3, '#F8E4A0', null, 0.2);
    star(ctx, 18.1, 20.9, 0.95, '#F8E4A0', null, 0.4);
    dot(ctx, 22.6, 23.6, 0.55, '#F8E4A0'); dot(ctx, 11.2, 22.9, 0.45, '#F8E4A0');
    ln(ctx, [[18.75, 8.3], [18.75, 27.7]], '#FFF8EC', 1.05);
    ln(ctx, [[7.2, 18.0], [30.3, 18.0]], '#FFF8EC', 1.05);
    rr(ctx, 3.5, 29.8, 30.5, 2.0, 0.8, '#FFF8EC', INK, 0.4);
    // 小床
    rr(ctx, -1.5, 34.0, 25.0, 10.5, 3.0, '#D9A9A1', INK, 0.5);
    rr(ctx, 2.0, 31.1, 11.0, 5.5, 2.4, '#FFF8EC', INK, 0.45);
    rr(ctx, 14.0, 32.4, 9.5, 6.0, 2.0, '#9CC9BE', INK, 0.42);
    // 墙上的星星装饰
    sparkle(ctx, 40.5, 8.5, 1.5, '#E4B652');
    sparkle(ctx, 58.2, 14.2, 1.05, '#8C72D6');
    sparkle(ctx, 62.5, 6.5, 0.95, '#E4B652');
    // 墙上大镜子
    rr(ctx, 64.0, 5.3, 32.0, 38.0, 15.0, '#E7BB69', INK, 0.6);
    rr(ctx, 66.8, 8.1, 26.4, 32.4, 12.2, '#C9E5F1', '#A78250', 0.45);
    // 镜中的小安：挺起胸膛，胸有成竹
    ctx.save();
    rrPath(ctx, 67.0, 8.3, 26.0, 32.0, 12.0);
    ctx.clip();
    ctx.fillStyle = '#C9E5F1';
    ctx.fillRect(65, 7, 30, 35);
    ctx.save(); ctx.globalAlpha = 0.36; poly(ctx, [[68, 9], [74.5, 9], [68, 26]], '#FFFFFF', null); ctx.restore();
    drawCharacter(ctx, 'xiaoan', 80.0, 39.7, {
      dir: 1, scale: 0.69, face: 'determined',
      arms: { L: [-8.0, -17.0, -8.4, -19.0], R: [3.0, -20.5, 6.7, -18.5] }
    });
    ctx.restore();
    // 镜框高光与小星星贴纸
    arc(ctx, 89.7, 12.2, 5.2, -1.05, -0.25, 'rgba(255,255,255,0.55)', 0.65);
    star(ctx, 92.5, 9.8, 1.35, '#FFF8EC', '#B18A54', 0.25);
    // 站在镜前练习的小安
    drawCharacter(ctx, 'xiaoan', 43.0, 48.3, {
      dir: 1, scale: 1.0, face: 'determined', lean: -0.015,
      arms: { L: [-8.1, -17.4, -8.5, -19.2], R: [2.9, -20.6, 6.6, -18.3] }
    });
    // 一手拿着故事书，一手放在胸口给自己打气
    ctx.save();
    ctx.translate(36.2, 31.7);
    ctx.rotate(-0.12);
    openBook(ctx, 0, 0, 12.6, 8.3, '#E26F5C', '#FFF8E8');
    ctx.restore();
    circ(ctx, 35.2, 35.5, 1.55, SKIN, INK, 0.42);
    // 手放在胸口
    circ(ctx, 46.2, 26.2, 1.6, SKIN, INK, 0.42);
    // 小脚垫
    oval(ctx, 40.0, 48.8, 5.5, 1.55, '#E3B4A7', null);
    oval(ctx, 47.2, 48.8, 5.5, 1.55, '#E3B4A7', null);
    // 床边小夜灯
    rr(ctx, 58.4, 42.0, 5.4, 7.2, 1.1, '#78B5BC', INK, 0.42);
    quad(ctx, 59.5, 42.1, 61.1, 38.0, 62.8, 42.1, '#4F8D95', 0.55);
    ctx.save(); ctx.globalAlpha = 0.18; circ(ctx, 61.1, 40.5, 8.5, '#FFE08B', null); ctx.restore();
    sparkle(ctx, 59.0, 20.4, 1.3, '#F1B746');
    sparkle(ctx, 51.8, 14.8, 1.05, '#FFF8EC');
  };

  SCENES.xiong_quiz = function (ctx) {
    bg('#F7EAD3');
    ground(ctx, 43.5, '#D3B08C');
    // 教室大黑板
    rr(ctx, 51.5, 5.8, 46.0, 27.2, 1.8, '#39665C', INK, 0.6);
    rr(ctx, 54.0, 8.2, 41.0, 22.4, 0.7, '#467669', null);
    // 还没画完的黑板报：彩虹、太阳和粉笔小花
    arc(ctx, 63.2, 18.0, 6.8, Math.PI, Math.PI * 1.82, '#F4C95D', 0.7);
    arc(ctx, 63.2, 18.0, 9.0, Math.PI, Math.PI * 1.82, '#F3A5B8', 0.7);
    arc(ctx, 63.2, 18.0, 11.1, Math.PI, Math.PI * 1.82, '#9FD6E3', 0.7);
    circ(ctx, 88.0, 12.8, 2.6, '#F7D875', null);
    for (var ray = 0; ray < 8; ray++) {
      var ra = ray * Math.PI / 4;
      ln(ctx, [[88.0 + Math.cos(ra) * 3.7, 12.8 + Math.sin(ra) * 3.7], [88.0 + Math.cos(ra) * 5.0, 12.8 + Math.sin(ra) * 5.0]], '#F7D875', 0.55);
    }
    for (var petal = 0; petal < 6; petal++) {
      var pa = petal * Math.PI / 3;
      circ(ctx, 81.0 + Math.cos(pa) * 1.9, 22.8 + Math.sin(pa) * 1.9, 1.2, '#F8D7A2', null);
    }
    circ(ctx, 81.0, 22.8, 1.0, '#F4C95D', null);
    quad(ctx, 81.0, 24.9, 82.2, 27.2, 81.2, 30.0, '#B7E0B8', 0.65);
    quad(ctx, 75.2, 29.5, 74.5, 25.5, 76.5, 22.8, '#B7E0B8', 0.65);
    oval(ctx, 76.6, 22.5, 1.8, 0.85, '#F4A6AD', null);
    // 粉笔槽与粉笔
    rr(ctx, 53.0, 33.2, 43.0, 1.8, 0.7, '#D8B58D', INK, 0.4);
    for (var ch = 0; ch < 4; ch++) rr(ctx, 58.0 + ch * 7.4, 32.4, 4.2, 1.1, 0.45, [PINK, YELLOW, MINT, ORANGE][ch], null);
    // 老师拿着布置单，请同学们一起出主意
    drawCharacter(ctx, 'teacher', 17.0, 48.2, {
      dir: 1, scale: 0.96, face: 'happy', arms: 'pointR', lean: -0.025
    });
    ctx.save(); ctx.translate(8.8, 35.2); ctx.rotate(-0.16);
    rr(ctx, -3.7, -4.8, 7.4, 9.4, 0.9, '#FFF8EC', INK, 0.42);
    ln(ctx, [[-2.3, -2.2], [2.1, -2.2]], '#C5A16E', 0.45);
    ln(ctx, [[-2.3, 0.0], [1.3, 0.0]], '#C5A16E', 0.45);
    ln(ctx, [[-2.3, 2.2], [0.5, 2.2]], '#C5A16E', 0.45);
    ctx.restore();
    // 小满高高举手：“我来画黑板报吧！”
    ln(ctx, [[34.2, 36.6], [29.4, 35.2]], '#FFF8EC', 0.7);
    ln(ctx, [[35.0, 39.3], [30.2, 39.3]], '#FFF8EC', 0.7);
    drawCharacter(ctx, 'xiaoman', 43.5, 48.0, {
      dir: 1, scale: 0.98, face: 'determined', lean: -0.035,
      arms: { L: [-7.7, -14.4, -9.6, -17.8], R: [11.6, -33.2, 11.7, -27.0] }
    });
    // 举起的小手里的粉笔
    ctx.save(); ctx.translate(55.0, 15.3); ctx.rotate(0.42);
    rr(ctx, -0.75, -2.9, 1.5, 5.8, 0.35, PINK, INK, 0.3);
    ctx.restore();
    sparkle(ctx, 59.2, 11.9, 1.6, '#FFF8EC');
    sparkle(ctx, 36.8, 12.1, 1.3, '#FFF8EC');
    sparkle(ctx, 49.2, 18.8, 0.95, '#F1B746');
    // 后面也跃跃欲试的小伙伴
    drawCharacter(ctx, 'friendB', 15.3, 54.0, {
      dir: -1, scale: 0.45, face: 'happy', arms: 'wave'
    });
    drawCharacter(ctx, 'friendA', 24.5, 54.6, {
      dir: 1, scale: 0.5, face: 'happy', arms: { L: [-8.3, -13.2, -8.8, -17.5], R: [11.3, -32.2, 11.2, -26.5] }
    });
    // 讲台一角
    rr(ctx, 0.5, 41.0, 20.0, 3.0, 1.2, '#D8A978', INK, 0.45);
    rr(ctx, 2.1, 44.0, 16.8, 9.7, 1.8, '#BE8D64', INK, 0.45);
    rr(ctx, 29.0, 45.2, 3.0, 9.2, 0.8, '#BA8B66', INK, 0.38);
  };

  SCENES.xiong_review = function (ctx) {
    bg('#2F3960');
    // 舞台两侧的幕布与后墙
    ctx.fillStyle = '#7F2E3C';
    ctx.fillRect(0, 0, 100, 54);
    rr(ctx, 21.0, 8.0, 58.0, 37.5, 2.0, '#EBC9A1', null);
    poly(ctx, [[20.8, 45.5], [79.2, 45.5], [100, 54], [0, 54]], '#A66B50', null);
    for (var b = 0; b < 5; b++) ln(ctx, [[15 + b * 15, 47.5], [5 + b * 20.0, 54]], 'rgba(81,44,36,0.34)', 0.38);
    // 暖金色聚光
    ctx.save();
    ctx.globalAlpha = 0.26;
    poly(ctx, [[49.5, -2], [29.5, 47], [69.5, 47]], '#FFE8A8', null);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.23;
    oval(ctx, 49.5, 46.4, 20.0, 3.4, '#FFE8A8', null);
    ctx.restore();
    // 两侧红幕
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(24.5, 0);
    ctx.quadraticCurveTo(18.0, 11, 21.5, 23);
    ctx.quadraticCurveTo(14.5, 35, 15.5, 47);
    ctx.lineTo(0, 49); ctx.closePath();
    ctx.fillStyle = '#C74443'; ctx.fill();
    ctx.strokeStyle = '#8D2F3D'; ctx.lineWidth = 0.5; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(100, 0); ctx.lineTo(75.5, 0);
    ctx.quadraticCurveTo(82.0, 11, 78.5, 23);
    ctx.quadraticCurveTo(85.5, 35, 84.5, 47);
    ctx.lineTo(100, 49); ctx.closePath();
    ctx.fillStyle = '#C74443'; ctx.fill();
    ctx.strokeStyle = '#8D2F3D'; ctx.lineWidth = 0.5; ctx.stroke();
    for (var f = 0; f < 4; f++) {
      quad(ctx, 4.0 + f * 5.0, 3, 2.0 + f * 5.5, 22, 5.0 + f * 3.1, 46, 'rgba(103,28,42,0.42)', 0.55);
      quad(ctx, 96.0 - f * 5.0, 3, 98.0 - f * 5.5, 22, 95.0 - f * 3.1, 46, 'rgba(103,28,42,0.42)', 0.55);
    }
    // 顶部帷幔
    for (var v = 0; v < 8; v++) oval(ctx, 6.25 + v * 12.5, 1.0, 7.2, 4.7, '#C74443', '#8D2F3D', 0.45);
    rr(ctx, 0, 0, 100, 2.2, 0, '#A3333F', null);
    // 小满胸有成竹地站在舞台中央朗诵
    drawCharacter(ctx, 'xiaoman', 48.5, 45.2, {
      dir: 1, scale: 1.06, face: 'determined', lean: -0.015,
      arms: { L: [-2.8, -20.6, -7.0, -18.6], R: [8.0, -16.8, 8.7, -19.6] }
    });
    // 右手里的红色朗诵夹
    ctx.save();
    ctx.translate(58.0, 26.8);
    ctx.rotate(0.22);
    rr(ctx, -4.2, -3.0, 8.4, 10.8, 1.2, '#D95B51', INK, 0.5);
    rr(ctx, -3.0, -2.1, 6.0, 8.8, 0.7, '#F4C95D', INK, 0.35);
    star(ctx, 0, 2.3, 1.55, '#FFF8EC', null, 0.1);
    ctx.restore();
    circ(ctx, 58.0, 27.5, 1.65, SKIN, INK, 0.42);
    // 另一只放在胸口的手
    circ(ctx, 45.4, 23.8, 1.65, SKIN, INK, 0.42);
    // 聚光里的小音符与星光
    note(ctx, 33.2, 15.8, 0.9, '#F3A5B8', '#5A3A4B');
    note(ctx, 65.0, 12.0, 0.8, '#F4C95D', '#5A3A4B');
    note(ctx, 67.0, 20.5, 0.63, '#A5D8E0', '#5A3A4B');
    sparkle(ctx, 38.0, 24.5, 1.5, '#FFF8EC');
    sparkle(ctx, 67.2, 33.0, 1.3, '#FFF8EC');
    sparkle(ctx, 56.2, 8.6, 1.15, '#F4C95D');
    sparkle(ctx, 28.5, 32.0, 1.05, '#F4C95D');
    petalConfetti(ctx, [[30, 29, 0.3], [68, 38, 0.8], [39.5, 9, -0.2], [56, 40, 0.5], [33, 39, 1.0], [71, 27, 0.3]], [YELLOW, PINK, MINT]);
    // 台下专注的小观众
    drawSmallHead(ctx, 10.5, 55.0, 0.92, '#1A233D', '#1F2A47');
    drawSmallHead(ctx, 27.5, 57.1, 1.02, '#1A233D', '#243253');
    drawSmallHead(ctx, 71.5, 57.2, 1.02, '#1A233D', '#243253');
    drawSmallHead(ctx, 88.5, 55.2, 0.9, '#1A233D', '#1F2A47');
  };

  function draw(ctx, key, x, y, w, h) {
    var fn = SCENES[key] || SCENES.xing_teach;
    ctx.save();
    rrPath(ctx, x, y, w, h, Math.max(8, Math.min(w, h) * 0.07));
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(w / VW, h / VH);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    activeCtx = ctx;
    try {
      fn(ctx);
    } finally {
      activeCtx = null;
    }
    ctx.restore();
  }

  function has(key) {
    return Object.prototype.hasOwnProperty.call(SCENES, key);
  }

  function keys() {
    return Object.keys(SCENES);
  }

  return { VW: VW, VH: VH, draw: draw, has: has, keys: keys };
}));
