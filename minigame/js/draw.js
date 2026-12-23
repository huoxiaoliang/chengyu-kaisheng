/*
 * 成语开演啦 · 原生 Canvas 2D 绘图工具
 * 不依赖 DOM、CSS 或任何图片/字体网络资源；所有界面在 logical px 中绘制。
 */
(function () {
  'use strict';

  var COL = {
    ink: '#1F2A44',
    ink2: '#2B3854',
    body: '#3D4964',
    muted: '#6B6256',
    faint: '#8B8174',
    coral: '#D9553F',
    coralDark: '#A83A26',
    coralSoft: '#FBE3DA',
    coralPale: '#FFF0EA',
    teal: '#267F76',
    tealDark: '#175E56',
    tealSoft: '#DCEFEB',
    tealPale: '#EAF6F3',
    gold: '#B97714',
    goldDark: '#7A4E0D',
    goldSoft: '#F9E8C5',
    goldPale: '#FCF3DF',
    paper: '#FFFBF3',
    paperWarm: '#FFF8EC',
    border: '#EADFCB',
    line: '#EEE2CF',
    lavender: '#F1ECFA',
    sky: '#DCEFF8'
  };

  var FONT_STACK = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif';
  var wrapCache = {};
  var OPENING = '（《「『“‘【［';
  var CLOSING = '，。！？；：、）》」』”’…';

  function font(size, weight) {
    return (weight || 400) + ' ' + size + 'px ' + FONT_STACK;
  }

  function setFont(ctx, size, weight) {
    ctx.font = font(size, weight);
  }

  function measure(ctx, text, size, weight) {
    setFont(ctx, size, weight);
    return ctx.measureText(String(text)).width;
  }

  function fitSize(ctx, text, maxWidth, start, minimum, weight) {
    var size = start;
    var floor = minimum || 10;
    while (size > floor && measure(ctx, text, size, weight) > maxWidth) size -= 0.5;
    return size;
  }

  function rrPath(ctx, x, y, w, h, r) {
    var rad = Math.max(0, Math.min(r || 0, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.arcTo(x + w, y, x + w, y + rad, rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
    ctx.lineTo(x + rad, y + h);
    ctx.arcTo(x, y + h, x, y + h - rad, rad);
    ctx.lineTo(x, y + rad);
    ctx.arcTo(x, y, x + rad, y, rad);
    ctx.closePath();
  }

  function fillRound(ctx, x, y, w, h, r, fill, stroke, lw) {
    rrPath(ctx, x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
  }

  function card(ctx, x, y, w, h, r, opts) {
    opts = opts || {};
    var rad = r === undefined ? 22 : r;
    if (opts.shadow !== false) {
      fillRound(ctx, x, y + 4, w, h, rad, opts.shadowColor || 'rgba(118,85,42,0.11)', null);
    }
    if (opts.border !== false) {
      fillRound(ctx, x, y + 2, w, h, rad, opts.border || COL.border, null);
    }
    fillRound(ctx, x, y, w, h, rad, opts.fill || COL.paper, opts.stroke === undefined ? (opts.border === false ? null : COL.border) : opts.stroke, opts.lineWidth || 1);
  }

  function text(ctx, value, x, y, opts) {
    opts = opts || {};
    setFont(ctx, opts.size || 15, opts.weight || 400);
    ctx.fillStyle = opts.color || COL.ink;
    ctx.textAlign = opts.align || 'left';
    ctx.textBaseline = opts.baseline || 'middle';
    if (opts.maxWidth) ctx.fillText(String(value), x, y, opts.maxWidth);
    else ctx.fillText(String(value), x, y);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function wrap(ctx, value, maxWidth, size, weight) {
    var str = String(value === undefined || value === null ? '' : value);
    var key = size + '|' + (weight || 400) + '|' + maxWidth + '|' + str;
    if (wrapCache[key]) return wrapCache[key].slice();
    var result = [];
    setFont(ctx, size, weight);
    var paragraphs = str.split('\n');
    paragraphs.forEach(function (para) {
      if (!para.length) { result.push(''); return; }
      var cur = [];
      var curW = 0;
      for (var i = 0; i < para.length; i++) {
        var ch = para.charAt(i);
        var cw = ctx.measureText(ch).width;
        if (cur.length && curW + cw > maxWidth) {
          if (CLOSING.indexOf(ch) !== -1) {
            cur.push(ch);
            result.push(cur.join(''));
            cur = []; curW = 0;
            continue;
          }
          var carry = '';
          if (OPENING.indexOf(cur[cur.length - 1]) !== -1 && cur.length > 1) {
            carry = cur.pop();
          }
          result.push(cur.join(''));
          cur = carry ? [carry] : [];
          curW = carry ? ctx.measureText(carry).width : 0;
        }
        cur.push(ch);
        curW += cw;
      }
      if (cur.length) result.push(cur.join(''));
    });
    wrapCache[key] = result.slice();
    return result;
  }

  function paragraph(ctx, value, x, top, maxWidth, opts) {
    opts = opts || {};
    var size = opts.size || 15;
    var weight = opts.weight || 400;
    var lh = opts.lineHeight || size * 1.7;
    var lines = wrap(ctx, value, maxWidth, size, weight);
    if (lines.length > (opts.maxLines || 99)) lines = lines.slice(0, opts.maxLines || 99);
    var align = opts.align || 'left';
    for (var i = 0; i < lines.length; i++) {
      var tx = x;
      if (align === 'center') tx = x + maxWidth / 2;
      else if (align === 'right') tx = x + maxWidth;
      text(ctx, lines[i], tx, top + i * lh + lh / 2, { size: size, weight: weight, color: opts.color || COL.body, align: align });
    }
    return top + lines.length * lh;
  }

  function layoutRuns(ctx, runs, maxWidth, size, lineHeight) {
    var lines = [];
    var cur = [];
    var curW = 0;
    function flush() {
      if (cur.length) { lines.push(cur); cur = []; curW = 0; }
    }
    runs.forEach(function (run) {
      var chars = run.blank ? ['\u0000'] : String(run.text || '').split('');
      chars.forEach(function (ch) {
        var w;
        if (run.blank) {
          w = 4 * 15 + 3 * 4;
        } else {
          setFont(ctx, size, run.bold ? 700 : 500);
          w = ctx.measureText(ch).width;
        }
        var piece = {
          ch: ch,
          w: w,
          bold: !!run.bold,
          color: run.color || null,
          bg: run.bg || null,
          blank: !!run.blank
        };
        if (cur.length && curW + w > maxWidth) {
          // 与 CSS 中文排版一致：句读不放行首，开引号/括号不落行尾。
          if (!run.blank && CLOSING.indexOf(ch) !== -1) {
            cur.push(piece);
            curW += w;
            flush();
            return;
          }
          var carry = null;
          if (!run.blank && OPENING.indexOf(cur[cur.length - 1].ch) !== -1 && cur.length > 1) {
            carry = cur.pop();
          }
          flush();
          if (carry) { cur.push(carry); curW += carry.w; }
        }
        cur.push(piece);
        curW += w;
      });
    });
    flush();
    return { lines: lines, height: lines.length * lineHeight, lineHeight: lineHeight, size: size };
  }

  function drawRuns(ctx, layout, x, top, opts) {
    opts = opts || {};
    var lines = layout.lines;
    var lh = layout.lineHeight;
    var size = layout.size;
    var normalWeight = opts.weight || 500;
    var normalColor = opts.color || COL.body;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var cy = top + i * lh + lh / 2;
      var cx = x;
      // 先画连续的底色块（例如把成语放进句子里高亮）。
      var j = 0;
      while (j < line.length) {
        if (line[j].bg) {
          var bg = line[j].bg;
          var start = j;
          var total = 0;
          var prior = 0;
          for (var k = 0; k < start; k++) prior += line[k].w;
          while (j < line.length && line[j].bg === bg) { total += line[j].w; j++; }
          fillRound(ctx, x + prior, cy - lh * 0.34, total + 2, lh * 0.68, 6, bg, null);
        } else {
          j++;
        }
      }
      for (var m = 0; m < line.length; m++) {
        var piece = line[m];
        if (piece.blank) {
          for (var b = 0; b < 4; b++) {
            fillRound(ctx, cx + b * 19, cy - 9, 15, 18, 4, 'rgba(255,251,243,0.85)', '#D9614C', 1.4);
          }
        } else {
          setFont(ctx, size, piece.bold ? 700 : normalWeight);
          ctx.fillStyle = piece.color || normalColor;
          ctx.fillText(piece.ch, cx, cy);
        }
        cx += piece.w;
      }
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    return top + layout.height;
  }

  function drawHighlightRuns(ctx, value, target, highlightStyle, plainStyle, gapBeforeBlank, blankAtTarget) {
    // 统一构建“前文 + 高亮或空位 + 后文”的 runs，供反馈句、题干、故事齐用。
    var str = String(value || '');
    var idx = str.indexOf(target);
    if (idx === -1) return [{ text: str }];
    var runs = [];
    if (str.slice(0, idx)) runs.push({ text: str.slice(0, idx) });
    if (blankAtTarget) runs.push({ blank: true });
    else runs.push({ text: target, bold: true, color: highlightStyle.color || '#B23D2A', bg: highlightStyle.bg || '#FBE4A8' });
    if (str.slice(idx + target.length)) runs.push({ text: str.slice(idx + target.length) });
    return runs;
  }

  function pill(ctx, x, y, value, opts) {
    opts = opts || {};
    var size = opts.size || 12;
    var weight = opts.weight || 700;
    var h = opts.h || 26;
    var padX = opts.padX === undefined ? 12 : opts.padX;
    var tw = measure(ctx, value, size, weight);
    var w = opts.width || (tw + padX * 2);
    var align = opts.align || 'left';
    var left = align === 'center' ? x - w / 2 : (align === 'right' ? x - w : x);
    if (opts.shadow) fillRound(ctx, left, y + 2.5, w, h, opts.radius || h / 2, opts.shadowColor || 'rgba(128,91,43,0.16)', null);
    fillRound(ctx, left, y, w, h, opts.radius === undefined ? h / 2 : opts.radius, opts.bg || COL.paper, opts.border || null, opts.lw || 1);
    text(ctx, value, left + w / 2, y + h / 2 + 0.2, { size: size, weight: weight, color: opts.color || COL.ink, align: 'center' });
    return w;
  }

  /* ───────────── 图标（24 × 24 视口，纯路径） ───────────── */
  function icon(ctx, name, cx, cy, size, color, lw) {
    ctx.save();
    ctx.translate(cx - size / 2, cy - size / 2);
    ctx.scale(size / 24, size / 24);
    ctx.strokeStyle = color || COL.ink;
    ctx.fillStyle = color || COL.ink;
    ctx.lineWidth = lw || 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    switch (name) {
      case 'spark':
        ctx.moveTo(12, 2.5);
        ctx.quadraticCurveTo(13.5, 9.7, 19.5, 12);
        ctx.quadraticCurveTo(13.5, 14.3, 12, 21.5);
        ctx.quadraticCurveTo(10.5, 14.3, 4.5, 12);
        ctx.quadraticCurveTo(10.5, 9.7, 12, 2.5);
        ctx.closePath(); ctx.fill(); break;
      case 'play':
        ctx.moveTo(7.5, 4.8); ctx.lineTo(19.4, 12); ctx.lineTo(7.5, 19.2); ctx.closePath(); ctx.fill(); break;
      case 'arrowRight':
        ctx.moveTo(5, 12); ctx.lineTo(19, 12);
        ctx.moveTo(13, 6); ctx.lineTo(19, 12); ctx.lineTo(13, 18); ctx.stroke(); break;
      case 'chevronRight':
        ctx.moveTo(9, 5); ctx.lineTo(16, 12); ctx.lineTo(9, 19); ctx.stroke(); break;
      case 'close':
        ctx.moveTo(6, 6); ctx.lineTo(18, 18);
        ctx.moveTo(18, 6); ctx.lineTo(6, 18); ctx.stroke(); break;
      case 'check':
        ctx.moveTo(4.5, 12.5); ctx.lineTo(9.5, 17.5); ctx.lineTo(19.5, 6.5); ctx.stroke(); break;
      case 'plus':
        ctx.moveTo(12, 5); ctx.lineTo(12, 19); ctx.moveTo(5, 12); ctx.lineTo(19, 12); ctx.stroke(); break;
      case 'refresh':
        ctx.arc(12, 12, 7.3, -0.5, Math.PI * 1.25);
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(3.6, 8.6); ctx.lineTo(5.6, 5.0); ctx.lineTo(9.4, 6.7); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(20.4, 15.4); ctx.lineTo(18.4, 19.0); ctx.lineTo(14.6, 17.3); ctx.closePath(); ctx.fill(); break;
      case 'bulb':
        ctx.moveTo(9, 18.2); ctx.lineTo(15, 18.2);
        ctx.moveTo(10.2, 21.2); ctx.lineTo(13.8, 21.2);
        ctx.moveTo(12, 3); ctx.bezierCurveTo(7.2, 3, 5.2, 6.5, 6.4, 10.2);
        ctx.bezierCurveTo(7.0, 12.0, 8.1, 13.0, 8.8, 14.5); ctx.lineTo(8.8, 16.0); ctx.lineTo(15.2, 16.0);
        ctx.lineTo(15.2, 14.5); ctx.bezierCurveTo(15.9, 13.0, 17.0, 12.0, 17.6, 10.2);
        ctx.bezierCurveTo(18.8, 6.5, 16.8, 3, 12, 3); ctx.closePath(); ctx.stroke(); break;
      case 'sparkles':
        ctx.moveTo(10.5, 3.0); ctx.quadraticCurveTo(11.8, 8.6, 17.2, 10.5);
        ctx.quadraticCurveTo(11.8, 12.4, 10.5, 18.0); ctx.quadraticCurveTo(9.2, 12.4, 3.8, 10.5);
        ctx.quadraticCurveTo(9.2, 8.6, 10.5, 3.0); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(18.2, 14.6); ctx.quadraticCurveTo(18.9, 18.0, 21.8, 19.0);
        ctx.quadraticCurveTo(18.9, 20.0, 18.2, 23.0); ctx.quadraticCurveTo(17.5, 20.0, 14.6, 19.0);
        ctx.quadraticCurveTo(17.5, 18.0, 18.2, 14.6); ctx.closePath(); ctx.stroke(); break;
      case 'clock':
        ctx.arc(12, 12, 8.5, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(12, 7.5); ctx.lineTo(12, 12); ctx.lineTo(15, 14); ctx.stroke(); break;
      case 'say':
        rrPath(ctx, 9, 3, 6, 11, 3); ctx.stroke();
        ctx.beginPath(); ctx.arc(12, 11, 6.5, Math.PI, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(12, 17.5); ctx.lineTo(12, 21); ctx.moveTo(8.5, 21); ctx.lineTo(15.5, 21); ctx.stroke(); break;
      case 'theater':
        ctx.moveTo(4.5, 20); ctx.lineTo(4.5, 10.2);
        ctx.bezierCurveTo(4.5, 1.9, 19.5, 1.9, 19.5, 10.2); ctx.lineTo(19.5, 20);
        ctx.moveTo(2.5, 20); ctx.lineTo(21.5, 20);
        ctx.moveTo(9, 20); ctx.lineTo(9, 14.7);
        ctx.bezierCurveTo(9, 8.9, 15, 8.9, 15, 14.7); ctx.lineTo(15, 20);
        ctx.moveTo(2.5, 10.2); ctx.lineTo(12, 4.3); ctx.lineTo(21.5, 10.2); ctx.stroke(); break;
      case 'album':
        rrPath(ctx, 4.5, 3.5, 15, 17, 3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(8.5, 8.5); ctx.lineTo(15.5, 8.5);
        ctx.moveTo(8.5, 12.5); ctx.lineTo(15.5, 12.5); ctx.moveTo(8.5, 16.5); ctx.lineTo(12.8, 16.5); ctx.stroke(); break;
      case 'parent':
        ctx.arc(9, 8, 3.2, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2.8, 20); ctx.bezierCurveTo(3.3, 16.2, 5.6, 14.4, 9, 14.4);
        ctx.bezierCurveTo(12.4, 14.4, 14.7, 16.2, 15.2, 20);
        ctx.moveTo(16.5, 8.5); ctx.lineTo(21.5, 8.5); ctx.moveTo(19, 6); ctx.lineTo(19, 11); ctx.stroke(); break;
      case 'volume':
        ctx.moveTo(4, 9.5); ctx.lineTo(7.2, 9.5); ctx.lineTo(11.5, 5.9); ctx.lineTo(11.5, 18.1); ctx.lineTo(7.2, 14.5); ctx.lineTo(4, 14.5); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(11.5, 12, 4.2, -0.7, 0.7); ctx.stroke();
        ctx.beginPath(); ctx.arc(11.5, 12, 8.2, -0.7, 0.7); ctx.stroke(); break;
      case 'volumeOff':
        ctx.moveTo(4, 9.5); ctx.lineTo(7.2, 9.5); ctx.lineTo(11.5, 5.9); ctx.lineTo(11.5, 18.1); ctx.lineTo(7.2, 14.5); ctx.lineTo(4, 14.5); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(4.5, 4); ctx.lineTo(19.5, 20); ctx.stroke(); break;
      case 'star':
        for (var i = 0; i < 10; i++) {
          var ang = -Math.PI / 2 + i * Math.PI / 5;
          var r = i % 2 === 0 ? 10.6 : 4.9;
          var px = 12 + Math.cos(ang) * r;
          var py = 12.6 + Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); break;
      case 'lock':
        rrPath(ctx, 5, 10.5, 14, 10.5, 3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(8, 10.5); ctx.lineTo(8, 8); ctx.arc(12, 8, 4, Math.PI, 0); ctx.lineTo(16, 10.5); ctx.stroke(); break;
      default: break;
    }
    ctx.restore();
  }

  function stars(ctx, x, cy, count, max, size, colorOn, colorOff) {
    var total = max || 5;
    var gap = size * 1.18;
    for (var i = 0; i < total; i++) {
      icon(ctx, 'star', x + i * gap, cy, size, i < (count || 0) ? (colorOn || '#E3A01C') : (colorOff || '#E3D7C4'));
    }
    return x + total * gap;
  }

  function brand(ctx, x, y, size) {
    fillRound(ctx, x + size * 0.06, y + size * 0.10, size, size, size * 0.28, 'rgba(171,91,53,0.18)', null);
    fillRound(ctx, x, y, size, size, size * 0.28, '#E66850', null);
    ctx.save();
    ctx.globalAlpha = 0.42;
    fillRound(ctx, x + size * 0.10, y + size * 0.08, size * 0.80, size * 0.55, size * 0.24, '#F79A7D', null);
    ctx.restore();
    icon(ctx, 'spark', x + size * 0.5, y + size * 0.5, size * 0.66, '#FFF9F0');
  }

  function avatar(ctx, kind, cx, cy, r) {
    var girl = kind === 'xiaoman';
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath();
    ctx.fillStyle = girl ? '#FBE6D6' : '#E4F1EE'; ctx.fill();
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.clip();
    // 肩
    ctx.fillStyle = girl ? '#E67455' : '#587DB4';
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 1.08, r * 0.86, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    // 发
    ctx.fillStyle = '#1D2538';
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.12, r * 0.62, Math.PI, 0); ctx.closePath(); ctx.fill();
    if (girl) {
      ctx.beginPath(); ctx.arc(cx - r * 0.56, cy - r * 0.55, r * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + r * 0.56, cy - r * 0.55, r * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ED6A52';
      ctx.beginPath(); ctx.arc(cx - r * 0.34, cy - r * 0.40, r * 0.09, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + r * 0.34, cy - r * 0.40, r * 0.09, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(cx + r * 0.10, cy - r * 0.82, r * 0.16, 0, Math.PI * 2); ctx.fill();
    }
    // 脸
    ctx.fillStyle = '#F6C8A4';
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.12, r * 0.53, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1D2538';
    ctx.beginPath(); ctx.arc(cx - r * 0.20, cy + r * 0.08, r * 0.055, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.20, cy + r * 0.08, r * 0.055, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8F4C37'; ctx.lineWidth = Math.max(1.2, r * 0.08); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.20, r * 0.18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
  }

  function button(ctx, x, y, w, h, label, opts) {
    opts = opts || {};
    var variant = opts.variant || 'primary';
    var r = opts.radius === undefined ? 18 : opts.radius;
    var bg, stroke, fg, shadow, lw, grad;
    if (variant === 'primary') {
      grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, '#EC7C5D'); grad.addColorStop(1, '#D6523B');
      bg = grad; fg = '#FFFFFF'; shadow = 'rgba(157,59,38,0.28)';
    } else if (variant === 'teal') {
      grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, '#369C90'); grad.addColorStop(1, '#23766D');
      bg = grad; fg = '#FFFFFF'; shadow = 'rgba(27,95,87,0.26)';
    } else if (variant === 'soft') {
      bg = '#DDF0EC'; stroke = '#C4E2DD'; fg = COL.tealDark; shadow = null; lw = 1;
    } else if (variant === 'paper') {
      bg = '#FFFCF5'; stroke = '#D8C6AF'; fg = COL.ink; shadow = '#E8DAC8'; lw = 1.3;
    } else if (variant === 'warn') {
      bg = '#FDE9E3'; stroke = '#E36A52'; fg = '#9E3725'; shadow = null; lw = 1.3;
    } else if (variant === 'ghost') {
      bg = 'rgba(255,251,243,0.65)'; stroke = '#D8C9B5'; fg = COL.ink; shadow = null; lw = 1.2;
    } else {
      bg = '#F1EADF'; stroke = '#E5D8C5'; fg = '#7B7061'; shadow = null; lw = 1;
    }
    if (shadow && typeof shadow === 'string' && shadow.charAt(0) === '#') {
      fillRound(ctx, x, y + 3, w, h, r, shadow, null);
    }
    if (opts.disabled) {
      fillRound(ctx, x, y, w, h, r, '#F1EADF', '#E5D8C5', 1);
    } else {
      fillRound(ctx, x, y + (shadow && shadow.charAt(0) === 'r' ? 3.5 : 0), w, h, r, bg, stroke || null, lw || 1);
      if (shadow && shadow.charAt(0) === 'r') {
        // 渐变按钮的底部厚阴影，保持与 H5 相同的手作按钮质感。
        fillRound(ctx, x, y + 3.5, w, h, r, shadow, null);
        fillRound(ctx, x, y, w, h, r, bg, null, 1);
      }
    }
    var size = opts.size || 18;
    var weight = opts.weight || 700;
    var mainColor = opts.disabled ? '#8A7D6C' : (opts.color || fg);
    var hasSub = !!opts.sub;
    var iconName = opts.icon || null;
    var rightIcon = opts.rightIcon || null;
    var iconSize = opts.iconSize || 18;
    var tw = measure(ctx, label, size, weight);
    var total = tw + (iconName ? iconSize + 7 : 0) + (rightIcon ? iconSize + 7 : 0);
    var startX = x + (w - total) / 2;
    var mainY = y + (hasSub ? h * 0.37 : h / 2) + 0.3;
    if (iconName) icon(ctx, iconName, startX + iconSize / 2, mainY, iconSize, mainColor);
    text(ctx, label, startX + (iconName ? iconSize + 7 : 0), mainY, { size: size, weight: weight, color: mainColor });
    if (rightIcon) icon(ctx, rightIcon, startX + tw + (iconName ? iconSize + 7 : 0) + 7 + iconSize / 2, mainY, iconSize, mainColor);
    if (hasSub) {
      text(ctx, opts.sub, x + w / 2, y + h * 0.70, { size: opts.subSize || 11.5, weight: 500, color: opts.subColor || mainColor, align: 'center', maxWidth: w - 24 });
    }
  }

  module.exports = {
    COL: COL,
    font: font,
    measure: measure,
    fitSize: fitSize,
    rrPath: rrPath,
    fillRound: fillRound,
    card: card,
    text: text,
    wrap: wrap,
    paragraph: paragraph,
    layoutRuns: layoutRuns,
    drawRuns: drawRuns,
    drawHighlightRuns: drawHighlightRuns,
    pill: pill,
    icon: icon,
    stars: stars,
    brand: brand,
    avatar: avatar,
    button: button
  };
}());
