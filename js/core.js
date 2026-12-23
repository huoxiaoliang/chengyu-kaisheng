/*
 * 成语开演啦 · 纯逻辑核心
 * 不依赖 wx、DOM 或 Canvas，可在 Node 中单独测试。
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory(require('./content.js'));
  } else {
    root.CYK = root.CYK || {};
    root.CYK.Core = factory(root.CYK.Content);
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function (Content) {
  'use strict';

  var DAILY_LIMIT = 2;
  var MAX_LEVEL = 5;
  var MAX_EXTRA_PER_DAY = 12;
  var VERSION = 1;
  var STORAGE_KEY = 'cyk_state_v1';
  // 印章等级 1..5 对应的复习间隔（天）：新学后 1 天；第一次复习成功后再隔 3 天，以此类推。
  var REVIEW_INTERVALS = [1, 3, 7, 14, 30];
  var ACTS = Content.ACTS;
  var IDIOMS = Content.IDIOMS;
  var IDIOM_MAP = {};
  for (var i = 0; i < IDIOMS.length; i++) {
    IDIOM_MAP[IDIOMS[i].id] = IDIOMS[i];
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function dateKey(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function todayKey(now) {
    return dateKey(now ? new Date(now) : new Date());
  }

  function parseDateKey(key) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(key || ''))) {
      throw new Error('Invalid date key: ' + key);
    }
    var parts = key.split('-');
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0, 0);
  }

  function addDaysKey(key, days) {
    var d = parseDateKey(key);
    d.setDate(d.getDate() + days);
    return dateKey(d);
  }

  function diffDays(fromKey, toKey) {
    var a = parseDateKey(fromKey);
    var b = parseDateKey(toKey);
    var utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    var utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((utcB - utcA) / 86400000);
  }

  function createInitialState() {
    return {
      version: VERSION,
      welcomed: false,
      settings: { sound: true },
      progress: {},
      plays: {},
      extras: {}
    };
  }

  function normalizeState(raw) {
    var base = createInitialState();
    if (!raw || typeof raw !== 'object') return base;
    base.welcomed = !!raw.welcomed;
    if (raw.settings && typeof raw.settings === 'object' && raw.settings.sound === false) {
      base.settings.sound = false;
    }
    var rawProgress = raw.progress && typeof raw.progress === 'object' ? raw.progress : {};
    Object.keys(IDIOM_MAP).forEach(function (id) {
      var p = rawProgress[id];
      if (!p || typeof p !== 'object') return;
      var level = Math.max(1, Math.min(MAX_LEVEL, Math.floor(Number(p.level) || 1)));
      var nextDue = /^\d{4}-\d{2}-\d{2}$/.test(String(p.nextDue || '')) ? p.nextDue : null;
      if (!nextDue) return;
      base.progress[id] = {
        level: level,
        nextDue: nextDue,
        learnedOn: /^\d{4}-\d{2}-\d{2}$/.test(String(p.learnedOn || '')) ? p.learnedOn : nextDue,
        lastPlayed: /^\d{4}-\d{2}-\d{2}$/.test(String(p.lastPlayed || '')) ? p.lastPlayed : nextDue,
        reviewCount: Math.max(0, Math.floor(Number(p.reviewCount) || 0)),
        firstTryCount: Math.max(0, Math.floor(Number(p.firstTryCount) || 0)),
        learnFirstTry: !!p.learnFirstTry
      };
    });
    if (raw.plays && typeof raw.plays === 'object') {
      Object.keys(raw.plays).forEach(function (date) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Array.isArray(raw.plays[date])) return;
        var playList = raw.plays[date].filter(function (play) {
          return play && IDIOM_MAP[play.idiomId] && (play.mode === 'new' || play.mode === 'review');
        }).map(function (play) {
          return {
            idiomId: play.idiomId,
            mode: play.mode,
            firstTry: !!play.firstTry,
            ts: Number(play.ts) || 0
          };
        });
        if (playList.length) base.plays[date] = playList;
      });
    }
    if (raw.extras && typeof raw.extras === 'object') {
      Object.keys(raw.extras).forEach(function (date) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
        var n = Math.max(0, Math.min(MAX_EXTRA_PER_DAY, Math.floor(Number(raw.extras[date]) || 0)));
        if (n > 0) base.extras[date] = n;
      });
    }
    return base;
  }

  function getProgress(state, idiomId) {
    return state && state.progress ? state.progress[idiomId] || null : null;
  }

  function getPlays(state, today) {
    return state && state.plays && Array.isArray(state.plays[today]) ? state.plays[today] : [];
  }

  function getExtraSlots(state, today) {
    return state && state.extras ? Math.max(0, Number(state.extras[today]) || 0) : 0;
  }

  function getDailyLimit(state, today) {
    return DAILY_LIMIT + getExtraSlots(state, today);
  }

  function getRemainingSlots(state, today) {
    return Math.max(0, getDailyLimit(state, today) - getPlays(state, today).length);
  }

  function getIdiomOrder(idiomId) {
    for (var i = 0; i < IDIOMS.length; i++) {
      if (IDIOMS[i].id === idiomId) return i;
    }
    return 9999;
  }

  /**
   * 今天已到期、尚未完成的复习。按到期早晚、课程顺序排列。
   */
  function getDueReviews(state, today) {
    var due = [];
    IDIOMS.forEach(function (idiom) {
      var p = getProgress(state, idiom.id);
      if (p && p.nextDue <= today) {
        due.push({ type: 'review', idiomId: idiom.id, due: p.nextDue });
      }
    });
    due.sort(function (a, b) {
      if (a.due !== b.due) return a.due < b.due ? -1 : 1;
      return getIdiomOrder(a.idiomId) - getIdiomOrder(b.idiomId);
    });
    return due;
  }

  /**
   * 生成今天的“放映单”：每天默认 2 场；到期复习优先，剩余名额给新成语。
   * 返回 { type, idiomId, due? } 或 null。
   */
  function getSessionPlanAtLimit(state, today, limit) {
    var used = getPlays(state, today).length;
    var slots = Math.max(0, limit - used);
    var plan = [];
    if (!slots) return plan;
    var due = getDueReviews(state, today);
    for (var i = 0; i < due.length && plan.length < slots; i++) {
      plan.push(due[i]);
    }
    for (var j = 0; j < IDIOMS.length && plan.length < slots; j++) {
      var idiom = IDIOMS[j];
      if (!getProgress(state, idiom.id)) {
        plan.push({ type: 'new', idiomId: idiom.id });
      }
    }
    return plan;
  }

  function getSessionPlan(state, today) {
    return getSessionPlanAtLimit(state, today, getDailyLimit(state, today));
  }

  function getPlanIfExtra(state, today) {
    return getSessionPlanAtLimit(state, today, getDailyLimit(state, today) + 1);
  }

  function getHomeInfo(state, today) {
    var plan = getSessionPlan(state, today);
    var due = getDueReviews(state, today);
    var learnedCount = Object.keys(state.progress || {}).length;
    var dailyUsed = getPlays(state, today).length;
    var dailyLimit = getDailyLimit(state, today);
    var allLearned = learnedCount >= IDIOMS.length;
    var remainingSlots = getRemainingSlots(state, today);
    return {
      plan: plan,
      recommendation: plan.length ? plan[0] : null,
      dueCount: due.length,
      learnedCount: learnedCount,
      totalCount: IDIOMS.length,
      dailyUsed: dailyUsed,
      dailyLimit: dailyLimit,
      remainingSlots: remainingSlots,
      allLearned: allLearned,
      dailyComplete: remainingSlots === 0,
      canExtra: getPlanIfExtra(state, today).length > 0
    };
  }

  function appendPlay(state, today, idiomId, mode, firstTry, now) {
    if (!Array.isArray(state.plays[today])) state.plays[today] = [];
    state.plays[today].push({
      idiomId: idiomId,
      mode: mode,
      firstTry: !!firstTry,
      ts: Number(now) || 0
    });
  }

  /**
   * 完成一个新成语：理解故事 → 新情境选择 → 离屏表达。
   * 返回新状态；不修改传入对象。每天场次上限由界面入口控制。
   */
  function learnIdiom(state, idiomId, today, options) {
    if (!IDIOM_MAP[idiomId]) throw new Error('Unknown idiom: ' + idiomId);
    options = options || {};
    var next = clone(state);
    if (next.progress[idiomId]) throw new Error('Idiom already learned: ' + idiomId);
    var nextDue = addDaysKey(today, REVIEW_INTERVALS[0]);
    next.progress[idiomId] = {
      level: 1,
      nextDue: nextDue,
      learnedOn: today,
      lastPlayed: today,
      reviewCount: 0,
      firstTryCount: 0,
      learnFirstTry: !!options.firstTry
    };
    appendPlay(next, today, idiomId, 'new', !!options.firstTry, options.now);
    return next;
  }

  /**
   * 完成一次复习。第一次就选对才升级并延长间隔；有误也完成，当天记 1 天后再巩固。
   * 返回 { state, advanced, starEarned, level, nextDue, nextInDays }。
   */
  function reviewIdiom(state, idiomId, today, options) {
    if (!IDIOM_MAP[idiomId]) throw new Error('Unknown idiom: ' + idiomId);
    options = options || {};
    var firstTry = options.firstTry !== false;
    var next = clone(state);
    var p = next.progress[idiomId];
    if (!p) throw new Error('Idiom has not been learned: ' + idiomId);
    var oldLevel = p.level;
    var newLevel = oldLevel;
    var advanced = false;
    if (firstTry && oldLevel < MAX_LEVEL) {
      newLevel = oldLevel + 1;
      advanced = true;
    }
    var interval = firstTry ? REVIEW_INTERVALS[newLevel - 1] : 1;
    var nextDue = addDaysKey(today, interval);
    p.level = newLevel;
    p.nextDue = nextDue;
    p.lastPlayed = today;
    p.reviewCount = (p.reviewCount || 0) + 1;
    if (firstTry) p.firstTryCount = (p.firstTryCount || 0) + 1;
    appendPlay(next, today, idiomId, 'review', firstTry, options.now);
    return {
      state: next,
      advanced: advanced,
      starEarned: advanced,
      level: newLevel,
      nextDue: nextDue,
      nextInDays: interval
    };
  }

  /**
   * 家长确认加演一场。若即使有额外名额也没有可演内容，则不增加。
   * 返回 { state, added }.
   */
  function addExtraSlot(state, today) {
    if (!getPlanIfExtra(state, today).length) {
      return { state: state, added: false };
    }
    var next = clone(state);
    next.extras[today] = Math.min(MAX_EXTRA_PER_DAY, getExtraSlots(next, today) + 1);
    return { state: next, added: true };
  }

  function toggleSound(state) {
    var next = clone(state);
    next.settings.sound = !next.settings.sound;
    return next;
  }

  function markWelcomed(state) {
    var next = clone(state);
    next.welcomed = true;
    return next;
  }

  function resetProgress(state) {
    var keepSound = !(state && state.settings && state.settings.sound === false);
    return {
      version: VERSION,
      welcomed: true,
      settings: { sound: keepSound },
      progress: {},
      plays: {},
      extras: {}
    };
  }

  function getStats(state, today) {
    var learned = 0;
    var mastered = 0;
    var stars = 0;
    IDIOMS.forEach(function (idiom) {
      var p = getProgress(state, idiom.id);
      if (!p) return;
      learned++;
      stars += p.level;
      if (p.level >= 4) mastered++;
    });
    return {
      learned: learned,
      total: IDIOMS.length,
      mastered: mastered,
      stars: stars,
      maxStars: IDIOMS.length * MAX_LEVEL,
      dueCount: getDueReviews(state, today).length,
      totalPlays: Object.keys(state.plays || {}).reduce(function (sum, date) {
        return sum + (Array.isArray(state.plays[date]) ? state.plays[date].length : 0);
      }, 0)
    };
  }

  function validateContent(idioms, acts) {
    idioms = idioms || IDIOMS;
    acts = acts || ACTS;
    var errors = [];
    var seen = {};
    function add(message) { errors.push(message); }
    if (!Array.isArray(idioms) || !idioms.length) add('IDIOMS must be a non-empty array');
    if (!Array.isArray(acts) || !acts.length) add('ACTS must be a non-empty array');
    if (!Array.isArray(idioms)) return errors;
    idioms.forEach(function (idiom, idx) {
      var tag = idiom && idiom.id ? idiom.id : '#' + idx;
      if (!idiom || typeof idiom !== 'object') { add(tag + ': not an object'); return; }
      if (!idiom.id) add(tag + ': missing id');
      if (seen[idiom.id]) add(tag + ': duplicate id');
      seen[idiom.id] = true;
      ['word', 'pinyin', 'meaning', 'cue', 'prompt'].forEach(function (key) {
        if (typeof idiom[key] !== 'string' || !idiom[key].trim()) add(tag + ': missing ' + key);
      });
      if (idiom.word && idiom.word.length !== 4) add(tag + ': word should have four characters');
      if (!(idiom.act >= 0 && idiom.act < acts.length)) add(tag + ': invalid act index');
      if (idiom.prompt && idiom.prompt.length > 44) add(tag + ': prompt too long for layout (' + idiom.prompt.length + ')');
      if (!idiom.teach || !idiom.quiz || !idiom.review) { add(tag + ': missing teach/quiz/review'); return; }
      ['teach', 'quiz', 'review'].forEach(function (roundName) {
        var round = idiom[roundName];
        ['illustration', 'chip', 'sceneTitle', 'narration'].forEach(function (key) {
          if (typeof round[key] !== 'string' || !round[key].trim()) add(tag + '.' + roundName + ': missing ' + key);
        });
        if (round.narration && round.narration.indexOf(idiom.word) === -1) {
          add(tag + '.' + roundName + ': narration must contain the target idiom');
        }
        if (round.narration && round.narration.length > 46) {
          add(tag + '.' + roundName + ': narration too long for layout (' + round.narration.length + ')');
        }
        if (roundName !== 'teach') {
          if (!Array.isArray(round.options) || round.options.length !== 3) {
            add(tag + '.' + roundName + ': needs exactly three options');
          } else {
            var optionSet = {};
            round.options.forEach(function (optionId, n) {
              if (optionSet[optionId]) add(tag + '.' + roundName + ': duplicate option ' + optionId);
              optionSet[optionId] = true;
              if (!IDIOM_MAP[optionId] && !idioms.some(function (x) { return x.id === optionId; })) {
                add(tag + '.' + roundName + ': unknown option ' + optionId);
              }
              if (optionId === idiom.id && n !== 0) add(tag + '.' + roundName + ': target should be first internally');
            });
            if (!optionSet[idiom.id]) add(tag + '.' + roundName + ': target missing from options');
          }
          if (!round.feedback || typeof round.feedback !== 'object') {
            add(tag + '.' + roundName + ': missing feedback');
          } else if (Array.isArray(round.options)) {
            round.options.forEach(function (optionId) {
              var fb = round.feedback[optionId];
              if (!fb || !fb.title || !fb.body) add(tag + '.' + roundName + ': missing feedback for ' + optionId);
              if (fb && optionId === idiom.id && fb.title.indexOf('选对') === -1) {
                add(tag + '.' + roundName + ': correct feedback title should affirm the child');
              }
              if (fb && optionId !== idiom.id && fb.title.indexOf('再想一想') === -1) {
                add(tag + '.' + roundName + ': wrong feedback should invite another try');
              }
              if (fb && optionId !== idiom.id && fb.body.length > 86) {
                add(tag + '.' + roundName + ': wrong feedback too long (' + fb.body.length + ')');
              }
            });
          }
        }
      });
    });
    return errors;
  }

  return {
    VERSION: VERSION,
    STORAGE_KEY: STORAGE_KEY,
    DAILY_LIMIT: DAILY_LIMIT,
    MAX_LEVEL: MAX_LEVEL,
    MAX_EXTRA_PER_DAY: MAX_EXTRA_PER_DAY,
    REVIEW_INTERVALS: REVIEW_INTERVALS,
    createInitialState: createInitialState,
    normalizeState: normalizeState,
    todayKey: todayKey,
    dateKey: dateKey,
    parseDateKey: parseDateKey,
    addDaysKey: addDaysKey,
    diffDays: diffDays,
    getIdiom: function (id) { return IDIOM_MAP[id] || null; },
    getProgress: getProgress,
    getPlays: getPlays,
    getExtraSlots: getExtraSlots,
    getDueReviews: getDueReviews,
    getSessionPlan: getSessionPlan,
    getPlanIfExtra: getPlanIfExtra,
    getHomeInfo: getHomeInfo,
    getRemainingSlots: getRemainingSlots,
    getDailyLimit: getDailyLimit,
    learnIdiom: learnIdiom,
    reviewIdiom: reviewIdiom,
    addExtraSlot: addExtraSlot,
    toggleSound: toggleSound,
    markWelcomed: markWelcomed,
    resetProgress: resetProgress,
    getStats: getStats,
    validateContent: validateContent
  };
}));
