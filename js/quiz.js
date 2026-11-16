/* 松鹤题库 · 刷题与模拟考试引擎 */
(function () {
  'use strict';

  const SS_SESSION = 'songhe_session_v2';
  const SS_RESULT = 'songhe_result_v2';

  const S = {
    mode: null,
    qids: [],
    idx: 0,
    sel: {},
    judged: {},
    marked: {},
    startedAt: 0,
    deadline: 0,
    opts: {},
    title: '',
    finished: false,
    result: null,
    timerId: null,
    lastMove: null,
  };

  const orderIndex = {};
  QBank.questions.forEach((q, i) => { orderIndex[q.id] = i; });

  function clearTimer() {
    if (S.timerId) { clearInterval(S.timerId); S.timerId = null; }
  }

  function hasModalOpen() {
    return !!document.querySelector('.modal-overlay, .drawer');
  }

  function persist() {
    try {
      if (!S.mode || S.mode === 'exam-result' || S.finished) {
        sessionStorage.removeItem(SS_SESSION);
        return;
      }
      sessionStorage.setItem(SS_SESSION, JSON.stringify({
        mode: S.mode, qids: S.qids, idx: S.idx, sel: S.sel,
        judged: S.judged, marked: S.marked, startedAt: S.startedAt,
        deadline: S.deadline, opts: S.opts, title: S.title,
      }));
    } catch (e) { /* 隐私模式下忽略 */ }
  }

  function restore() {
    try {
      const raw = sessionStorage.getItem(SS_SESSION);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!d || !Array.isArray(d.qids) || !d.qids.length) return false;
      const ids = d.qids.filter((id) => QBank.byId[id]);
      if (!ids.length) return false;
      Object.assign(S, {
        mode: d.mode, qids: ids, idx: Math.min(d.idx || 0, ids.length - 1),
        sel: d.sel || {}, judged: d.judged || {}, marked: d.marked || {},
        startedAt: d.startedAt || Date.now(), deadline: d.deadline || 0,
        opts: d.opts || {}, title: d.title || '', finished: false, result: null,
      });
      return true;
    } catch (e) { return false; }
  }

  function resetSession() {
    clearTimer();
    Object.assign(S, {
      mode: null, qids: [], idx: 0, sel: {}, judged: {}, marked: {},
      startedAt: 0, deadline: 0, opts: {}, title: '', finished: false,
      result: null, lastMove: null,
    });
    try { sessionStorage.removeItem(SS_SESSION); } catch (e) {}
  }

  function currentQ() {
    return QBank.byId[S.qids[S.idx]] || null;
  }

  function setEqual(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    const x = a.slice().sort((p, q) => p - q);
    return x.every((v, i) => v === b[i]);
  }

  function optKey(q, i) {
    if (q.type === 'judge') return i === 0 ? '✓' : '✕';
    return UI.letters[i] || String(i + 1);
  }

  /* ---------- 启动入口 ---------- */
  function startPractice(cfg) {
    const c = Object.assign({ module: 'all', mode: 'random', count: 10, title: '' }, cfg || {});
    const ids = QBank.pick({ module: c.module, mode: c.mode, count: c.count === 'all' ? 9999 : c.count });
    if (!ids.length) {
      UI.toast(c.mode === 'wrong' ? '错题本还是空的，先去练习积累错题吧' : c.mode === 'fav' ? '收藏夹还是空的' : '当前范围没有题目', { type: 'bad' });
      return;
    }
    const modName = c.module === 'all' ? '全部板块' : QBank.moduleOf(c.module).short;
    const modeName = { random: '随机练习', sequence: '顺序练习', unseen: '未做优先', wrong: '错题重练', fav: '收藏练习', custom: '自定义练习', 'difficult-mid': '进阶练习' }[c.mode] || '练习';
    resetSession();
    S.mode = 'practice';
    S.qids = ids;
    S.opts = { module: c.module, mode: c.mode, count: c.count };
    S.startedAt = Date.now();
    S.title = c.title || (modName + ' · ' + modeName);
    persist();
    Router.go('/session');
  }

  function startCustom(ids, opts) {
    const o = opts || {};
    const valid = (ids || []).filter((id) => QBank.byId[id]);
    if (!valid.length) { UI.toast('没有可练习的题目', { type: 'bad' }); return; }
    resetSession();
    S.mode = 'practice';
    S.qids = valid;
    S.opts = { module: 'all', mode: 'custom', count: valid.length };
    S.startedAt = Date.now();
    S.title = o.title || '自定义练习';
    persist();
    Router.go('/session');
  }

  function startExam(cfg) {
    const c = Object.assign({ level: '初级', count: 40, minutes: 60 }, cfg || {});
    let pool = QBank.questions.map((q) => q.id);
    if (c.level === '中级') {
      const hard = QBank.questions.filter((q) => q.difficulty >= 2).map((q) => q.id);
      if (hard.length >= Math.min(c.count, 20)) pool = hard;
    }
    const ids = QBank.shuffle(pool).slice(0, Math.min(c.count, pool.length)).sort((a, b) => orderIndex[a] - orderIndex[b]);
    if (!ids.length) { UI.toast('题库为空，暂无法组卷', { type: 'bad' }); return; }
    resetSession();
    S.mode = 'exam';
    S.qids = ids;
    S.opts = { level: c.level, count: ids.length, minutes: c.minutes };
    S.startedAt = Date.now();
    S.deadline = S.startedAt + c.minutes * 60000;
    S.title = c.level + '养老服务师 · 模拟考试';
    persist();
    Router.go('/session');
  }

  /* ---------- 练习判题 ---------- */
  function pickOption(i) {
    const q = currentQ();
    if (!q) return;
    if (S.mode === 'practice' && S.judged[q.id]) return;
    const cur = S.sel[q.id] || [];
    if (q.type === 'multi') {
      const next = cur.includes(i) ? cur.filter((x) => x !== i) : cur.concat(i);
      S.sel[q.id] = next;
      persist();
      refreshBody();
      return;
    }
    S.sel[q.id] = [i];
    persist();
    if (S.mode === 'practice') judgeCurrent();
    else { refreshBody(); refreshTop(); }
  }

  function judgeCurrent() {
    const q = currentQ();
    if (!q || S.judged[q.id]) return;
    const picked = S.sel[q.id] || [];
    if (!picked.length) return;
    const ok = setEqual(picked, q.answer);
    const wasWrong = Store.state.wrong.includes(q.id);
    S.judged[q.id] = { ok };
    Store.recordAnswer(q.id, picked, ok);
    S.lastMove = { ok, wasWrong };
    Router.refreshBadges();
    persist();
    refreshBody();
    refreshTop();
    if (ok && wasWrong) {
      UI.toast('答对了，已自动移出错题本', {
        type: 'ok',
        action: { label: '撤销', onClick: () => { Store.addWrong(q.id); Router.refreshBadges(); } },
      });
    }
    if (ok && Store.state.settings.autoNext && S.idx < S.qids.length - 1) {
      setTimeout(() => { if (S.mode === 'practice' && S.judged[q.id]) nextQuestion(); }, 850);
    }
  }

  function nextQuestion() {
    if (S.mode !== 'practice') return;
    if (S.idx < S.qids.length - 1) {
      S.idx++;
      S.lastMove = null;
      persist();
      refreshTop();
      refreshBody();
    } else {
      finishPractice();
    }
  }

  function prevQuestion() {
    if (S.idx <= 0) return;
    S.idx--;
    S.lastMove = null;
    persist();
    refreshTop();
    refreshBody();
  }

  function finishPractice() {
    S.finished = true;
    clearTimer();
    try { sessionStorage.removeItem(SS_SESSION); } catch (e) {}
    Router.render();
  }

  /* ---------- 模考判分 ---------- */
  function submitExam(auto) {
    if (S.mode !== 'exam') return;
    clearTimer();
    let score = 0, maxScore = 0, right = 0;
    const byModule = {};
    const items = [];
    S.qids.forEach((id) => {
      const q = QBank.byId[id];
      if (!q) return;
      const picked = S.sel[id] || [];
      const ok = picked.length > 0 && setEqual(picked, q.answer);
      const pts = q.type === 'multi' ? 2 : 1;
      maxScore += pts;
      if (ok) { score += pts; right++; }
      Store.recordAnswer(id, picked, ok);
      const bm = byModule[q.module] || (byModule[q.module] = { total: 0, right: 0 });
      bm.total++;
      if (ok) bm.right++;
      items.push({ id, ok, picked });
    });
    const limit = (S.opts.minutes || 60) * 60;
    const timeUsed = Math.max(0, Math.min(Math.floor((Date.now() - S.startedAt) / 1000), limit));
    const passed = maxScore > 0 && score >= maxScore * 0.6;
    const record = {
      id: 'e' + Date.now().toString(36),
      ts: Date.now(),
      level: S.opts.level || '初级',
      count: items.length,
      score, maxScore, right, timeUsed, passed,
      byModule,
      auto: !!auto,
    };
    Store.addExam(record);
    Router.refreshBadges();
    S.result = Object.assign({}, record, { items, opts: Object.assign({}, S.opts) });
    try {
      sessionStorage.setItem(SS_RESULT, JSON.stringify(S.result));
      sessionStorage.removeItem(SS_SESSION);
    } catch (e) {}
    S.mode = 'exam-result';
    if (auto) UI.toast('考试时间到，已自动交卷', { type: 'bad' });
    Router.go('/result');
  }

  function loadStoredResult() {
    try {
      const raw = sessionStorage.getItem(SS_RESULT);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) { return null; }
  }

  /* ---------- 顶部栏 ---------- */
  function topHtml() {
    const total = S.qids.length;
    const done = S.idx + 1;
    if (S.mode === 'exam') {
      return (
        '<a class="btn btn-ghost btn-sm" href="javascript:void 0" data-act="exit">← 退出</a>' +
        '<span class="session-meta"><b>' + UI.esc(S.title) + '</b></span>' +
        '<span class="spacer"></span>' +
        '<span class="timer" id="examTimer">' + UI.icon('clock') + '<span id="timerText">--:--</span></span>' +
        '<button class="btn btn-primary btn-sm" type="button" data-act="submit">交卷</button>'
      );
    }
    const pctVal = total ? Math.round((done / total) * 100) : 0;
    const secs = S.startedAt ? Math.floor((Date.now() - S.startedAt) / 1000) : 0;
    return (
      '<a class="btn btn-ghost btn-sm" href="javascript:void 0" data-act="exit">← 退出</a>' +
      '<span class="session-meta"><b>' + UI.esc(S.title) + '</b> · 第 <b>' + done + '</b> / ' + total + ' 题</span>' +
      '<div class="session-progress"><div class="progress"><i style="width:' + pctVal + '%"></i></div><span>' + pctVal + '%</span></div>' +
      '<span class="timer" title="已用时">' + UI.icon('clock') + '<span id="timerText">' + UI.fmtDuration(secs) + '</span></span>'
    );
  }

  /* ---------- 题目卡 ---------- */
  function questionCardHtml() {
    const q = currentQ();
    if (!q) return '<div class="empty"><h3>题目不存在</h3></div>';
    const isPractice = S.mode === 'practice';
    const judged = isPractice && S.judged[q.id];
    const picked = S.sel[q.id] || [];
    const fav = Store.state.fav.includes(q.id);
    const marked = !!S.marked[q.id];

    let options = '';
    q.options.forEach((text, i) => {
      let cls = 'opt';
      if (isPractice && judged) {
        if (q.answer.includes(i)) cls += ' correct';
        else if (picked.includes(i)) cls += ' wrong';
        else cls += ' dim';
      } else if (picked.includes(i)) {
        cls += ' sel';
      }
      options += '<button class="' + cls + '" type="button" data-opt="' + i + '"' + (judged ? ' disabled' : '') + '>' +
        '<span class="opt-key">' + optKey(q, i) + '</span><span>' + UI.esc(text) + '</span></button>';
    });

    let banner = '';
    if (judged) {
      const ok = S.judged[q.id].ok;
      const ans = q.answer.map((i) => optKey(q, i)).join('、');
      banner = '<div class="judge-banner ' + (ok ? 'ok' : 'bad') + '">' + UI.icon(ok ? 'check' : 'x') +
        (ok ? '回答正确' : '回答错误') +
        '<span class="ans">正确答案 ' + ans + (ok ? '' : '，已自动加入错题本') + '</span></div>';
    }

    let explain = '';
    if (judged) {
      const src = QBank.sourceOf(q);
      explain = '<div class="explain-box"><b>解析</b>　' + UI.esc(q.explain || '暂无解析') +
        (src.title ? '<div class="source-chip">' + UI.icon('book') + '<span>依据：' + UI.esc(src.title) + (q.clause ? ' · ' + UI.esc(q.clause) : '') + '</span></div>' : '') +
        (src.url ? '<div class="source-chip" style="border-style:solid">' + UI.icon('layers') + '<a href="' + UI.esc(src.url) + '" target="_blank" rel="noopener">查看原文 ↗</a></div>' : '') +
        '</div>';
    }

    const isLast = S.idx === S.qids.length - 1;
    let actions = '';
    if (isPractice) {
      const multiOpen = q.type === 'multi' && !judged;
      actions =
        '<div class="session-actions">' +
        '<button class="btn btn-ghost btn-sm" type="button" data-act="prev"' + (S.idx === 0 ? ' disabled' : '') + '>' + UI.icon('chevronLeft') + '上一题</button>' +
        (multiOpen
          ? '<button class="btn btn-primary" type="button" data-act="judge"' + (picked.length ? '' : ' disabled') + '>确认作答</button>'
          : judged
            ? '<button class="btn btn-primary" type="button" data-act="next">' + (isLast ? '完成练习' : '下一题') + UI.icon('arrowRight') + '</button>'
            : '<span class="muted" style="font-size:var(--text-s)">选择你的答案</span>') +
        '<span class="spacer"></span>' +
        '<button class="btn btn-secondary btn-sm" type="button" data-act="fav">' + UI.icon('star') + (fav ? '已收藏' : '收藏') + '</button>' +
        '<button class="btn btn-secondary btn-sm" type="button" data-act="basket">' + UI.icon('layers') + '组卷篮</button>' +
        '<span class="kbd-hint">按 <kbd>1</kbd>–<kbd>4</kbd> 作答 · <kbd>Enter</kbd> 继续 · <kbd>F</kbd> 收藏</span>' +
        '</div>';
    } else {
      actions =
        '<div class="session-actions">' +
        '<button class="btn btn-ghost btn-sm" type="button" data-act="prev"' + (S.idx === 0 ? ' disabled' : '') + '>' + UI.icon('chevronLeft') + '上一题</button>' +
        '<button class="btn btn-secondary btn-sm' + (marked ? ' btn-amber' : '') + '" type="button" data-act="mark">' + UI.icon('flag') + (marked ? '已标记' : '标记') + '</button>' +
        (isLast
          ? '<button class="btn btn-primary" type="button" data-act="submit">检查并交卷</button>'
          : '<button class="btn btn-primary" type="button" data-act="next">下一题' + UI.icon('arrowRight') + '</button>') +
        '<span class="spacer"></span>' +
        '<span class="kbd-hint">← → 切题 · <kbd>M</kbd> 标记</span>' +
        '</div>';
    }

    return (
      '<article class="q-card" id="qCard">' +
      '<div class="q-head">' +
      '<div class="row">' + UI.moduleTag(q.module) + '<span class="tag tag-outline">' + QBank.typeLabel(q.type) + '</span>' + UI.diffDots(q.difficulty) + '</div>' +
      '<span class="q-num">第 ' + (S.idx + 1) + ' / ' + S.qids.length + ' 题</span>' +
      '</div>' +
      '<p class="q-stem">' + UI.esc(q.stem) + '</p>' +
      '<div class="q-options">' + options + '</div>' +
      banner + explain + actions +
      '</article>'
    );
  }

  function paletteHtml() {
    const answered = S.qids.filter((id) => (S.sel[id] || []).length > 0).length;
    let cells = '';
    S.qids.forEach((id, i) => {
      const cls = ['pal-cell'];
      if ((S.sel[id] || []).length) cls.push('answered');
      if (S.marked[id]) cls.push('marked');
      if (i === S.idx) cls.push('current');
      cells += '<button class="' + cls.join(' ') + '" type="button" data-pal="' + i + '" aria-label="第' + (i + 1) + '题">' + (i + 1) + '</button>';
    });
    return (
      '<aside class="panel palette">' +
      '<div class="palette-head"><span class="t">答题卡</span><span class="muted" style="font-size:12px">已答 ' + answered + ' / ' + S.qids.length + '</span></div>' +
      '<div class="palette-grid">' + cells + '</div>' +
      '<div class="pal-legend"><span><i class="a"></i>已答</span><span><i class="m"></i>标记</span><span><i class="c"></i>当前</span></div>' +
      '<div class="palette-foot"><button class="btn btn-primary btn-block" type="button" data-act="submit">交卷</button></div>' +
      '</aside>'
    );
  }

  function bodyHtml() {
    if (S.mode === 'exam') {
      return '<div class="exam-layout"><div>' + questionCardHtml() + '</div>' + paletteHtml() + '</div>';
    }
    return questionCardHtml();
  }

  function refreshTop() {
    const el = document.getElementById('sessionTop');
    if (el) el.innerHTML = topHtml();
  }

  function refreshBody() {
    const el = document.getElementById('sessionBody');
    if (el) el.innerHTML = bodyHtml();
  }

  function startTicker() {
    clearTimer();
    const tick = () => {
      const t = document.getElementById('timerText');
      if (!t) return;
      if (S.mode === 'exam') {
        const remain = Math.max(0, Math.floor((S.deadline - Date.now()) / 1000));
        t.textContent = UI.fmtDuration(remain);
        const box = document.getElementById('examTimer');
        if (box) {
          box.classList.toggle('warn', remain <= 300 && remain > 60);
          box.classList.toggle('danger', remain <= 60);
        }
        if (remain <= 0) {
          clearTimer();
          submitExam(true);
        }
      } else {
        const secs = S.startedAt ? Math.floor((Date.now() - S.startedAt) / 1000) : 0;
        t.textContent = UI.fmtDuration(secs);
      }
    };
    tick();
    S.timerId = setInterval(tick, 500);
  }

  /* ---------- 练习总结 ---------- */
  function practiceSummaryHtml() {
    const results = S.qids.map((id) => ({ q: QBank.byId[id], ok: !!(S.judged[id] && S.judged[id].ok) })).filter((r) => r.q);
    const right = results.filter((r) => r.ok).length;
    const total = results.length;
    const accuracy = total ? Math.round((right / total) * 100) : 0;
    const secs = S.startedAt ? Math.floor((Date.now() - S.startedAt) / 1000) : 0;
    const wrongList = results.filter((r) => !r.ok);
    const ringHtml = UI.ring(accuracy, 168, { caption: '正确率 %' });

    const wrongReviews = wrongList.length
      ? '<div class="review-list">' + wrongList.map((r) => {
        const picked = (Store.state.progress[r.q.id] && Store.state.progress[r.q.id].lastPicked) || [];
        return '<details class="review-item bad"><summary><span class="tag tag-bad">错题</span><span class="review-stem">' + UI.esc(r.q.stem) + '</span></summary>' +
          UI.questionView(r.q, picked, { showAnswer: true }) + '</details>';
      }).join('') + '</div>'
      : '<div class="callout info">' + UI.icon('spark') + '<div>本轮全对，状态很好。继续保持，可以去挑战一组模拟考试。</div></div>';

    return (
      '<div class="container view">' +
      '<div class="result-hero">' + ringHtml +
      '<div class="result-info"><h2>练习完成</h2>' +
      '<p class="verdict">' + (accuracy >= 80 ? '掌握得不错，记得隔天再复习一次错题。' : accuracy >= 60 ? '基础已经建立，重点回顾错题解析。' : '别着急，先读解析再重练这一组。') + '</p>' +
      '<div class="result-stats">' +
      '<div class="rs"><div class="k">答对</div><div class="v">' + right + ' / ' + total + '</div></div>' +
      '<div class="rs"><div class="k">用时</div><div class="v">' + UI.fmtDuration(secs) + '</div></div>' +
      '<div class="rs"><div class="k">错题</div><div class="v">' + wrongList.length + '</div></div>' +
      '</div>' +
      '<div class="result-actions">' +
      (wrongList.length ? '<button class="btn btn-primary" type="button" data-act="retrywrong">' + UI.icon('rotate') + '重练本轮错题</button>' : '') +
      '<button class="btn btn-secondary" type="button" data-act="again">再来一组</button>' +
      '<a class="btn btn-ghost" href="#/">返回首页</a>' +
      '<a class="btn btn-ghost" href="#/wrong">查看错题本</a>' +
      '</div></div></div>' +
      (wrongList.length ? '<div class="section"><div class="section-head"><div><div class="eyebrow">Review</div><h2 class="section-title">错题回顾</h2><p class="section-desc">点开每道题查看正确答案与出处。</p></div></div>' + wrongReviews + '</div>' : '') +
      '</div>'
    );
  }

  /* ---------- 成绩报告 ---------- */
  function resultHtml() {
    const r = S.result;
    const pctVal = r.maxScore ? Math.round((r.score / r.maxScore) * 100) : 0;
    const ringHtml = UI.ring(pctVal, 168, { caption: '得分率 %', fail: !r.passed });
    const wrongItems = r.items.filter((it) => !it.ok);
    const moduleBars = QBank.modules.map((m) => {
      const bm = r.byModule[m.id];
      if (!bm) return '';
      const p = bm.total ? Math.round((bm.right / bm.total) * 100) : 0;
      return '<div class="mod-row" style="--mc:var(--' + m.id + ')"><span class="name"><i class="dot"></i>' + UI.esc(m.short) + '</span>' +
        '<span class="bar"><i style="width:' + p + '%"></i></span><span class="val">' + bm.right + '/' + bm.total + '</span></div>';
    }).join('');

    const reviews = r.items.map((it, i) => {
      const q = QBank.byId[it.id];
      if (!q) return '';
      const status = it.ok ? ['tag-ok', '正确'] : (it.picked && it.picked.length ? ['tag-bad', '错误'] : ['tag-warn', '未作答']);
      return '<details class="review-item ' + (it.ok ? 'ok' : 'bad') + '"><summary>' +
        '<span class="tag ' + status[0] + '">' + status[1] + '</span>' +
        '<span class="review-stem">' + (i + 1) + '. ' + UI.esc(q.stem) + '</span>' +
        '</summary>' + UI.questionView(q, it.picked, { showAnswer: true }) + '</details>';
    }).join('');

    return (
      '<div class="container view">' +
      '<div class="result-hero">' + ringHtml +
      '<div class="result-info">' +
      '<div class="row"><span class="tag tag-m1">' + UI.esc(r.level) + '模拟卷</span>' + (r.auto ? '<span class="tag tag-warn">自动交卷</span>' : '') + '</div>' +
      '<h2 class="mt-8">' + (r.passed ? '达到模拟合格线' : '暂未达到模拟合格线') + '</h2>' +
      '<p class="verdict">按各科目合格线 60% 的规则模拟判分。' + (r.passed ? '保持节奏，把错题吃透再冲下一套。' : '重点看错题解析，建议按板块补齐后再来一套。') + '</p>' +
      '<div class="result-stats">' +
      '<div class="rs"><div class="k">得分</div><div class="v">' + r.score + ' / ' + r.maxScore + '</div></div>' +
      '<div class="rs"><div class="k">答对</div><div class="v">' + r.right + ' / ' + r.count + '</div></div>' +
      '<div class="rs"><div class="k">用时</div><div class="v">' + UI.fmtDuration(r.timeUsed) + '</div></div>' +
      '<div class="rs"><div class="k">错题</div><div class="v">' + wrongItems.length + '</div></div>' +
      '</div>' +
      '<div class="result-actions">' +
      '<button class="btn btn-primary" type="button" data-act="retrywrong">' + UI.icon('rotate') + '只练错题</button>' +
      '<button class="btn btn-secondary" type="button" data-act="examagain">再考一次</button>' +
      '<a class="btn btn-ghost" href="#/stats">查看学习数据</a>' +
      '<a class="btn btn-ghost" href="#/">返回首页</a>' +
      '</div></div></div>' +
      '<div class="grid-2 mt-24" style="align-items:start">' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">分板块表现</span></div><div class="panel-body by-module">' + (moduleBars || '<span class="muted">暂无数据</span>') + '</div></div>' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">判分规则</span></div><div class="panel-body prose" style="font-size:var(--text-s)">单选、判断每题 1 分；多选每题 2 分，全部选对才得分；合格线按总分 60% 模拟。正式考试的题型、分值与合格线以官方考试大纲为准。</div></div>' +
      '</div>' +
      '<div class="section"><div class="section-head"><div><div class="eyebrow">Review</div><h2 class="section-title">逐题解析</h2><p class="section-desc">共 ' + r.count + ' 题，点开查看答案、解析与依据。</p></div></div>' +
      '<div class="review-list">' + reviews + '</div></div>' +
      '</div>'
    );
  }

  /* ---------- 会话路由 ---------- */
  function sessionRoute() {
    if (!S.mode) restore();
    if (!S.mode) {
      return '<div class="container view">' + UI.empty('pen', '还没有进行中的练习', '从板块练习或模拟考试开始，作答进度会自动保存。',
        '<div class="row" style="justify-content:center"><a class="btn btn-primary" href="#/practice">去刷题</a><a class="btn btn-secondary" href="#/exam">去模考</a></div>') + '</div>';
    }
    if (S.finished && S.mode === 'practice') return practiceSummaryHtml();
    if (S.mode === 'exam-result') { Router.go('/result'); return '<div></div>'; }
    const isExam = S.mode === 'exam';
    return {
      html: '<div class="container view session"><div class="session-top" id="sessionTop"></div><div id="sessionBody"></div></div>',
      mount: () => {
        refreshTop();
        refreshBody();
        startTicker();
        if (isExam && S.deadline && Date.now() >= S.deadline) setTimeout(() => submitExam(true), 60);
      },
    };
  }

  function resultRoute() {
    if (!S.result) S.result = loadStoredResult();
    if (!S.result) {
      return '<div class="container view">' + UI.empty('chart', '还没有可查看的成绩', '完成一次模拟考试后，这里会展示得分与逐题解析。',
        '<div class="row" style="justify-content:center"><a class="btn btn-primary" href="#/exam">开始模拟考试</a></div>') + '</div>';
    }
    return resultHtml();
  }

  /* ---------- 退出 / 交卷 ---------- */
  function exitSession() {
    const isExam = S.mode === 'exam';
    UI.modal({
      title: isExam ? '退出模拟考试？' : '退出本次练习？',
      body: isExam ? '退出后本次作答不计入成绩，答题卡将清空。' : '已作答记录会保留在题库进度中，未完成的进度不会保存。',
      confirmText: '退出',
      danger: true,
      onConfirm: () => {
        const back = isExam ? '/exam' : '/practice';
        resetSession();
        Router.go(back);
      },
    });
  }

  function askSubmit() {
    const answered = S.qids.filter((id) => (S.sel[id] || []).length > 0).length;
    const un = S.qids.length - answered;
    UI.modal({
      title: '确认交卷？',
      body: '已作答 <b>' + answered + '</b> 题，未作答 <b>' + un + '</b> 题。' + (un > 0 ? '未作答的题目将按错误计分。' : '交卷后将立即判分。'),
      confirmText: '交卷',
      onConfirm: () => submitExam(false),
    });
  }

  /* ---------- 事件 ---------- */
  function toggleFavCurrent() {
    const q = currentQ();
    if (!q) return;
    const on = Store.toggleFav(q.id);
    UI.toast(on ? '已收藏本题' : '已取消收藏');
    refreshBody();
  }

  function addCurrentToBasket() {
    const q = currentQ();
    if (!q) return;
    const n = Store.addBasket([q.id]);
    Router.refreshBadges();
    UI.toast(n ? '已加入组卷篮' : '已在组卷篮中');
  }

  function jumpTo(i) {
    if (i < 0 || i >= S.qids.length) return;
    S.idx = i;
    persist();
    refreshTop();
    refreshBody();
  }

  /* ---------- 刷题设置页 ---------- */
  function practiceSetupRoute(params) {
    const counts = QBank.countByModule();
    const wrongN = Store.state.wrong.length;
    const favN = Store.state.fav.length;
    const validModules = ['m1', 'm2', 'm3', 'm4', 'm5'];
    const setup = {
      module: params && validModules.includes(params.module) ? params.module : 'all',
      mode: 'random',
      count: 10,
    };
    const moduleChips = ['all'].concat(QBank.modules.map((m) => m.id)).map((mid) => {
      const name = mid === 'all' ? '全部板块' : QBank.moduleOf(mid).short;
      const n = mid === 'all' ? QBank.questions.length : (counts[mid] || 0);
      return '<button class="chip' + (mid === setup.module ? ' active' : '') + '" type="button" data-mod="' + mid + '">' + UI.esc(name) + '<span class="count">' + n + '</span></button>';
    }).join('');
    const modes = [
      ['random', '随机练习', '打乱顺序，适合日常刷题'],
      ['sequence', '顺序练习', '按板块章节顺序过一遍'],
      ['unseen', '未做优先', '优先补上没见过的题'],
      ['wrong', '错题重练', wrongN + ' 道错题'],
      ['fav', '收藏练习', favN + ' 道收藏'],
    ].map(([id, name, desc]) => '<button class="chip' + (id === 'random' ? ' active' : '') + '" type="button" data-mode="' + id + '" title="' + UI.esc(desc) + '">' + UI.esc(name) + '</button>').join('');
    const countChips = ['10', '20', 'all'].map((c) => '<button class="chip' + (c === '10' ? ' active' : '') + '" type="button" data-count="' + c + '">' + (c === 'all' ? '全部' : c + ' 题') + '</button>').join('');

    return {
      html:
        '<div class="container view">' +
        '<div class="page-head"><div class="eyebrow">Practice</div><h1 class="page-title">章节练习</h1>' +
        '<p class="page-sub">按五大板块自由练习，即时判分并给出依据。答错的题会自动进入错题本。</p></div>' +
        '<div class="setup-grid">' +
        '<div class="setup-block"><h3><span class="step">1</span>选择板块</h3><div class="setup-opts">' + moduleChips + '</div></div>' +
        '<div class="setup-block"><h3><span class="step">2</span>练习方式</h3><div class="setup-opts">' + modes + '</div><p class="setup-note">错题与收藏练习会自动带上对应题目。</p></div>' +
        '<div class="setup-block"><h3><span class="step">3</span>题量</h3><div class="setup-opts">' + countChips + '</div></div>' +
        '<div class="setup-block"><h3><span class="step">4</span>作答偏好</h3>' +
        '<div class="setting-row" style="padding:6px 0;border:none"><div><div class="t">自动下一题</div><div class="d">答对后约 1 秒自动进入下一题</div></div><button class="switch" id="autoNextSwitch" role="switch" aria-checked="' + (Store.state.settings.autoNext ? 'true' : 'false') + '" type="button"></button></div>' +
        '<p class="setup-note">练习中始终显示解析与法规出处，便于边做边学。</p></div>' +
        '</div>' +
        '<div class="setup-summary">' +
        '<div class="muted" id="setupSummary">随机练习 · 全部板块 · 10 题</div>' +
        '<button class="btn btn-primary btn-lg" type="button" id="startPracticeBtn">' + UI.icon('play') + '开始练习</button>' +
        '</div>' +
        '</div>',
      mount(root) {
        const summary = root.querySelector('#setupSummary');
        const startBtn = root.querySelector('#startPracticeBtn');
        const update = () => {
          const modName = setup.module === 'all' ? '全部板块' : QBank.moduleOf(setup.module).short;
          const modeName = { random: '随机练习', sequence: '顺序练习', unseen: '未做优先', wrong: '错题重练', fav: '收藏练习' }[setup.mode];
          const countName = setup.count === 'all' ? '全部题目' : setup.count + ' 题';
          summary.textContent = modeName + ' · ' + modName + ' · ' + countName;
          const empty = (setup.mode === 'wrong' && !Store.state.wrong.length) || (setup.mode === 'fav' && !Store.state.fav.length);
          startBtn.disabled = empty;
        };
        root.querySelectorAll('[data-mod]').forEach((b) => b.addEventListener('click', () => {
          setup.module = b.getAttribute('data-mod');
          root.querySelectorAll('[data-mod]').forEach((x) => x.classList.toggle('active', x === b));
          update();
        }));
        root.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
          setup.mode = b.getAttribute('data-mode');
          root.querySelectorAll('[data-mode]').forEach((x) => x.classList.toggle('active', x === b));
          update();
        }));
        root.querySelectorAll('[data-count]').forEach((b) => b.addEventListener('click', () => {
          const c = b.getAttribute('data-count');
          setup.count = c === 'all' ? 'all' : Number(c);
          root.querySelectorAll('[data-count]').forEach((x) => x.classList.toggle('active', x === b));
          update();
        }));
        const sw = root.querySelector('#autoNextSwitch');
        sw.addEventListener('click', () => {
          const on = sw.getAttribute('aria-checked') !== 'true';
          sw.setAttribute('aria-checked', String(on));
          Store.setSetting('autoNext', on);
        });
        startBtn.addEventListener('click', () => startPractice(setup));
        update();
      },
    };
  }

  /* ---------- 模考设置页 ---------- */
  function examSetupRoute() {
    const setup = { level: '初级', count: 40, minutes: 60 };
    const levels = ['初级', '中级'].map((l) => '<button class="chip' + (l === '初级' ? ' active' : '') + '" type="button" data-level="' + l + '">' + l + '</button>').join('');
    const counts = [20, 40, 60].map((c) => '<button class="chip' + (c === 40 ? ' active' : '') + '" type="button" data-scount="' + c + '">' + c + ' 题</button>').join('');
    const minutes = [30, 60, 90].map((m) => '<button class="chip' + (m === 60 ? ' active' : '') + '" type="button" data-min="' + m + '">' + m + ' 分钟</button>').join('');

    return {
      html:
        '<div class="container view">' +
        '<div class="page-head"><div class="eyebrow">Mock Exam</div><h1 class="page-title">模拟考试</h1>' +
        '<p class="page-sub">混合五大板块随机组卷，倒计时作答，交卷后按模拟规则判分并生成成绩报告。正式考试分为《养老服务综合知识》《养老服务实务》两科，题型与分值以官方大纲为准。</p></div>' +
        '<div class="setup-grid">' +
        '<div class="setup-block"><h3><span class="step">1</span>级别</h3><div class="setup-opts">' + levels + '</div><p class="setup-note">中级模拟卷会提高进阶与提高题的比例。</p></div>' +
        '<div class="setup-block"><h3><span class="step">2</span>题量</h3><div class="setup-opts">' + counts + '</div></div>' +
        '<div class="setup-block"><h3><span class="step">3</span>时长</h3><div class="setup-opts">' + minutes + '</div></div>' +
        '<div class="setup-block"><h3><span class="step">4</span>判分规则</h3><div class="prose" style="font-size:var(--text-s)">单选、判断 1 分；多选 2 分，全部选对才得分；总分 60% 为模拟合格线。交卷后错题自动进入错题本。</div></div>' +
        '</div>' +
        '<div class="callout info mt-16">' + UI.icon('info') + '<div>当前考试大纲尚未发布，首考时间以民政部与中国人事考试网公告为准。本卷用于知识点覆盖与节奏训练，不代表正式考试结构与难度。</div></div>' +
        '<div class="setup-summary">' +
        '<div class="muted" id="examSummary">初级 · 40 题 · 60 分钟</div>' +
        '<button class="btn btn-primary btn-lg" type="button" id="startExamBtn">' + UI.icon('timer') + '开始考试</button>' +
        '</div></div>',
      mount(root) {
        const summary = root.querySelector('#examSummary');
        const update = () => { summary.textContent = setup.level + ' · ' + setup.count + ' 题 · ' + setup.minutes + ' 分钟'; };
        root.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => {
          setup.level = b.getAttribute('data-level');
          root.querySelectorAll('[data-level]').forEach((x) => x.classList.toggle('active', x === b));
          update();
        }));
        root.querySelectorAll('[data-scount]').forEach((b) => b.addEventListener('click', () => {
          setup.count = Number(b.getAttribute('data-scount'));
          root.querySelectorAll('[data-scount]').forEach((x) => x.classList.toggle('active', x === b));
          update();
        }));
        root.querySelectorAll('[data-min]').forEach((b) => b.addEventListener('click', () => {
          setup.minutes = Number(b.getAttribute('data-min'));
          root.querySelectorAll('[data-min]').forEach((x) => x.classList.toggle('active', x === b));
          update();
        }));
        root.querySelector('#startExamBtn').addEventListener('click', () => startExam(setup));
      },
    };
  }

  /* ---------- 全局事件委派 ---------- */
  document.addEventListener('click', (e) => {
    const actEl = e.target.closest('[data-act]');
    if (actEl) {
      const act = actEl.getAttribute('data-act');
      if (act === 'exit') { e.preventDefault(); exitSession(); return; }
      if (act === 'next') { if (S.mode === 'practice') nextQuestion(); else jumpTo(S.idx + 1); return; }
      if (act === 'prev') { if (S.mode === 'practice') prevQuestion(); else jumpTo(S.idx - 1); return; }
      if (act === 'judge') { judgeCurrent(); return; }
      if (act === 'mark') { const q = currentQ(); if (q) { S.marked[q.id] = !S.marked[q.id]; persist(); refreshBody(); } return; }
      if (act === 'submit') { if (S.mode === 'exam') askSubmit(); return; }
      if (act === 'fav') { toggleFavCurrent(); return; }
      if (act === 'basket') { addCurrentToBasket(); return; }
      if (act === 'retrywrong') {
        const ids = S.mode === 'practice'
          ? S.qids.filter((id) => S.judged[id] && !S.judged[id].ok)
          : (S.result ? S.result.items.filter((it) => !it.ok).map((it) => it.id) : []);
        startCustom(ids, { title: '错题重练' });
        return;
      }
      if (act === 'again') {
        const opts = Object.assign({}, S.opts);
        if (opts.mode === 'custom') startCustom(QBank.shuffle(S.qids), { title: '重新练习' });
        else startPractice({ module: opts.module || 'all', mode: opts.mode || 'random', count: opts.count || 10 });
        return;
      }
      if (act === 'examagain') {
        const o = (S.result && S.result.opts) || { level: '初级', count: 40, minutes: 60 };
        startExam(o);
        return;
      }
    }
    const pal = e.target.closest('[data-pal]');
    if (pal) { jumpTo(Number(pal.getAttribute('data-pal'))); return; }
    const opt = e.target.closest('[data-opt]');
    if (opt && e.currentTarget === document) {
      const i = Number(opt.getAttribute('data-opt'));
      if (S.mode === 'practice' || S.mode === 'exam') pickOption(i);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (Router.current !== '/session' || !S.mode) return;
    if (hasModalOpen()) return;
    if (e.target && e.target.matches && e.target.matches('input, textarea, select')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const q = currentQ();
    if (!q) return;
    const key = e.key;
    const num = Number(key);
    if (num >= 1 && num <= q.options.length) { e.preventDefault(); pickOption(num - 1); return; }
    const letter = key.toUpperCase();
    const li = UI.letters.indexOf(letter);
    if (li >= 0 && li < q.options.length) { e.preventDefault(); pickOption(li); return; }
    if (key === 'Enter') {
      e.preventDefault();
      if (S.mode === 'practice') {
        if (q.type === 'multi' && !S.judged[q.id]) { if ((S.sel[q.id] || []).length) judgeCurrent(); }
        else if (S.judged[q.id]) nextQuestion();
      } else {
        jumpTo(S.idx + 1);
      }
      return;
    }
    if (key === 'ArrowRight') { e.preventDefault(); if (S.mode === 'practice') nextQuestion(); else jumpTo(S.idx + 1); return; }
    if (key === 'ArrowLeft') { e.preventDefault(); if (S.mode === 'practice') prevQuestion(); else jumpTo(S.idx - 1); return; }
    if (letter === 'F') { e.preventDefault(); toggleFavCurrent(); return; }
    if (letter === 'M' && S.mode === 'exam') { e.preventDefault(); S.marked[q.id] = !S.marked[q.id]; persist(); refreshBody(); }
  });

  document.addEventListener('route:rendered', (e) => {
    if (e.detail.path !== '/session') clearTimer();
  });

  window.Quiz = {
    startPractice,
    startCustom,
    startExam,
    practiceSetupRoute,
    examSetupRoute,
    sessionRoute,
    resultRoute,
  };
})();
