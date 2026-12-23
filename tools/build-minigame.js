// 把经过测试的共享模块同步进原生微信小游戏工程，并合成离线提示音。
// 用法：npm run build:minigame（可用 --audio 强制重写音频）。
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const VENDOR = path.join(ROOT, 'minigame', 'js', 'vendor');
const AUDIO = path.join(ROOT, 'minigame', 'audio');
const SHARED = ['content.js', 'core.js', 'illustrations.js'];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyShared() {
  ensureDir(VENDOR);
  SHARED.forEach((name) => {
    const from = path.join(ROOT, 'js', name);
    const to = path.join(VENDOR, name);
    fs.copyFileSync(from, to);
  });
  console.log('已同步共享模块：' + SHARED.join(', '));
}

function note(freq, start, duration, volume, kind) {
  const samples = new Float32Array(Math.ceil(duration * RATE));
  for (let i = 0; i < samples.length; i++) {
    const t = i / RATE;
    const attack = Math.min(1, t / 0.008);
    const release = Math.exp(-t * (kind === 'click' ? 36 : 6.5));
    const wave = Math.sin(2 * Math.PI * freq * t);
    const octave = kind === 'success' ? 0.16 * Math.sin(2 * Math.PI * freq * 2 * t) : 0;
    samples[i] = (wave + octave) * attack * release * volume;
  }
  return { samples, start: Math.round(start * RATE) };
}

const RATE = 22050;
const TRACKS = {
  click: { seconds: 0.10, parts: [note(660, 0, 0.10, 0.28, 'click')] },
  correct: {
    seconds: 0.58,
    parts: [note(523.25, 0, 0.18, 0.40), note(659.25, 0.09, 0.20, 0.40), note(783.99, 0.18, 0.36, 0.42)]
  },
  retry: {
    seconds: 0.42,
    parts: [note(392, 0, 0.18, 0.34), note(329.63, 0.11, 0.28, 0.32)]
  },
  success: {
    seconds: 1.05,
    parts: [
      note(523.25, 0.00, 0.22, 0.36, 'success'),
      note(659.25, 0.105, 0.24, 0.36, 'success'),
      note(783.99, 0.21, 0.28, 0.36, 'success'),
      note(1046.5, 0.315, 0.62, 0.38, 'success'),
      note(783.99, 0.42, 0.55, 0.22, 'success')
    ]
  }
};

function wavBuffer(track) {
  const total = Math.ceil(track.seconds * RATE);
  const mix = new Float32Array(total);
  track.parts.forEach((part) => {
    for (let i = 0; i < part.samples.length && part.start + i < total; i++) {
      mix[part.start + i] += part.samples[i];
    }
  });
  const data = Buffer.alloc(total * 2);
  for (let i = 0; i < total; i++) {
    const v = Math.max(-1, Math.min(1, mix[i]));
    data.writeInt16LE(Math.round(v * 30000), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

function writeAudio(force) {
  ensureDir(AUDIO);
  const forceWrite = force || process.argv.includes('--audio');
  Object.keys(TRACKS).forEach((name) => {
    const out = path.join(AUDIO, name + '.wav');
    if (!forceWrite && fs.existsSync(out)) return;
    fs.writeFileSync(out, wavBuffer(TRACKS[name]));
  });
  console.log('离线提示音就绪：' + Object.keys(TRACKS).join(', '));
}

copyShared();
writeAudio(false);
