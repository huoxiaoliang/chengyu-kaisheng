/*
 * 成语开演啦 · 浏览器端到端验收（Playwright + 本机 Chrome）
 * 运行：npm run test:e2e
 * 真实浏览器的移动视口走通两天的学习闭环，截图写入 docs/screenshots/。
 */
const path = require('path');
const fs = require('fs');
const assert = require('assert/strict');
const { chromium } = require('playwright-core');
const { listen } = require('../tools/preview-server.js');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(ROOT, 'docs', 'screenshots');
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
].filter(Boolean);

function findBrowser() {
  for (const candidate of CHROME_CANDIDATES) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('未找到本机 Chrome / Edge，请通过 CHROME_PATH 指定浏览器路径。');
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const server = await listen(0, '127.0.0.1');
  const baseURL = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ executablePath: findBrowser(), headless: true });
  const errors = [];
  let context;
  let page;

  async function shot(name) {
    await page.waitForFunction(() => {
      const toast = document.getElementById('toast');
      return !toast || !toast.classList.contains('show');
    }, null, { timeout: 4000 });
    await sleep(180);
    await page.screenshot({ path: path.join(SHOTS, name), fullPage: false });
  }

  async function noHorizontalOverflow(label) {
    const dims = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth
    }));
    assert.ok(dims.scrollWidth <= dims.clientWidth + 1, label + ' 出现横向滚动：' + JSON.stringify(dims));
  }

  async function unnamedButtons(label) {
    const bad = await page.evaluate(() => Array.from(document.querySelectorAll('button')).filter((b) => {
      if (b.disabled) return false;
      const name = (b.getAttribute('aria-label') || b.innerText || '').trim();
      return !name;
    }).map((b) => b.outerHTML.slice(0, 120)));
    assert.deepEqual(bad, [], label + ' 有缺少可访问名称的按钮');
  }

  async function checkScreen(label) {
    await noHorizontalOverflow(label);
    await unnamedButtons(label);
  }

  async function openParentGate() {
    await page.locator('[data-action="nav-parent"]').first().click();
    await page.locator('.gate-question').waitFor({ state: 'visible' });
    const q = await page.locator('.gate-question').innerText();
    const m = q.match(/(\d+)\s*×\s*(\d+)/);
    assert.ok(m, '家长小题应包含乘法：' + q);
    return { a: Number(m[1]), b: Number(m[2]), answer: Number(m[1]) * Number(m[2]) };
  }

  async function answerGateAndEnter() {
    const gate = await openParentGate();
    await page.locator('#gateInput').fill(String(gate.answer));
    await page.locator('#gateForm button[type="submit"]').click();
    await page.locator('#parentTitle').waitFor({ state: 'visible' });
  }

  async function learnNew(word, id, optionId) {
    await page.locator('[data-action="start-play"]').click();
    await page.locator('.word-hero .idiom-title').waitFor({ state: 'visible' });
    assert.equal((await page.locator('.word-hero .idiom-title').innerText()).trim(), word);
    await page.locator('[data-action="teach-next"]').click();
    await page.locator('.option-list').waitFor({ state: 'visible' });
    await page.locator('[data-action="choose-option"][data-id="' + optionId + '"]').click();
    await page.locator('[data-action="feedback-next"]').click();
    await page.locator('[data-action="commit-closure"]').waitFor({ state: 'visible' });
    await page.locator('[data-action="commit-closure"]').click();
    await page.locator('.hero-card').waitFor({ state: 'visible' });
  }

  async function reviewOne(id, wrongId) {
    await page.locator('[data-action="start-play"]').click();
    await page.locator('.option-list').waitFor({ state: 'visible' });
    if (wrongId) {
      await page.locator('[data-action="choose-option"][data-id="' + wrongId + '"]').click();
      await page.locator('.feedback-sheet.fb-wrong').waitFor({ state: 'visible' });
    }
    await page.locator('[data-action="choose-option"][data-id="' + id + '"]').click();
    await page.locator('.feedback-sheet.fb-correct').waitFor({ state: 'visible' });
  }

  async function homeInfo() {
    return page.evaluate(() => {
      const s = CYK.App.getState();
      return CYK.Core.getHomeInfo(s, CYK.Core.todayKey());
    });
  }

  try {
    context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      locale: 'zh-CN',
      timezoneId: 'Asia/Shanghai',
      reducedMotion: 'reduce',
      colorScheme: 'light'
    });
    page = await context.newPage();
    page.on('pageerror', (err) => errors.push('pageerror: ' + err.message));
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push('console: ' + msg.text()); });
    await page.goto(baseURL, { waitUntil: 'networkidle' });

    // ── 0. 首屏与资源 ─────────────────────────────
    assert.equal(await page.title(), '成语开演啦 · 5–8 岁成语情境小游戏');
    assert.equal(await page.locator('.welcome-title').count(), 1);
    assert.equal(await page.locator('canvas.art').first().evaluate((c) => c.width > 200 && c.height > 100), true, '插画 canvas 应已绘制');
    await checkScreen('欢迎页');
    await shot('01-welcome.png');
    console.log('PASS 01 欢迎页渲染、插画挂载、无横向溢出');

    // ── 1. 欢迎 → 选搭档 → 首页 ──────────────────
    await page.locator('[data-action="welcome-start"]').click();
    await page.locator('#guideTitle').waitFor({ state: 'visible' });
    assert.equal(await page.locator('.guide-card').count(), 2);
    const guideFoot = await page.locator('.guide-foot').boundingBox();
    assert.ok(guideFoot && guideFoot.y + guideFoot.height <= 844, '搭档选择页底部说明应完整出现在首屏');
    await checkScreen('搭档页');
    await shot('02-guide.png');
    await page.locator('.guide-card.xiaoman').click();
    await page.locator('.hero-card').waitFor({ state: 'visible' });
    assert.equal((await page.locator('.hero-title-row .idiom-title').innerText()).trim(), '兴高采烈');
    assert.match(await page.locator('.hello').innerText(), /你好，小满/);
    await checkScreen('首页');
    await shot('03-home.png');
    console.log('PASS 02 欢迎→搭档→首页，新手第一场推荐“兴高采烈”');

    // ── 2. 第一场：初遇 → 选择 → 正确反馈 → 收印章 ──
    await page.locator('[data-action="start-play"]').click();
    await page.locator('.word-hero .idiom-title').waitFor({ state: 'visible' });
    assert.equal((await page.locator('.word-hero .idiom-title').innerText()).trim(), '兴高采烈');
    await checkScreen('初遇学页');
    await shot('04-learn.png');
    await page.locator('[data-action="teach-next"]').click();
    await page.locator('.option-list').waitFor({ state: 'visible' });
    assert.equal(await page.locator('.option-btn').count(), 3);
    assert.ok(!(await page.locator('.narration-text').innerText()).includes('兴高采烈'), '题干不得直接泄露答案');
    assert.equal(await page.locator('.narration-card .blank').count(), 1, '题干应留出待选填空');
    assert.equal(await page.locator('.narration-card .blank i').count(), 4, '填空应画成四个待填小格');
    await checkScreen('选择题页');
    await shot('05-quiz.png');
    await page.locator('[data-action="choose-option"][data-id="xing"]').click();
    await page.locator('.feedback-sheet.fb-correct').waitFor({ state: 'visible' });
    assert.match(await page.locator('.feedback-body').innerText(), /兴高采烈/);
    await checkScreen('答对反馈弹层');
    await shot('06-feedback-correct.png');
    await page.locator('[data-action="feedback-next"]').click();
    await page.locator('[data-action="commit-closure"]').waitFor({ state: 'visible' });
    assert.match(await page.locator('.closure-title').innerText(), /新锦囊收下啦/);
    assert.match(await page.locator('.result-chip').innerText(), /印章 1 颗星/);
    const closureCta = await page.locator('[data-action="commit-closure"]').boundingBox();
    assert.ok(closureCta && closureCta.y + closureCta.height <= 844, '“收下印章”按钮应在首屏完整可见：' + JSON.stringify(closureCta));
    await noHorizontalOverflow('新学闭环页');
    await shot('07-celebrate.png');
    // 20 秒“说一说”倒计时：启动、读数递减、可手动结束
    await page.locator('[data-action="say-start"]').click();
    await page.locator('#sayCount').waitFor({ state: 'visible' });
    const firstCount = Number(await page.locator('#sayCount').innerText());
    await sleep(1300);
    const secondCount = Number(await page.locator('#sayCount').innerText());
    assert.ok(secondCount < firstCount, '说一说计时器应递减：' + firstCount + ' → ' + secondCount);
    await page.locator('[data-action="say-stop"]').click();
    assert.match(await page.locator('.say-tip').innerText(), /说出口的成语/);
    await page.locator('[data-action="commit-closure"]').click();
    await page.locator('.hero-card').waitFor({ state: 'visible' });
    let st = await page.evaluate(() => CYK.App.getState());
    assert.equal(st.progress.xing.level, 1);
    assert.equal(st.progress.xing.nextDue, await page.evaluate(() => CYK.Core.addDaysKey(CYK.Core.todayKey(), 1)));
    assert.equal((await homeInfo()).dailyUsed, 1);
    assert.equal((await page.locator('.hero-title-row .idiom-title').innerText()).trim(), '七上八下');
    assert.ok((await page.locator('#toast').innerText()).includes('印章已收进锦囊册'), '应出现收下印章的提示');
    console.log('PASS 03 初遇→判断→正确反馈→20秒口述→收下印章，状态落盘且进度推进');

    // ── 3. 第二场完成后自动收工 ───────────────────
    await learnNew('七上八下', 'qi', 'qi');
    let homeText = await page.locator('#app').innerText();
    assert.match(homeText, /今天的戏演完啦/);
    assert.equal(await page.locator('[data-action="start-play"]').count(), 0);
    st = await page.evaluate(() => CYK.App.getState());
    assert.equal((await homeInfo()).dailyUsed, 2);
    assert.equal(st.progress.qi.level, 1);
    await checkScreen('每日收工首页');
    await shot('08-daily-done.png');
    console.log('PASS 04 每日 2 场结束自动收工，不出现继续刷的入口');

    // ── 4. 家长门 → 陪演小结 → 加演 ───────────────
    const gate = await openParentGate();
    await page.locator('#gateInput').fill('0');
    await page.locator('#gateForm button[type="submit"]').click();
    assert.match(await page.locator('#gateError').innerText(), /还差一点点/);
    await page.locator('#gateInput').fill(String(gate.answer));
    await page.locator('#gateForm button[type="submit"]').click();
    await page.locator('#parentTitle').waitFor({ state: 'visible' });
    assert.match(await page.locator('.parent-status').innerText(), /2 \/ 2 场/);
    await checkScreen('家长小站');
    await shot('09-parent-center.png');
    await page.locator('[data-action="parent-extra"]').click();
    await page.locator('.parent-status').filter({ hasText: '2 / 3 场' }).waitFor({ state: 'visible' });
    await page.locator('[data-action="close-modal"]').first().click();
    await page.locator('.hero-title-row .idiom-title').waitFor({ state: 'visible' });
    assert.equal((await page.locator('.hero-title-row .idiom-title').innerText()).trim(), '垂头丧气');
    st = await page.evaluate(() => CYK.App.getState());
    assert.equal((await homeInfo()).dailyLimit, 3);
    await noHorizontalOverflow('加演后的首页');
    await shot('10-home-extra.png');
    console.log('PASS 05 家长门拦截错误答案，正确进入；加演一场后新增初遇内容');

    // ── 5. 中途退出：取消不丢进度，确认不写记录 ───
    await page.locator('[data-action="start-play"]').click();
    await page.locator('[data-action="teach-next"]').waitFor({ state: 'visible' });
    await page.locator('[data-action="exit-play"]').click();
    await page.locator('[data-action="exit-cancel"]').waitFor({ state: 'visible' });
    await shot('11-exit-dialog.png');
    await page.locator('[data-action="exit-cancel"]').click();
    await page.locator('[data-action="teach-next"]').waitFor({ state: 'visible' });
    await page.locator('[data-action="exit-play"]').click();
    await page.locator('[data-action="exit-confirm"]').click();
    await page.locator('.hero-card').waitFor({ state: 'visible' });
    st = await page.evaluate(() => CYK.App.getState());
    assert.equal(st.progress.san, undefined, '中途退出不应写入未完成的学习记录');
    assert.equal(st.progress.xing.level, 1);
    console.log('PASS 06 中途退出有二次确认；取消可继续，确认不写入半截记录');

    // ── 6. 锦囊册与详情 ──────────────────────────
    await page.locator('[data-action="nav-collection"]').first().click();
    await page.locator('.col-title').waitFor({ state: 'visible' });
    assert.equal(await page.locator('.idiom-card').count(), 9);
    assert.equal(await page.locator('.idiom-card.locked').count(), 7);
    const colText = await page.locator('.collection-body').innerText();
    assert.match(colText, /2\s*\/\s*9 枚已收下/);
    await checkScreen('锦囊册');
    await shot('12-collection.png');
    await page.locator('.idiom-card[data-id="xing"]').click();
    await page.locator('#detailTitle').waitFor({ state: 'visible' });
    assert.equal((await page.locator('#detailTitle').innerText()).trim(), '兴高采烈');
    assert.match(await page.locator('.detail-state').innerText(), /印章 1 \/ 5 颗星/);
    const detailCover = await page.locator('.detail-cover').boundingBox();
    const detailChip = await page.locator('.detail-cover .scene-chip').boundingBox();
    assert.ok(detailCover && detailChip && detailChip.x >= detailCover.x && detailChip.y >= detailCover.y && detailChip.y + detailChip.height <= detailCover.y + detailCover.height, '锦囊详情场景标签应位于插画框内');
    await checkScreen('锦囊详情');
    await shot('13-detail.png');
    await page.locator('.detail-actions [data-action="close-modal"]').click();
    await page.locator('.idiom-card.locked').first().click();
    assert.match(await page.locator('#toast').innerText(), /还没登台/);
    await page.locator('[data-action="nav-home"]').first().click();
    await page.locator('.hero-card').waitFor({ state: 'visible' });
    console.log('PASS 07 锦囊册 2 枚已学 / 7 枚待学，可看详情；未学锦囊不可提前打开');

    // ── 7. 次日：到期复习优先；答错后仍可完成但降星、次日巩固 ──
    await page.addInitScript(() => {
      const RealDate = Date;
      const realNow = RealDate.now.bind(RealDate);
      const offset = 24 * 60 * 60 * 1000;
      class OffsetDate extends RealDate {
        constructor(...args) {
          if (args.length === 0) super(realNow() + offset);
          else super(...args);
        }
        static now() { return realNow() + offset; }
      }
      OffsetDate.parse = RealDate.parse;
      OffsetDate.UTC = RealDate.UTC;
      window.Date = OffsetDate;
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.hero-card').waitFor({ state: 'visible' });
    const reviewHome = await page.locator('.hero-card').innerText();
    assert.match(reviewHome, /复习 · 再认一次/);
    assert.match(reviewHome, /去复习/);
    assert.match(await page.locator('.plan-card').innerText(), /复习/);
    await checkScreen('次日复习首页');
    await shot('14-review-home.png');
    const today2 = await page.evaluate(() => CYK.Core.todayKey());
    await page.locator('[data-action="start-play"]').click();
    await page.locator('.option-list').waitFor({ state: 'visible' });
    assert.match(await page.locator('.play-title').innerText(), /复习场/);
    assert.ok(!(await page.locator('.narration-text').innerText()).includes('兴高采烈'), '复习题同样不能泄露答案');
    await checkScreen('复习选择题');
    await shot('15-review-question.png');
    // 故意选错一次，再选对
    await page.locator('[data-action="choose-option"][data-id="shou"]').click();
    await page.locator('.feedback-sheet.fb-wrong').waitFor({ state: 'visible' });
    assert.equal(await page.locator('.overlay .feedback-sheet').count(), 1, '答错后应弹出反馈弹层并盖住选项');
    await shot('16-review-feedback-wrong.png');
    await page.locator('[data-action="feedback-retry"]').click();
    assert.equal(await page.locator('[data-action="choose-option"][data-id="shou"]').isDisabled(), true, '已排除的错项应禁用');
    await page.locator('[data-action="choose-option"][data-id="xing"]').click();
    await page.locator('.feedback-sheet.fb-correct').waitFor({ state: 'visible' });
    await page.locator('[data-action="feedback-next"]').click();
    // 第二小题（同一成语、新场景）
    await page.locator('.option-list').waitFor({ state: 'visible' });
    assert.match(await page.locator('.scene-kicker').innerText(), /换个新故事/);
    await checkScreen('复习第二问');
    await shot('17-review-second-question.png');
    await page.locator('[data-action="choose-option"][data-id="xing"]').click();
    await page.locator('.feedback-sheet.fb-correct').waitFor({ state: 'visible' });
    await page.locator('[data-action="feedback-next"]').click();
    await page.locator('[data-action="commit-closure"]').waitFor({ state: 'visible' });
    const retryTitle = await page.locator('.closure-title').innerText();
    const retryChip = await page.locator('.result-chip').innerText();
    assert.match(retryTitle, /今天又认对啦/);
    assert.match(retryChip, /今天继续巩固/);
    await shot('18-review-closure-retry.png');
    await page.locator('[data-action="commit-closure"]').click();
    await page.locator('.hero-card').waitFor({ state: 'visible' });
    st = await page.evaluate(() => CYK.App.getState());
    assert.equal(st.progress.xing.level, 1, '首次答错，复习不应升星');
    assert.equal(st.progress.xing.nextDue, await page.evaluate(() => CYK.Core.addDaysKey(CYK.Core.todayKey(), 1)), '首次答错，次日继续巩固');
    assert.equal((await homeInfo()).dailyUsed, 1);
    console.log('PASS 08 次日到期复习优先；首次答错不升星，次日巩固；第二小题换新场景');

    // ── 8. 复习全对：升星、间隔拉长到 3 天 ────────
    assert.equal((await page.locator('.hero-title-row .idiom-title').innerText()).trim(), '七上八下');
    await reviewOne('qi', null);
    await page.locator('[data-action="feedback-next"]').click();
    await page.locator('.option-list').waitFor({ state: 'visible' });
    await page.locator('[data-action="choose-option"][data-id="qi"]').click();
    await page.locator('[data-action="feedback-next"]').click();
    await page.locator('[data-action="commit-closure"]').waitFor({ state: 'visible' });
    assert.match(await page.locator('.closure-title').innerText(), /印章升级啦/);
    assert.match(await page.locator('.result-chip').innerText(), /印章升级为 2 颗星 · 3 天后再认一次/);
    await shot('19-review-upgrade.png');
    await page.locator('[data-action="commit-closure"]').click();
    await page.locator('.hero-card').waitFor({ state: 'visible' });
    st = await page.evaluate(() => CYK.App.getState());
    assert.equal(st.progress.qi.level, 2);
    assert.equal(st.progress.qi.nextDue, await page.evaluate(() => CYK.Core.addDaysKey(CYK.Core.todayKey(), 3)));
    assert.equal((await homeInfo()).dailyUsed, 2);
    assert.equal(await page.locator('[data-action="start-play"]').count(), 0, '两场复习后应结束当日放映');
    console.log('PASS 09 复习两问全对升级到 2 星，下次 3 天后；当天两场结束后收工');

    // ── 9. 家长中心重置：二次确认 ─────────────────
    await answerGateAndEnter();
    assert.match(await page.locator('.parent-status').innerText(), /已学 2 \/ 9/);
    assert.match(await page.locator('.parent-status').innerText(), /到期复习 0 个/);
    await checkScreen('家长小站-重置前');
    await page.locator('[data-action="parent-reset-arm"]').click();
    await page.locator('[data-action="parent-reset-confirm"]').waitFor({ state: 'visible' });
    await page.locator('[data-action="parent-reset-confirm"]').click();
    await page.locator('.hero-card').waitFor({ state: 'visible' });
    st = await page.evaluate(() => CYK.App.getState());
    assert.deepEqual(Object.keys(st.progress), [], '重置后学习记录应清空');
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('cyk_prefs_v1')).guide), 'xiaoman', '重置学习记录不应清除搭档偏好');
    assert.equal((await page.locator('.hero-title-row .idiom-title').innerText()).trim(), '兴高采烈');
    assert.equal((await page.locator('.hello').innerText()).includes('小满'), true);
    await shot('20-after-reset.png');
    console.log('PASS 10 家长门后的二次确认重置生效，搭档偏好保留');

    // ── 10. 桌面视口：居中 460px 卡片，首页可用 ───
    const deskCtx = await browser.newContext({
      viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, locale: 'zh-CN', timezoneId: 'Asia/Shanghai', reducedMotion: 'reduce'
    });
    const desk = await deskCtx.newPage();
    desk.on('pageerror', (err) => errors.push('desktop pageerror: ' + err.message));
    await desk.goto(baseURL, { waitUntil: 'networkidle' });
    const deskBox = await desk.locator('#app').boundingBox();
    assert.ok(deskBox && deskBox.width <= 470 && deskBox.width >= 440, '桌面端应用应保持约 460px 宽：' + JSON.stringify(deskBox));
    await desk.locator('[data-action="welcome-start"]').click();
    await desk.locator('.guide-card.xiaoan').click();
    await desk.locator('.hero-card').waitFor({ state: 'visible' });
    await desk.waitForFunction(() => {
      const toast = document.getElementById('toast');
      return !toast || !toast.classList.contains('show');
    }, null, { timeout: 4000 });
    const desktopShot = await desk.screenshot({ path: path.join(SHOTS, '21-desktop.png') });
    assert.ok(desktopShot.length > 20000);
    await deskCtx.close();
    console.log('PASS 11 桌面端 460px 居中显示正常，可选小安搭档');

    assert.deepEqual(errors, [], '浏览器不应出现脚本或控制台错误：\n' + errors.join('\n'));
    console.log('\n全部浏览器端到端验收通过。截图目录：' + SHOTS);
  } catch (err) {
    console.error('\nE2E 失败：' + err.stack);
    if (page) {
      try {
        await page.screenshot({ path: path.join(SHOTS, 'debug-failure.png') });
        console.error('--- 当前页面文本（前 1600 字）---\n' + (await page.locator('body').innerText()).slice(0, 1600));
      } catch (e) { /* ignore */ }
    }
    if (errors.length) console.error('浏览器错误：\n' + errors.join('\n'));
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close().catch(() => {});
    await new Promise((resolve) => server.close(resolve));
  }
})();
