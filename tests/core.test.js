'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Content = require('../js/content.js');
const Core = require('../js/core.js');

const DAY0 = '2026-12-23';
const DAY1 = '2026-12-24';
const DAY2 = '2026-12-25';
const DAY3 = '2026-12-26';

function fresh() {
  return Core.createInitialState();
}

test('内容结构完整：3 幕、9 个成语、27 个不重复的插画键', () => {
  assert.equal(Content.ACTS.length, 3);
  assert.equal(Content.IDIOMS.length, 9);
  assert.deepEqual(Core.validateContent(Content.IDIOMS, Content.ACTS), []);
  const keys = [];
  Content.IDIOMS.forEach((idiom) => {
    assert.equal(idiom.word.length, 4);
    ['teach', 'quiz', 'review'].forEach((round) => {
      assert.ok(idiom[round].narration.includes(idiom.word), `${idiom.id}.${round} 应包含目标成语`);
      keys.push(idiom[round].illustration);
    });
    ['quiz', 'review'].forEach((round) => {
      const opts = idiom[round].options;
      assert.equal(opts.length, 3);
      assert.equal(new Set(opts).size, 3);
      assert.equal(opts[0], idiom.id);
      opts.forEach((optionId) => {
        const fb = idiom[round].feedback[optionId];
        assert.ok(fb.title && fb.body);
        if (optionId === idiom.id) {
          assert.match(fb.title, /选对/);
        } else {
          assert.match(fb.title, /再想一想/);
          assert.ok(Core.getIdiom(optionId), `误项 ${optionId} 必须是本单元成语`);
        }
      });
    });
  });
  assert.equal(keys.length, 27);
  assert.equal(new Set(keys).size, 27);
  assert.deepEqual(
    Content.IDIOMS.map((x) => x.id),
    ['xing', 'qi', 'chui', 'yi', 'san', 'jin', 'po', 'shou', 'xiong']
  );
});

test('本地日期键：跨月、跨年、闰年都按日历日加减', () => {
  assert.equal(Core.addDaysKey('2026-12-31', 1), '2027-01-01');
  assert.equal(Core.addDaysKey('2028-02-28', 1), '2028-02-29');
  assert.equal(Core.addDaysKey('2026-03-01', -1), '2026-02-28');
  assert.equal(Core.diffDays('2026-12-23', '2027-01-02'), 10);
  assert.equal(Core.addDaysKey('2026-12-23', 30), '2027-01-22');
  assert.throws(() => Core.parseDateKey('2026/12/23'), /Invalid date key/);
});

test('初始状态和首页：先新学，每天默认 2 场', () => {
  const s = fresh();
  const info = Core.getHomeInfo(s, DAY0);
  assert.equal(info.recommendation.idiomId, 'xing');
  assert.equal(info.recommendation.type, 'new');
  assert.deepEqual(info.plan.map((p) => [p.type, p.idiomId]), [['new', 'xing'], ['new', 'qi']]);
  assert.equal(info.dailyUsed, 0);
  assert.equal(info.dailyLimit, 2);
  assert.equal(info.remainingSlots, 2);
  assert.equal(info.dailyComplete, false);
  assert.equal(info.learnedCount, 0);
  assert.equal(info.totalCount, 9);
  assert.equal(info.canExtra, true);

  const s1 = Core.learnIdiom(s, 'xing', DAY0, { firstTry: true, now: 100 });
  assert.equal(s.progress.xing, undefined, 'learnIdiom 不应修改传入状态');
  assert.equal(s1.progress.xing.level, 1);
  assert.equal(s1.progress.xing.nextDue, DAY1);
  assert.equal(s1.progress.xing.learnFirstTry, true);
  assert.deepEqual(Core.getHomeInfo(s1, DAY0).plan.map((p) => [p.type, p.idiomId]), [['new', 'qi']]);

  const s2 = Core.learnIdiom(s1, 'qi', DAY0, { firstTry: false });
  assert.equal(s2.progress.qi.nextDue, DAY1);
  assert.equal(s2.progress.qi.learnFirstTry, false);
  const info2 = Core.getHomeInfo(s2, DAY0);
  assert.equal(info2.dailyUsed, 2);
  assert.equal(info2.remainingSlots, 0);
  assert.equal(info2.plan.length, 0);
  assert.equal(info2.dailyComplete, true);
  assert.equal(info2.canExtra, true, '还有新成语可学，家长可以加演');
  assert.equal(Core.getPlays(s2, DAY0).length, 2);
  assert.equal(Core.getPlays(s2, DAY0)[0].ts, 100);
  assert.throws(() => Core.learnIdiom(s2, 'xing', DAY0), /already learned/);
});

test('次日到期复习优先，再排新成语', () => {
  let s = fresh();
  s = Core.learnIdiom(s, 'xing', DAY0);
  s = Core.learnIdiom(s, 'qi', DAY0);
  assert.deepEqual(Core.getDueReviews(s, DAY0), []);
  assert.deepEqual(Core.getDueReviews(s, DAY1).map((x) => x.idiomId), ['xing', 'qi']);

  const info = Core.getHomeInfo(s, DAY1);
  assert.deepEqual(info.plan.map((p) => [p.type, p.idiomId]), [['review', 'xing'], ['review', 'qi']]);
  assert.equal(info.recommendation.type, 'review');
  assert.equal(info.dueCount, 2);

  const res = Core.reviewIdiom(s, 'xing', DAY1, { firstTry: true, now: 200 });
  assert.equal(s.progress.xing.nextDue, DAY1, 'reviewIdiom 不应修改传入状态');
  assert.equal(res.advanced, true);
  assert.equal(res.starEarned, true);
  assert.equal(res.level, 2);
  assert.equal(res.nextDue, Core.addDaysKey(DAY1, 3));
  assert.equal(res.nextInDays, 3);
  assert.equal(res.state.progress.xing.reviewCount, 1);
  assert.equal(res.state.progress.xing.firstTryCount, 1);
  assert.deepEqual(Core.getDueReviews(res.state, DAY1).map((x) => x.idiomId), ['qi']);
  assert.deepEqual(Core.getSessionPlan(res.state, DAY1).map((p) => [p.type, p.idiomId]), [['review', 'qi']]);
});

test('首次答错：仍完成当天场次，但不升星，次日再巩固', () => {
  let s = Core.learnIdiom(fresh(), 'xing', DAY0);
  const res = Core.reviewIdiom(s, 'xing', DAY1, { firstTry: false });
  assert.equal(res.advanced, false);
  assert.equal(res.starEarned, false);
  assert.equal(res.level, 1);
  assert.equal(res.nextInDays, 1);
  assert.equal(res.nextDue, DAY2);
  assert.equal(res.state.progress.xing.reviewCount, 1);
  assert.equal(res.state.progress.xing.firstTryCount, 0);
  assert.equal(Core.getPlays(res.state, DAY1).length, 1);
  assert.equal(Core.getPlays(res.state, DAY1)[0].firstTry, false);
  assert.equal(Core.getDueReviews(res.state, DAY2).length, 1);

  const retry = Core.reviewIdiom(res.state, 'xing', DAY2, { firstTry: true });
  assert.equal(retry.level, 2);
  assert.equal(retry.nextDue, Core.addDaysKey(DAY2, 3));

  const again = Core.reviewIdiom(res.state, 'xing', DAY2, { firstTry: false });
  // 同一天再次复习（直接调用纯逻辑）仍不升星、次日再巩固。
  assert.equal(again.level, 1);
  assert.equal(again.nextDue, Core.addDaysKey(DAY2, 1));
  assert.equal(again.state.progress.xing.reviewCount, 2);
});

test('完整升级路径：1 → 2 → 3 → 4 → 5，间隔 1/3/7/14/30 天，满星保持', () => {
  let s = Core.learnIdiom(fresh(), 'xing', DAY0);
  assert.equal(s.progress.xing.nextDue, Core.addDaysKey(DAY0, 1));
  const expectedAfter = [
    { level: 2, interval: 3 },
    { level: 3, interval: 7 },
    { level: 4, interval: 14 },
    { level: 5, interval: 30 }
  ];
  for (const step of expectedAfter) {
    const dueDay = s.progress.xing.nextDue;
    const res = Core.reviewIdiom(s, 'xing', dueDay, { firstTry: true });
    assert.equal(res.level, step.level);
    assert.equal(res.advanced, true);
    assert.equal(res.starEarned, true);
    assert.equal(res.nextInDays, step.interval);
    assert.equal(res.nextDue, Core.addDaysKey(dueDay, step.interval));
    s = res.state;
  }
  assert.equal(s.progress.xing.level, 5);
  const lastDue = s.progress.xing.nextDue;
  const capped = Core.reviewIdiom(s, 'xing', lastDue, { firstTry: true });
  assert.equal(capped.level, 5);
  assert.equal(capped.advanced, false, '满星后不再升星');
  assert.equal(capped.starEarned, false);
  assert.equal(capped.nextInDays, 30);
  assert.equal(capped.nextDue, Core.addDaysKey(lastDue, 30));
  assert.equal(capped.state.progress.xing.reviewCount, 5);
  assert.equal(capped.state.progress.xing.firstTryCount, 5);
});

test('满星后答错也回落到 1 天后巩固，等级不降', () => {
  let s = fresh();
  s.progress.xing = {
    level: 5,
    nextDue: DAY1,
    learnedOn: DAY0,
    lastPlayed: DAY0,
    reviewCount: 5,
    firstTryCount: 5,
    learnFirstTry: true
  };
  const res = Core.reviewIdiom(s, 'xing', DAY1, { firstTry: false });
  assert.equal(res.level, 5);
  assert.equal(res.advanced, false);
  assert.equal(res.nextDue, DAY2);
  assert.equal(res.nextInDays, 1);
});

test('积压复习很多时，只复习不教新成语；复习完成后有空位再排新成语', () => {
  let s = fresh();
  s = Core.learnIdiom(s, 'xing', DAY0);
  s = Core.learnIdiom(s, 'qi', DAY0);
  const due = '2027-01-02'; // 积压 10 天
  const info = Core.getHomeInfo(s, due);
  assert.deepEqual(info.plan.map((p) => [p.type, p.idiomId]), [['review', 'xing'], ['review', 'qi']]);
  assert.equal(info.recommendation.due, DAY1);
  s = Core.reviewIdiom(s, 'xing', due, { firstTry: false }).state;
  assert.deepEqual(Core.getSessionPlan(s, due).map((p) => [p.type, p.idiomId]), [['review', 'qi']]);
  s = Core.reviewIdiom(s, 'qi', due, { firstTry: true }).state;
  assert.deepEqual(Core.getDueReviews(s, due), []);
  assert.equal(Core.getSessionPlan(s, due).length, 0, '当天两个名额已用完');
  assert.deepEqual(Core.getPlanIfExtra(s, due).map((p) => [p.type, p.idiomId]), [['new', 'chui']]);
});

test('复习到期早的排在前面，到期相同按课程顺序', () => {
  let s = fresh();
  s.progress = {
    chui: { level: 1, nextDue: DAY1, learnedOn: DAY0, lastPlayed: DAY0, reviewCount: 0, firstTryCount: 0, learnFirstTry: false },
    xing: { level: 2, nextDue: DAY2, learnedOn: DAY0, lastPlayed: DAY0, reviewCount: 1, firstTryCount: 1, learnFirstTry: false },
    qi: { level: 1, nextDue: DAY1, learnedOn: DAY0, lastPlayed: DAY0, reviewCount: 0, firstTryCount: 0, learnFirstTry: false }
  };
  // 到期日相同按课程顺序：qi 在 chui 之前；xing 到期更晚。
  assert.deepEqual(Core.getDueReviews(s, DAY2).map((p) => [p.idiomId, p.due]), [['qi', DAY1], ['chui', DAY1], ['xing', DAY2]]);
  assert.deepEqual(Core.getSessionPlan(s, DAY2).map((p) => p.idiomId), ['qi', 'chui']);
});

test('家长加演：受剩余内容限制、有上限、仍先排到期复习', () => {
  let s = fresh();
  s = Core.learnIdiom(s, 'xing', DAY0);
  s = Core.learnIdiom(s, 'qi', DAY0);
  assert.equal(Core.getExtraSlots(s, DAY0), 0);
  const add = Core.addExtraSlot(s, DAY0);
  assert.equal(add.added, true);
  assert.equal(s.extras[DAY0], undefined, 'addExtraSlot 不修改原状态');
  s = add.state;
  assert.equal(Core.getDailyLimit(s, DAY0), 3);
  assert.equal(Core.getHomeInfo(s, DAY0).remainingSlots, 1);
  assert.deepEqual(Core.getSessionPlan(s, DAY0).map((p) => [p.type, p.idiomId]), [['new', 'chui']]);
  s = Core.learnIdiom(s, 'chui', DAY0);
  assert.equal(Core.getHomeInfo(s, DAY0).dailyComplete, true);
  assert.equal(Core.addExtraSlot(s, DAY0).added, true);
  s = Core.learnIdiom(s, 'yi', DAY0);
  assert.equal(Core.getPlays(s, DAY0).length, 4);
  // 把 9 个都学完：今天没有到期内容也没有新内容，不能再加演。
  for (const id of Content.IDIOMS.slice(4).map((x) => x.id)) {
    s.progress[id] = { level: 1, nextDue: DAY1, learnedOn: DAY0, lastPlayed: DAY0, reviewCount: 0, firstTryCount: 0, learnFirstTry: false };
  }
  const noMore = Core.addExtraSlot(s, DAY0);
  assert.equal(noMore.added, false);
  assert.equal(noMore.state, s);
  assert.equal(Core.getHomeInfo(s, DAY0).canExtra, false);
  assert.equal(Core.getHomeInfo(s, DAY0).allLearned, true);

  // 加演后复习积压：额外名额也优先给到期复习。
  let t = fresh();
  t = Core.learnIdiom(t, 'xing', DAY0);
  t = Core.learnIdiom(t, 'qi', DAY0);
  t.plays[DAY1] = [];
  // 清掉次日已完成的场次，再到期 3 个复习，用两个名额之外加演。
  t.progress.chui = { level: 1, nextDue: DAY1, learnedOn: DAY0, lastPlayed: DAY0, reviewCount: 0, firstTryCount: 0, learnFirstTry: false };
  t = Core.addExtraSlot(t, DAY1).state;
  assert.deepEqual(Core.getSessionPlan(t, DAY1).map((p) => [p.type, p.idiomId]), [['review', 'xing'], ['review', 'qi'], ['review', 'chui']]);
});

test('加演每日上限为 12 个额外名额', () => {
  let s = fresh();
  // 直接构造没有今日场次、且仍有 9 个新成语的状态，检查上限。
  for (let i = 0; i < Core.MAX_EXTRA_PER_DAY + 3; i++) {
    s = Core.addExtraSlot(s, DAY0).state;
  }
  assert.equal(Core.getExtraSlots(s, DAY0), Core.MAX_EXTRA_PER_DAY);
  assert.equal(Core.getDailyLimit(s, DAY0), 2 + Core.MAX_EXTRA_PER_DAY);
});

test('学完全部 9 个且没有到期内容：今日休息，不能加演', () => {
  let s = fresh();
  for (const idiom of Content.IDIOMS) {
    s.progress[idiom.id] = {
      level: 2,
      nextDue: DAY2,
      learnedOn: DAY0,
      lastPlayed: DAY1,
      reviewCount: 1,
      firstTryCount: 1,
      learnFirstTry: false
    };
  }
  const info = Core.getHomeInfo(s, DAY1);
  assert.equal(info.allLearned, true);
  assert.equal(info.learnedCount, 9);
  assert.equal(info.dueCount, 0);
  assert.equal(info.plan.length, 0);
  assert.equal(info.recommendation, null);
  assert.equal(info.canExtra, false);
  assert.equal(info.dailyComplete, false, '不是场次用完，而是今天没有到期/新内容');
  assert.equal(Core.addExtraSlot(s, DAY1).added, false);
});

test('设置、欢迎标记、重置与统计', () => {
  let s = fresh();
  assert.equal(s.settings.sound, true);
  s = Core.toggleSound(s);
  assert.equal(s.settings.sound, false);
  s = Core.markWelcomed(s);
  assert.equal(s.welcomed, true);
  assert.equal(Core.toggleSound(s).settings.sound, true);

  s = Core.learnIdiom(s, 'xing', DAY0, { firstTry: true });
  s = Core.reviewIdiom(s, 'xing', DAY1, { firstTry: true }).state;
  s = Core.reviewIdiom(s, 'xing', Core.addDaysKey(DAY1, 3), { firstTry: true }).state;
  s.progress.qi = { level: 4, nextDue: DAY2, learnedOn: DAY0, lastPlayed: DAY0, reviewCount: 3, firstTryCount: 3, learnFirstTry: false };
  s = Core.learnIdiom(s, 'chui', DAY1, { firstTry: false });
  const stats = Core.getStats(s, DAY1);
  assert.equal(stats.learned, 3);
  assert.equal(stats.total, 9);
  assert.equal(stats.mastered, 1, 'level ≥ 4 记作熟用：仅 qi 为 level 4');
  assert.equal(stats.stars, 3 + 4 + 1);
  assert.equal(stats.maxStars, 45);
  assert.equal(stats.dueCount, 0, 'DAY1 当天：xing 下次在 3 天后，qi/chui 都在 DAY2 到期');
  assert.equal(stats.totalPlays, 4, 'xing 新学 1 次 + 复习 2 次 + chui 新学 1 次；qi 的手动测试数据不计场次');

  const reset = Core.resetProgress(s);
  assert.deepEqual(reset.progress, {});
  assert.deepEqual(reset.plays, {});
  assert.deepEqual(reset.extras, {});
  assert.equal(reset.welcomed, true);
  assert.equal(reset.settings.sound, false, '重置不改变声音设置');
  assert.equal(Core.getHomeInfo(reset, DAY1).learnedCount, 0);
});

test('normalizeState：容错旧数据、无效条目、越界等级与未知字段', () => {
  assert.deepEqual(Core.normalizeState(null), fresh());
  assert.deepEqual(Core.normalizeState('oops'), fresh());
  const raw = {
    welcomed: 1,
    settings: { sound: false, unknown: true },
    progress: {
      xing: { level: 99, nextDue: DAY1, learnedOn: DAY0, lastPlayed: DAY0, reviewCount: -3, firstTryCount: '2', learnFirstTry: 1, junk: 'x' },
      qi: { level: 0, nextDue: 'bad-date' },
      nope: { level: 2, nextDue: DAY1 },
      chui: { level: -2, nextDue: DAY3 }
    },
    plays: {
      [DAY0]: [
        { idiomId: 'xing', mode: 'new', firstTry: true, ts: 5, extra: 'drop' },
        { idiomId: 'nope', mode: 'new' },
        { idiomId: 'qi', mode: 'review' },
        { idiomId: 'chui', mode: 'other' },
        null
      ],
      bad: [{ idiomId: 'xing', mode: 'new' }],
      [DAY1]: []
    },
    extras: { [DAY0]: 99, [DAY1]: -2, bad: 3 },
    junk: true
  };
  const s = Core.normalizeState(raw);
  assert.equal(s.welcomed, true);
  assert.equal(s.settings.sound, false);
  assert.equal(Object.prototype.hasOwnProperty.call(s, 'junk'), false);
  assert.deepEqual(Object.keys(s.progress).sort(), ['chui', 'xing']);
  assert.equal(s.progress.xing.level, 5);
  assert.equal(s.progress.xing.reviewCount, 0);
  assert.equal(s.progress.xing.firstTryCount, 2);
  assert.equal(s.progress.xing.learnFirstTry, true);
  assert.equal(s.progress.xing.junk, undefined);
  assert.equal(s.progress.chui.level, 1);
  assert.equal(s.progress.chui.nextDue, DAY3);
  assert.equal(s.progress.chui.learnedOn, DAY3, '缺失日期回退到 nextDue，保持状态可解析');
  assert.equal(Core.getPlays(s, DAY0).length, 2);
  assert.deepEqual(Core.getPlays(s, DAY0).map((p) => p.idiomId), ['xing', 'qi']);
  assert.equal(Core.getPlays(s, DAY0)[0].extra, undefined);
  assert.equal(s.plays.bad, undefined);
  assert.equal(s.plays[DAY1], undefined);
  assert.equal(s.extras[DAY0], Core.MAX_EXTRA_PER_DAY);
  assert.equal(s.extras[DAY1], undefined);
  assert.equal(s.extras.bad, undefined);
});

test('异常输入明确抛错，不产生半个状态', () => {
  const s = fresh();
  assert.throws(() => Core.learnIdiom(s, 'nope', DAY0), /Unknown idiom/);
  assert.throws(() => Core.reviewIdiom(s, 'nope', DAY0), /Unknown idiom/);
  assert.throws(() => Core.reviewIdiom(s, 'xing', DAY0), /has not been learned/);
  assert.deepEqual(s, fresh());
});
