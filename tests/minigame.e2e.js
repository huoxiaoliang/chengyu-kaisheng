/*
 * 成语开演啦 · 原生小游戏端到端验收（Playwright 驱动浏览器兼容层）
 *
 * 运行：npm run test:minigame
 * 兼容层只提供最小 wx -> CommonJS/Canvas/指针事件 的转接，实际执行 minigame/js/** 原生代码。
 * 本文件走通：欢迎→搭档→首页→初遇→答错→答对→印章→每日上限→家长门→加演→锦囊册/详情
 * →中途离场确认→重置→次日到期复习（首次答错不升星 / 两问全对升星）。
 */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const assert = require('assert/strict');
const { chromium } = require('playwright-core');
const { listen } = require('../tools/minigame-server.js');
const Core = require('../js/core.js');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(ROOT, 'docs', 'screenshots', 'native');
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
].filter(Boolean);

function findBrowser() {
  for (const c of CHROME_CANDIDATES) if (fs.existsSync(c)) return c;
  throw new Error('未找到本机 Chrome / Edge，请通过 CHROME_PATH 指定浏览器路径。');
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const same = (a, b, msg) => assert.deepEqual(a, b, msg);

(async () => {
  // 原生工程的随包共享模块必须与源头一致；否则先运行 npm run build:minigame。
  for (const name of ['content.js', 'core.js', 'illustrations.js']) {
    const digest = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    assert.equal(
      digest(path.join(ROOT, 'minigame', 'js', 'vendor', name)),
      digest(path.join(ROOT, 'js', name)),
      'minigame/js/vendor/' + name + ' 与 js/' + name + ' 不一致，请先运行 npm run build:minigame'
    );
  }
  for (const name of ['click', 'correct', 'retry', 'success']) {
    const wav = path.join(ROOT, 'minigame', 'audio', name + '.wav');
    assert.ok(fs.existsSync(wav) && fs.statSync(wav).size > 44, '随包提示音缺少：minigame/audio/' + name + '.wav（请运行 npm run build:minigame）');
  }
  for (const id of ['xing', 'qi', 'chui', 'yi', 'san', 'jin', 'po', 'shou', 'xiong']) {
    for (const scene of ['teach', 'quiz', 'review']) {
      const mp3 = path.join(ROOT, 'minigame', 'audio', 'narration-' + id + '-' + scene + '.mp3');
      assert.ok(fs.existsSync(mp3) && fs.statSync(mp3).size > 44, '随包朗读音频缺少：minigame/audio/narration-' + id + '-' + scene + '.mp3（请运行 tools/make-narration-mp3.py）');
    }
  }
  fs.mkdirSync(SHOTS, { recursive: true });
  const server = await listen(0, '127.0.0.1');
  const base = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ executablePath: findBrowser(), headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  page.on('console', (msg) => { if (msg.type() === 'error') pageErrors.push('[console] ' + msg.text()); });

  async function debug() {
    return page.evaluate(() => window.__CYK_MG__.getDebug());
  }
  async function waitReady(label) {
    await page.waitForFunction(() => window.__CYK_MG_READY__ || window.__CYK_MG_ERROR__, null, { timeout: 6000 });
    const loadError = await page.evaluate(() => window.__CYK_MG_ERROR__ || null);
    assert.equal(loadError, null, (label || '原生代码载入') + ' 失败：' + loadError);
    await page.evaluate(() => window.__CYK_MG__.render());
    const d = await debug();
    assert.equal(d.lastError, null, (label || '渲染') + ' 出现运行时错误：' + d.lastError);
    return d;
  }
  async function shot(name) {
    // 等自动消失的 toast 走完，截图保持干净；若页面本身没有 toast 会立即返回。
    await page.waitForFunction(() => !window.__CYK_MG__.getDebug().toastText, null, { timeout: 3500 }).catch(() => {});
    await sleep(120);
    await page.screenshot({ path: path.join(SHOTS, name) });
  }
  async function tap(id) {
    const pos = await page.evaluate((targetId) => window.__CYK_MG__.ensureTarget(targetId), id);
    if (!pos) {
      const d = await debug();
      throw new Error('找不到可点击目标 ' + id + '；当前目标：' + d.targets.map((t) => t.id).join(', '));
    }
    await page.mouse.click(pos.x, pos.y);
    await sleep(75);
    const d = await debug();
    assert.equal(d.lastError, null, '点击 ' + id + ' 后出错：' + d.lastError);
    assert.equal(d.lastTapTarget && d.lastTapTarget.id, id, '点击未命中 ' + id + '，实际命中 ' + JSON.stringify(d.lastTapTarget) + '，坐标 ' + JSON.stringify(pos));
    return d;
  }
  async function hasTarget(id) {
    return page.evaluate((targetId) => !!window.__CYK_MG__.ensureTarget(targetId), id);
  }
  async function seedStorage(state, prefs) {
    await page.evaluate(({ state, prefs }) => {
      const p = window.__CYK_HARNESS__.storePrefix;
      localStorage.setItem(p + 'cyk_state_v1', JSON.stringify(state));
      localStorage.setItem(p + 'cyk_prefs_v1', JSON.stringify(prefs));
    }, { state, prefs });
    await page.reload({ waitUntil: 'load' });
    return waitReady('写入本机进度后重载');
  }
  const result = [];
  const passed = (label) => { result.push(label); console.log('PASS ' + label); };

  // ── 1. 欢迎 → 搭档 → 首页 ────────────────────────────────────────────
  await page.goto(base + '/?w=390&h=844', { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  let d = await waitReady('首次载入');
  same(d.screen, 'welcome', '初次进入应在欢迎页');
  same(d.targets.map((t) => t.id), ['welcome-start'], '欢迎页只应有开始按钮目标');
  await shot('01-welcome.png');
  d = await tap('welcome-start');
  same(d.screen, 'guide', '开始后应进入搭档页');
  assert.ok(d.state.welcomed, '点开始后应记住已欢迎');
  assert.ok(d.targets.some((t) => t.id === 'guide-xiaoman') && d.targets.some((t) => t.id === 'guide-xiaoan'), '搭档页应有两个可选搭档');
  await shot('02-guide.png');
  d = await tap('guide-xiaoman');
  same(d.screen, 'home'); same(d.guide, 'xiaoman');
  assert.ok(d.targets.some((t) => t.id === 'home-start'), '首页应有开演按钮');
  assert.ok(d.state.progress.xing === undefined, '首场开始前不应写入印章');
  await shot('03-home.png');
  // 声音开关
  const playCount0 = await page.evaluate(() => window.__CYK_HARNESS__.audioPlays.length);
  d = await tap('home-sound');
  same(d.state.settings.sound, false, '点声音按钮应关闭声音');
  same(d.targets.some((t) => t.id === 'home-start'), true, '开关声音不应影响首页其他目标');
  d = await tap('home-sound');
  same(d.state.settings.sound, true, '再点声音按钮应恢复声音');
  passed('01 原生欢迎→搭档→首页；首场推荐正确；声音开关双向生效');

  // ── 2. 初遇场：看故事 → 答错 → 再选 → 正确 → 20秒 → 收下印章 ──────
  d = await tap('home-start');
  same(d.screen, 'play'); same(d.stage, 'teach'); same(d.type, 'new'); same(d.idiomId, 'xing');
  assert.ok(d.targets.some((t) => t.id === 'teach-next'), '看故事页应有去选成语按钮');
  assert.ok(d.targets.some((t) => t.id === 'teach-listen'), '看故事页应有听一遍故事按钮');
  const playsBefore = await page.evaluate(() => window.__CYK_HARNESS__.audioPlays.length);
  d = await tap('teach-listen');
  const playsAfter = await page.evaluate(() => window.__CYK_HARNESS__.audioPlays.slice());
  assert.ok(playsAfter.length > playsBefore && playsAfter[playsAfter.length - 1] === 'audio/narration-xing-teach.mp3', '点听故事应播放随包 narration-xing-teach.mp3');
  await shot('04-teach.png');
  d = await tap('teach-next');
  same(d.stage, 'quiz', '应进入选成语');
  same(d.options.length, 3, '第一题应给出三个选项');
  same([...d.options].sort(), ['chui', 'shou', 'xing'], '第一题选项应是同幕的三个成语');
  assert.ok(d.options.includes('xing'), '第一题正确选项应在其中');
  assert.ok(d.targets.some((t) => t.id === 'quiz-listen'), '选成语页应有听一遍题目按钮');
  const playsBefore2 = await page.evaluate(() => window.__CYK_HARNESS__.audioPlays.length);
  d = await tap('quiz-listen');
  const playsAfter2 = await page.evaluate(() => window.__CYK_HARNESS__.audioPlays.slice());
  assert.ok(playsAfter2.length > playsBefore2 && playsAfter2[playsAfter2.length - 1] === 'audio/narration-xing-quiz.mp3', '点听题目应播放随包 narration-xing-quiz.mp3');
  await shot('05-quiz.png');
  const wrongId = d.options.find((x) => x !== 'xing');
  d = await tap('answer-' + wrongId);
  same(d.feedback && d.feedback.correct, false, '选错应给提示');
  same(Object.keys(d.state.progress).length, 0, '答错不应写入学习记录');
  assert.ok(d.targets.some((t) => t.id === 'feedback-retry'), '答错后应有再选一次按钮');
  await shot('06-feedback-wrong.png');
  d = await tap('feedback-retry');
  same(d.feedback, null, '再选一次应关闭提示');
  const beforeCorrect = await page.evaluate(() => window.__CYK_HARNESS__.audioPlays.slice());
  d = await tap('answer-xing');
  same(d.feedback && d.feedback.correct, true, '选对应答对');
  const afterCorrect = await page.evaluate(() => window.__CYK_HARNESS__.audioPlays.slice());
  assert.ok(afterCorrect.length > beforeCorrect.length && afterCorrect[afterCorrect.length - 1] === 'audio/correct.wav', '答对时应播放随包 correct.wav 提示音');
  await shot('07-feedback-correct.png');
  d = await tap('feedback-continue');
  same(d.stage, 'closure', '正确反馈后应进入印章页');
  same(d.level, 1, '初遇应显示 1 颗星');
  assert.ok(d.targets.some((t) => t.id === 'say-timer') && d.targets.some((t) => t.id === 'closure-commit'), '印章页应有20秒口述与收下印章按钮');
  await shot('08-closure.png');
  d = await tap('say-timer');
  same(d.sayTimerActive, true, '点“给我20秒”应启动计时');
  d = await tap('closure-commit');
  same(d.screen, 'home'); same(d.overlay, null);
  same(d.state.progress.xing.level, 1, '初遇首次答对应得 1 星'); same(d.state.progress.xing.nextDue, Core.addDaysKey(d.today, 1), '初遇首次答对应 1 天后复习');
  same(d.state.plays[d.today].length, 1, '今日已演应为 1 场');
  assert.ok(d.targets.some((t) => t.id === 'home-start'), '还没到每日上限时应能继续第二场');
  passed('02 初遇场全流程：答错→再选→答对→20秒计时→1星印章落盘');

  // ── 3. 第二场完成 → 每日 2 场自动收工，无继续刷入口 ─────────────────
  d = await tap('home-start');
  same(d.idiomId, 'qi'); same(d.stage, 'teach'); same(d.type, 'new');
  d = await tap('teach-next');
  same(d.stage, 'quiz'); same(d.options.length, 3, '第二题应给出三个选项');
  assert.ok(d.options.includes('qi'), '第二题正确选项应在其中');
  d = await tap('answer-qi');
  same(d.feedback && d.feedback.correct, true);
  d = await tap('feedback-continue');
  same(d.stage, 'closure');
  d = await tap('closure-commit');
  same(d.state.progress.qi.level, 1, '第二枚应为 1 星');
  same(d.state.plays[d.today].length, 2, '今天应已演 2 场');
  same(await hasTarget('home-start'), false, '每日 2 场结束后首页不应再出现开演按钮');
  assert.ok(d.targets.some((t) => t.id === 'nav-parent'), '收工页应仍可进入家长小站');
  await shot('09-daily-done.png');
  passed('03 第二场完成即收工：每日 2 场上限生效，首页不存在继续刷的入口');

  // ── 4. 家长门、陪伴面板、加演一场 ────────────────────────────────────
  d = await tap('nav-parent');
  same(d.overlay, 'gate', '点家长 tab 应先进入家长门');
  assert.ok(d.gate && Array.isArray(d.gate.values) && d.gate.values.length === 6, '家长门应有 6 个不同选项');
  same(new Set(d.gate.values).size, 6, '家长门选项不应重复');
  assert.ok(d.gate.values.includes(d.gate.answer), '家长门选项应包含正确答案');
  await shot('10-parent-gate.png');
  const wrongGateIndex = d.gate.values.findIndex((v) => v !== d.gate.answer);
  d = await tap('gate-opt-' + wrongGateIndex);
  same(d.overlay, 'gate', '答错家长门应留在门上');
  assert.ok(d.toastText, '答错家长门应给提示');
  const rightGateIndex = d.gate.values.findIndex((v) => v === d.gate.answer);
  d = await tap('gate-opt-' + rightGateIndex);
  same(d.overlay, 'parent', '答对家长门应进入家长小站');
  same(d.state.settings.sound, true, '进入家长小站不应改变声音设置');
  assert.ok(d.targets.some((t) => t.id === 'parent-extra'), '还能加演时应出现加演按钮');
  assert.ok(d.targets.some((t) => t.id === 'parent-reset-arm'), '应出现重置按钮');
  await shot('11-parent.png');
  // 滚到家长面板底部：重置按钮可点，但不点
  const resetPos = await page.evaluate(() => window.__CYK_MG__.ensureTarget('parent-reset-arm'));
  assert.ok(resetPos, '家长面板应能滚动到重置按钮');
  const parentScrollBefore = (await debug()).scroll.parent;
  assert.ok(parentScrollBefore > 0, '家长面板应能上下滚动');
  await shot('12-parent-bottom.png');
  // 关闭面板回到首页，再进一次家长小站做加演，保持状态干净。
  d = await tap('parent-close');
  same(d.overlay, null, '关闭家长面板应回到首页');
  d = await tap('nav-parent');
  d = await tap('gate-opt-' + d.gate.values.findIndex((v) => v === d.gate.answer));
  same(d.overlay, 'parent');
  d = await tap('parent-extra');
  same(d.state.plays[d.today] ? d.state.plays[d.today].length : 0, 2, '加演不应伪造已完成场次');
  same(Core.getHomeInfo(d.state, d.today).dailyLimit, 3, '家长加演后今天上限应变为 3 场');
  same(d.state.extras[d.today], 1, '今天应记录使用过 1 次加演');
  await shot('13-parent-after-extra.png');
  d = await tap('parent-close');
  same(d.screen, 'home');
  assert.ok(d.targets.some((t) => t.id === 'home-start'), '加演后首页应重新出现开演按钮');
  passed('04 家长门算术题答错不放行；小站可滚动、能加演 1 场且每日上限变为 3');

  // ── 5. 锦囊册、已学详情、未学不可点 ─────────────────────────────────
  d = await tap('nav-album');
  same(d.screen, 'collection');
  assert.ok(d.targets.some((t) => t.id === 'album-card-xing'), '已学“兴高采烈”应可点开；当前目标：' + d.targets.map((t) => t.id).join(', '));
  assert.ok(d.targets.some((t) => t.id === 'album-card-qi'), '已学“七上八下”应可点开；当前目标：' + d.targets.map((t) => t.id).join(', '));
  same(await hasTarget('album-card-chui'), false, '未学“垂头丧气”不应作为可点击卡');
  await shot('14-collection.png');
  d = await tap('album-card-xing');
  same(d.overlay, 'detail', '点已学锦囊应打开详情');
  assert.ok(d.targets.some((t) => t.id === 'detail-close') && d.targets.some((t) => t.id === 'detail-done'), '详情应有收好/关闭按钮');
  await shot('15-detail.png');
  d = await tap('detail-done');
  same(d.overlay, null); same(d.screen, 'collection');
  passed('05 锦囊册仅已学 2 枚可点；详情完整展示并可关闭');

  // ── 6. 中途退出确认：取消可继续；离开不写半截记录 ───────────────────
  d = await tap('nav-home');
  same(d.screen, 'home');
  d = await tap('home-start');            // 加演的第一场，应是未学“垂头丧气”
  same(d.idiomId, 'chui'); same(d.type, 'new'); same(d.stage, 'teach');
  d = await tap('play-close');
  same(d.overlay, 'exit', '中途点关闭应弹出离场确认');
  await shot('16-exit-dialog.png');
  d = await tap('exit-cancel');
  same(d.overlay, null); same(d.screen, 'play'); same(d.stage, 'teach'); same(d.idiomId, 'chui');
  d = await tap('play-close');
  d = await tap('exit-confirm');
  same(d.screen, 'home'); same(d.overlay, null); same(d.stage, null);
  assert.ok(!d.state.progress.chui, '中途离场不应写入“垂头丧气”印章');
  same(d.state.plays[d.today].length, 2, '中途离场不应增加已完成场次');
  assert.ok(d.targets.some((t) => t.id === 'home-start'), '离场未用完加演额度，首页可再次开始');
  passed('06 中途离场：取消回到原进度；确认离开不写半截记录、不增场次');

  // ── 7. 家长重置：两段确认生效，搭档保留 ────────────────────────────
  d = await tap('nav-parent');
  d = await tap('gate-opt-' + d.gate.values.findIndex((v) => v === d.gate.answer));
  d = await tap('parent-reset-arm');
  same(d.overlay, 'parent', '第一次点重置只应进入待确认');
  same(d.resetArmed, true, '第一次点重置应显示再次确认');
  d = await tap('parent-reset-arm');
  same(d.overlay, null, '确认重置后家长面板应关闭并回首页');
  same(d.screen, 'home'); same(d.guide, 'xiaoman', '重置学习记录应保留搭档');
  same(Object.keys(d.state.progress).length, 0, '重置后不应有任何印章');
  same(d.state.settings.sound, true, '重置学习记录应保留声音偏好');
  assert.ok(d.targets.some((t) => t.id === 'home-start'), '重置后应能重新开始');
  await shot('17-after-reset.png');
  passed('07 家长重置需连续两次确认；重置后学习记录清空而搭档与声音偏好保留');

  // ── 8. 次日复习：首次答错不升星、间隔缩短；两问全对才升星、间隔拉长 ─
  const today = Core.todayKey(Date.now());
  const yesterday = Core.addDaysKey(today, -1);
  let seed = Core.createInitialState();
  seed = Core.markWelcomed(seed);
  seed = Core.learnIdiom(seed, 'xing', yesterday, { firstTry: true, now: Date.now() - 86400000 });
  seed = Core.learnIdiom(seed, 'qi', yesterday, { firstTry: true, now: Date.now() - 86400000 });
  const seedInfo = Core.getHomeInfo(seed, today);
  assert.equal(seedInfo.plan.length, 2, '种子数据应产生两场到期复习');
  same(seedInfo.plan.map((p) => p.type), ['review', 'review'], '种子数据的两场都应是复习');
  same(seedInfo.plan.map((p) => p.idiomId), ['xing', 'qi'], '种子数据的复习顺序应为 xing→qi');
  d = await seedStorage(seed, { guide: 'xiaoman' });
  same(d.screen, 'home'); same(d.guide, 'xiaoman');
  assert.ok(d.targets.some((t) => t.id === 'home-start'), '复习日首页应有开始按钮');
  await shot('18-review-home.png');
  d = await tap('home-start');
  same(d.type, 'review'); same(d.stage, 'quiz'); same(d.idiomId, 'xing');
  await shot('19-review-question.png');
  d = await tap('answer-' + d.options.find((x) => x !== 'xing'));
  same(d.feedback && d.feedback.correct, false);
  await shot('20-review-feedback-wrong.png');
  d = await tap('feedback-retry');
  d = await tap('answer-xing');
  same(d.feedback && d.feedback.correct, true);
  d = await tap('feedback-continue');
  same(d.stage, 'review', '复习第一问正确后应进入换故事的迁移一问');
  d = await tap('answer-xing');
  same(d.feedback && d.feedback.correct, true, '迁移一问应答对');
  d = await tap('feedback-continue');
  same(d.stage, 'closure', '复习两问结束后应进入复习印章页');
  same(d.level, 1, '第一问曾答错，复习不应升星');
  assert.ok(d.targets.some((t) => t.id === 'closure-commit'), '复习印章页应有收下印章');
  await shot('21-review-closure-retry.png');
  d = await tap('closure-commit');
  same(d.state.progress.xing.level, 1, '首次答错后复习不应升星');
  same(d.state.progress.xing.nextDue, Core.addDaysKey(today, 1), '首次答错后复习应缩短为明天再认');
  same(d.state.plays[today].length, 1);
  assert.ok(d.targets.some((t) => t.id === 'home-start'), '还有一场复习时应能继续');
  d = await tap('home-start');
  same(d.type, 'review'); same(d.idiomId, 'qi'); same(d.stage, 'quiz');
  d = await tap('answer-qi'); same(d.feedback && d.feedback.correct, true);
  d = await tap('feedback-continue'); same(d.stage, 'review');
  d = await tap('answer-qi'); same(d.feedback && d.feedback.correct, true);
  d = await tap('feedback-continue'); same(d.stage, 'closure');
  same(d.level, 2, '复习两问全对后应升到 2 星');
  await shot('22-review-upgrade.png');
  d = await tap('closure-commit');
  same(d.state.progress.qi.level, 2, '复习两问全对后应升到 2 星');
  same(d.state.progress.qi.nextDue, Core.addDaysKey(today, 3), '升到 2 星后间隔应为 3 天');
  same(d.state.plays[today].length, 2, '今天应完成两场复习');
  same(await hasTarget('home-start'), false, '每日两场复习后应自动收工');
  await shot('23-review-done.png');
  passed('08 次日复习：先换故事再迁移；首次答错不升星且明天重来；两问全对升 2 星、3 天后再见');

  // ── 9. 小屏与宽屏排版冒烟 ───────────────────────────────────────────
  const small = await browser.newPage({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 });
  await small.goto(base + '/?w=360&h=740', { waitUntil: 'load' });
  await small.waitForFunction(() => window.__CYK_MG_READY__ || window.__CYK_MG_ERROR__, null, { timeout: 6000 });
  const smallErr = await small.evaluate(() => window.__CYK_MG_ERROR__ || window.__CYK_MG__.getDebug().lastError);
  assert.equal(smallErr, null, '360×740 小屏冒烟失败：' + smallErr);
  const smallPos = await small.evaluate(() => window.__CYK_MG__.ensureTarget('welcome-start'));
  assert.ok(smallPos, '360×740 小屏上开始按钮应可滚动到并点击');
  await small.screenshot({ path: path.join(SHOTS, '24-small-360x740.png') });
  await small.close();
  const wide = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 });
  await wide.goto(base + '/?w=420&h=820', { waitUntil: 'load' });
  await wide.waitForFunction(() => window.__CYK_MG_READY__ || window.__CYK_MG_ERROR__, null, { timeout: 6000 });
  const wideErr = await wide.evaluate(() => window.__CYK_MG_ERROR__ || window.__CYK_MG__.getDebug().lastError);
  assert.equal(wideErr, null, '宽屏容器冒烟失败：' + wideErr);
  await wide.screenshot({ path: path.join(SHOTS, '25-desktop-container.png') });
  await wide.close();
  passed('09 小屏 360×740 可滚动到主按钮；宽容器内 420×820 画布居中正常');

  assert.deepEqual(pageErrors, [], '原生兼容层运行全程不应出现页面脚本错误：' + JSON.stringify(pageErrors));
  await browser.close();
  server.close();
  console.log('\n原生小游戏端到端验收通过：' + result.length + ' 组；原生截图目录：' + SHOTS);
})().catch((err) => { console.error('\n原生小游戏验收失败：\n' + (err && err.stack ? err.stack : err)); process.exit(1); });
