/* 松鹤题库 · 本地存储层 */
(function () {
  'use strict';

  const KEY = 'songhe_bank_v1';
  const DAY = 86400000;

  const defaults = () => ({
    version: 1,
    progress: {},
    wrong: [],
    fav: [],
    basket: [],
    views: [],
    exams: [],
    activity: {},
    settings: { font: 'md', motion: true, autoNext: false },
    lastPractice: null,
  });

  function todayKey(d) {
    const t = d || new Date();
    const m = String(t.getMonth() + 1).padStart(2, '0');
    const day = String(t.getDate()).padStart(2, '0');
    return t.getFullYear() + '-' + m + '-' + day;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const parsed = JSON.parse(raw);
      const base = defaults();
      return {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        progress: parsed.progress || {},
        activity: parsed.activity || {},
      };
    } catch (e) {
      return defaults();
    }
  }

  const state = load();
  let saveTimer = null;

  function save() {
    if (saveTimer) return;
    saveTimer = setTimeout(() => {
      saveTimer = null;
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
      } catch (e) { /* 存储已满或被禁用时静默降级 */ }
    }, 80);
  }

  function saveNow() {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function recordAnswer(qid, picked, ok) {
    const p = state.progress[qid] || { seen: false, right: 0, wrong: 0 };
    p.seen = true;
    p.lastPicked = picked.slice();
    p.lastOk = !!ok;
    p.lastTs = Date.now();
    if (ok) p.right = (p.right || 0) + 1;
    else p.wrong = (p.wrong || 0) + 1;
    state.progress[qid] = p;

    const dk = todayKey();
    state.activity[dk] = (state.activity[dk] || 0) + 1;

    if (ok) removeWrong(qid, true);
    else if (!state.wrong.includes(qid)) state.wrong.push(qid);
    save();
    return p;
  }

  function addWrong(qid) {
    if (state.wrong.includes(qid)) return false;
    state.wrong.push(qid);
    save();
    return true;
  }

  function removeWrong(qid, silent) {
    const i = state.wrong.indexOf(qid);
    if (i < 0) return false;
    state.wrong.splice(i, 1);
    if (!silent) save();
    return true;
  }

  function toggleFav(qid) {
    const i = state.fav.indexOf(qid);
    if (i >= 0) { state.fav.splice(i, 1); save(); return false; }
    state.fav.push(qid); save(); return true;
  }

  function addBasket(qids) {
    let added = 0;
    (Array.isArray(qids) ? qids : [qids]).forEach((id) => {
      if (!state.basket.includes(id)) { state.basket.push(id); added++; }
    });
    if (added) save();
    return added;
  }

  function removeBasket(qid) {
    const i = state.basket.indexOf(qid);
    if (i < 0) return false;
    const [removed] = state.basket.splice(i, 1);
    save();
    return removed;
  }

  function reorderBasket(from, to) {
    if (from === to || from < 0 || to < 0 || from >= state.basket.length || to >= state.basket.length) return;
    const [item] = state.basket.splice(from, 1);
    state.basket.splice(to, 0, item);
    save();
  }

  function clearBasket() {
    const snapshot = state.basket.slice();
    state.basket = [];
    save();
    return snapshot;
  }

  function restoreBasket(arr) {
    state.basket = arr.slice();
    save();
  }

  function addExam(record) {
    state.exams.unshift(record);
    if (state.exams.length > 30) state.exams.length = 30;
    save();
  }

  function addView(name, filters, sort) {
    const v = { id: 'v' + Date.now().toString(36), name, filters: { ...filters }, sort };
    state.views.push(v);
    save();
    return v;
  }

  function removeView(id) {
    const i = state.views.findIndex((v) => v.id === id);
    if (i < 0) return null;
    const [removed] = state.views.splice(i, 1);
    save();
    return removed;
  }

  function reorderView(from, to) {
    if (from === to || from < 0 || to < 0 || from >= state.views.length || to >= state.views.length) return;
    const [item] = state.views.splice(from, 1);
    state.views.splice(to, 0, item);
    save();
  }

  function setSetting(key, value) {
    state.settings[key] = value;
    save();
  }

  function setLastPractice(payload) {
    state.lastPractice = payload;
    save();
  }

  function streak() {
    const act = state.activity;
    const now = new Date();
    let n = 0;
    let cursor = now;
    if (!act[todayKey(now)]) cursor = new Date(now.getTime() - DAY);
    while (act[todayKey(cursor)]) {
      n++;
      cursor = new Date(cursor.getTime() - DAY);
    }
    return n;
  }

  function snapshot() {
    return JSON.parse(JSON.stringify(state));
  }

  function replaceAll(obj) {
    Object.keys(state).forEach((k) => delete state[k]);
    Object.assign(state, JSON.parse(JSON.stringify(obj)));
    saveNow();
  }

  function resetLearning() {
    const snap = snapshot();
    state.progress = {};
    state.wrong = [];
    state.fav = [];
    state.basket = [];
    state.exams = [];
    state.activity = {};
    saveNow();
    return snap;
  }

  window.Store = {
    state,
    save,
    saveNow,
    todayKey,
    recordAnswer,
    addWrong,
    removeWrong,
    toggleFav,
    addBasket,
    removeBasket,
    reorderBasket,
    clearBasket,
    restoreBasket,
    addExam,
    addView,
    removeView,
    reorderView,
    setSetting,
    setLastPractice,
    streak,
    snapshot,
    replaceAll,
    resetLearning,
    DAY,
  };
})();
