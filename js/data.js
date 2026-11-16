/* 松鹤题库 · 题库索引与选取 */
(function () {
  'use strict';

  const RAW = window.BANK || { meta: {}, modules: [], questions: [], sources: [] };
  const MODULE_IDS = ['m1', 'm2', 'm3', 'm4', 'm5'];
  const DEFAULT_MODULES = [
    { id: 'm1', name: '能力骨架与职业认知', short: '能力骨架', glyph: '壹', desc: '第十五条、第十六条能力要求，职业定位与考试制度' },
    { id: 'm2', name: '政策法规体系', short: '政策法规', glyph: '贰', desc: '老年人权益保障法、养老机构管理办法等法规要点' },
    { id: 'm3', name: '评估方法与工具', short: '评估工具', glyph: '叁', desc: '国标评估规范、失能等级标准与常用量表' },
    { id: 'm4', name: '照护与护理操作规范', short: '照护操作', glyph: '肆', desc: '生活照护、基础护理与安全应急处置' },
    { id: 'm5', name: '老年生理心理与健康管理', short: '生理心理', glyph: '伍', desc: '八大系统常见疾病、心理特点与健康管理' },
  ];

  const modules = MODULE_IDS.map((id) => {
    const found = (RAW.modules || []).find((m) => m.id === id) || {};
    const base = DEFAULT_MODULES.find((m) => m.id === id);
    return { ...base, ...found, id };
  });

  const sources = (RAW.sources || []).slice();
  const sourceById = {};
  sources.forEach((s) => { sourceById[s.id] = s; });

  const questions = (RAW.questions || [])
    .filter((q) => q && q.id && q.module && Array.isArray(q.options) && Array.isArray(q.answer))
    .map((q) => ({
      ...q,
      answer: q.answer.slice().sort((a, b) => a - b),
      tags: q.tags || [],
      difficulty: q.difficulty || 1,
    }))
    .sort((a, b) => {
      const ma = MODULE_IDS.indexOf(a.module);
      const mb = MODULE_IDS.indexOf(b.module);
      if (ma !== mb) return ma - mb;
      return a.id.localeCompare(b.id);
    });

  const byId = {};
  questions.forEach((q) => { byId[q.id] = q; });

  const meta = RAW.meta || {};

  function moduleOf(id) {
    return modules.find((m) => m.id === id) || modules[0];
  }

  function sourceOf(q) {
    const s = sourceById[q.sourceRef];
    if (s) return s;
    return { title: q.sourceTitle || '官方资料', url: '', issuer: '', date: '' };
  }

  function countByModule() {
    const map = {};
    modules.forEach((m) => { map[m.id] = 0; });
    questions.forEach((q) => { map[q.module] = (map[q.module] || 0) + 1; });
    return map;
  }

  function moduleStats() {
    const out = {};
    modules.forEach((m) => {
      out[m.id] = { total: 0, seen: 0, right: 0, wrong: 0, lastOk: 0 };
    });
    questions.forEach((q) => {
      const s = out[q.module];
      if (!s) return;
      s.total++;
      const p = Store.state.progress[q.id];
      if (p && p.seen) {
        s.seen++;
        s.right += p.right || 0;
        s.wrong += p.wrong || 0;
        if (p.lastOk) s.lastOk++;
      }
    });
    modules.forEach((m) => {
      const s = out[m.id];
      const attempts = s.right + s.wrong;
      s.accuracy = attempts ? Math.round((s.right / attempts) * 100) : null;
      s.mastery = s.total ? Math.round((s.lastOk / s.total) * 100) : 0;
    });
    return out;
  }

  function overall() {
    let seen = 0, right = 0, wrong = 0, mastered = 0;
    questions.forEach((q) => {
      const p = Store.state.progress[q.id];
      if (p && p.seen) {
        seen++;
        right += p.right || 0;
        wrong += p.wrong || 0;
        if (p.lastOk) mastered++;
      }
    });
    return {
      total: questions.length,
      seen,
      mastered,
      right,
      wrong,
      accuracy: right + wrong ? Math.round((right / (right + wrong)) * 100) : null,
    };
  }

  /* 可复现随机（每日一练按日期固定） */
  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seededShuffle(arr, seedStr) {
    const rand = mulberry32(hashSeed(seedStr));
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function shuffle(arr) {
    return seededShuffle(arr, String(Date.now()) + Math.random());
  }

  function filterQuestions({ module, type, diff, status, keyword } = {}) {
    const kw = (keyword || '').trim().toLowerCase();
    return questions.filter((q) => {
      if (module && module !== 'all' && q.module !== module) return false;
      if (type && type !== 'all' && q.type !== type) return false;
      if (diff && diff !== 'all' && q.difficulty !== Number(diff)) return false;
      if (status && status !== 'all') {
        const p = Store.state.progress[q.id];
        const seen = p && p.seen;
        if (status === 'unseen' && seen) return false;
        if (status === 'wrong' && !Store.state.wrong.includes(q.id)) return false;
        if (status === 'fav' && !Store.state.fav.includes(q.id)) return false;
        if (status === 'mastered' && !(seen && p.lastOk)) return false;
        if (status === 'seen' && !seen) return false;
      }
      if (kw) {
        const hay = (q.stem + ' ' + q.options.join(' ') + ' ' + (q.tags || []).join(' ') + ' ' + (q.explain || '')).toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }

  function pick({ module = 'all', mode = 'random', count = 10 } = {}) {
    let pool = filterQuestions({ module });
    const prog = Store.state.progress;

    if (mode === 'wrong') {
      pool = Store.state.wrong.map((id) => byId[id]).filter(Boolean);
    } else if (mode === 'fav') {
      pool = Store.state.fav.map((id) => byId[id]).filter(Boolean);
    } else if (mode === 'unseen') {
      const unseen = pool.filter((q) => !(prog[q.id] && prog[q.id].seen));
      pool = unseen.length ? unseen : pool;
      pool = shuffle(pool);
    } else if (mode === 'sequence') {
      pool = pool.slice();
    } else if (mode === 'difficult-mid') {
      const hard = pool.filter((q) => q.difficulty >= 2);
      pool = hard.length >= Math.min(count, 10) ? hard : pool;
      pool = shuffle(pool);
    } else {
      pool = shuffle(pool);
    }

    if (mode !== 'sequence') {
      pool = pool.slice(0, Math.min(count, pool.length));
    } else if (count && count !== 'all') {
      pool = pool.slice(0, count);
    }
    return pool.map((q) => q.id);
  }

  function dailySet(n = 10) {
    const dateKey = Store.todayKey();
    const pool = filterQuestions({});
    const picked = seededShuffle(pool, 'daily-' + dateKey).slice(0, Math.min(n, pool.length));
    return picked.map((q) => q.id);
  }

  window.QBank = {
    meta,
    modules,
    questions,
    sources,
    byId,
    moduleOf,
    sourceOf,
    countByModule,
    moduleStats,
    overall,
    filterQuestions,
    pick,
    dailySet,
    shuffle,
    seededShuffle,
    typeLabel: (t) => ({ single: '单选题', multi: '多选题', judge: '判断题' }[t] || '选择题'),
    typeShort: (t) => ({ single: '单选', multi: '多选', judge: '判断' }[t] || '题'),
    difficultyLabel: (d) => ({ 1: '基础', 2: '进阶', 3: '提高' }[d] || '基础'),
  };
})();
