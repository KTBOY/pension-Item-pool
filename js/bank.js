/* 松鹤题库 · 题库浏览 / 错题本 / 收藏 / 组卷篮 */
(function () {
  'use strict';

  const TYPE_OPTIONS = [['all', '全部题型'], ['single', '单选'], ['multi', '多选'], ['judge', '判断']];
  const DIFF_OPTIONS = [['all', '全部难度'], ['1', '基础'], ['2', '进阶'], ['3', '提高']];
  const STATUS_OPTIONS = [['all', '全部状态'], ['unseen', '未做'], ['seen', '已练'], ['wrong', '错题'], ['fav', '收藏'], ['mastered', '已掌握']];
  const SORT_OPTIONS = [['default', '默认排序'], ['difficulty', '难度从低到高'], ['wrongfirst', '错题优先']];

  function selectHtml(id, options, value) {
    return '<select class="select" id="' + id + '">' + options.map(([v, label]) =>
      '<option value="' + v + '"' + (String(value) === v ? ' selected' : '') + '>' + label + '</option>').join('') + '</select>';
  }

  function statusOf(qid) {
    const p = Store.state.progress[qid];
    if (Store.state.wrong.includes(qid)) return ['bad', '待巩固'];
    if (p && p.seen && p.lastOk) return ['ok', '已掌握'];
    if (p && p.seen) return ['bad', '做错过'];
    return ['', '未做'];
  }

  function rowHtml(q, opts) {
    const o = opts || {};
    const sel = Store.state.progress[q.id];
    const isFav = Store.state.fav.includes(q.id);
    const [dotCls, label] = statusOf(q.id);
    const checked = o.selected ? ' checked' : '';
    return '<div class="q-row' + (o.selected ? ' selected' : '') + '" data-qid="' + q.id + '">' +
      (o.bulk ? '<input class="cb" type="checkbox" data-check="' + q.id + '" aria-label="选择本题"' + checked + '>' : '') +
      '<div class="q-row-main"><div class="q-row-title">' + UI.esc(q.stem) + '</div>' +
      '<div class="q-row-meta">' + UI.moduleTag(q.module) +
      '<span class="tag tag-outline">' + QBank.typeShort(q.type) + '</span>' +
      UI.diffDots(q.difficulty) +
      '<span><i class="q-status-dot ' + dotCls + '"></i> ' + label + '</span>' +
      (sel && sel.seen ? '<span class="mono">作答 ' + (sel.right + sel.wrong) + ' 次</span>' : '') +
      '</div></div>' +
      '<div class="q-row-side">' +
      '<button class="star-btn' + (isFav ? ' on' : '') + '" type="button" data-fav="' + q.id + '" aria-label="收藏本题" title="收藏">' + UI.icon('star') + '</button>' +
      '</div></div>';
  }

  /* ---------- 详情抽屉 ---------- */
  function openQuestionDrawer(qid) {
    const q = QBank.byId[qid];
    if (!q) return;
    const p = Store.state.progress[qid];
    const picked = (p && p.lastPicked) || [];
    const inWrong = Store.state.wrong.includes(qid);
    const isFav = Store.state.fav.includes(qid);
    const src = QBank.sourceOf(q);
    const meta = [];
    if (p && p.seen) meta.push('累计作答 ' + (p.right + p.wrong) + ' 次 · 对 ' + p.right + ' / 错 ' + p.wrong);
    else meta.push('尚未作答');

    const body = UI.questionView(q, picked, { showAnswer: true }) +
      '<div class="divider"></div>' +
      '<div class="row" style="font-size:var(--text-xs);color:var(--ink-3)">' +
      '<span>' + meta.join('') + '</span>' +
      (inWrong ? '<span class="tag tag-bad">在错题本中</span>' : '') +
      (src.issuer ? '<span>发布：' + UI.esc(src.issuer) + '</span>' : '') +
      '</div>';

    const foot =
      '<button class="btn btn-primary btn-sm" type="button" data-d-act="practice">' + UI.icon('play') + '练这道题</button>' +
      '<button class="btn btn-secondary btn-sm" type="button" data-d-act="fav">' + UI.icon('star') + (isFav ? '取消收藏' : '收藏') + '</button>' +
      '<button class="btn btn-secondary btn-sm" type="button" data-d-act="basket">' + UI.icon('layers') + '加入组卷篮</button>' +
      (inWrong ? '<button class="btn btn-danger-ghost btn-sm" type="button" data-d-act="unwrong">' + UI.icon('trash') + '移出错题本</button>' : '');

    const handle = UI.drawer({
      title: '题目详情',
      body,
      foot,
      onMount(panel) {
        panel.addEventListener('click', (e) => {
          const b = e.target.closest('[data-d-act]');
          if (!b) return;
          const act = b.getAttribute('data-d-act');
          if (act === 'practice') { handle.close(); Quiz.startCustom([qid], { title: '单题练习' }); }
          if (act === 'fav') {
            const on = Store.toggleFav(qid);
            b.innerHTML = UI.icon('star') + (on ? '取消收藏' : '收藏');
            UI.toast(on ? '已收藏本题' : '已取消收藏');
            Router.refreshBadges();
            document.querySelectorAll('[data-fav="' + qid + '"]').forEach((x) => x.classList.toggle('on', on));
          }
          if (act === 'basket') {
            const n = Store.addBasket([qid]);
            Router.refreshBadges();
            UI.toast(n ? '已加入组卷篮' : '已在组卷篮中');
          }
          if (act === 'unwrong') {
            if (Store.removeWrong(qid)) {
              Router.refreshBadges();
              b.remove();
              UI.toast('已移出错题本', {
                action: { label: '撤销', onClick: () => { Store.addWrong(qid); Router.refreshBadges(); Router.render(); } },
              });
              if (Router.current === '/wrong') Router.render();
            }
          }
        });
      },
    });
  }

  /* ---------- 题库页 ---------- */
  function bankRoute(params) {
    const F = {
      q: '',
      module: (params && params.module) || 'all',
      type: 'all',
      diff: 'all',
      status: (params && params.status) || 'all',
      sort: 'default',
    };
    let bulk = false;
    const selected = new Set();
    let visible = [];

    const moduleChips = () => ['all'].concat(QBank.modules.map((m) => m.id)).map((mid) => {
      const m = mid === 'all' ? null : QBank.moduleOf(mid);
      const n = mid === 'all' ? QBank.questions.length : QBank.countByModule()[mid];
      return '<button class="chip' + (F.module === mid ? ' active' : '') + '" type="button" data-fmod="' + mid + '">' +
        (m ? UI.esc(m.short) : '全部') + '<span class="count">' + n + '</span></button>';
    }).join('');

    const html =
      '<div class="container view">' +
      '<div class="page-head"><div class="eyebrow">Question Bank</div><h1 class="page-title">题库浏览</h1>' +
      '<p class="page-sub">' + QBank.questions.length + ' 道题全部标注法规与标准出处。支持按板块、题型、难度和作答状态筛选，点击任意题目查看答案与解析。</p></div>' +
      '<div class="bank-toolbar">' +
      '<div class="toolbar-row">' +
      '<div class="search-box">' + UI.icon('search') + '<input class="input" id="bankSearch" type="search" placeholder="搜索题干、选项或标签，如：噎食 / 第十五条 / 失能" value=""></div>' +
      selectHtml('bankType', TYPE_OPTIONS, 'all') +
      selectHtml('bankDiff', DIFF_OPTIONS, 'all') +
      selectHtml('bankStatus', STATUS_OPTIONS, F.status) +
      selectHtml('bankSort', SORT_OPTIONS, 'default') +
      '<button class="chip" type="button" id="bulkToggle">' + UI.icon('check') + '批量管理</button>' +
      '<button class="chip" type="button" id="saveViewBtn">' + UI.icon('save') + '保存视图</button>' +
      '</div>' +
      '<div class="filter-chips" id="bankModChips">' + moduleChips() + '</div>' +
      '<div class="views-bar" id="viewsBar"></div>' +
      '<div class="bank-meta"><span id="bankMeta"></span>' +
      '<label class="row" id="selectAllLabel" style="gap:6px;font-size:var(--text-xs);cursor:pointer" hidden><input class="cb" type="checkbox" id="selectAll">全选当前结果</label></div>' +
      '</div>' +
      '<div class="q-list" id="bankList"></div>' +
      '<div id="bulkBarWrap"></div>' +
      '</div>';

    function renderViewsBar() {
      const bar = document.getElementById('viewsBar');
      if (!bar) return;
      const views = Store.state.views;
      if (!views.length) {
        bar.innerHTML = '<span class="views-label">筛选视图</span><span class="muted" style="font-size:var(--text-xs)">调好筛选后点「保存视图」，下次一键还原。</span>';
        return;
      }
      bar.innerHTML = '<span class="views-label">筛选视图</span>' + views.map((v, i) =>
        '<span class="view-chip" draggable="true" data-view="' + v.id + '" data-vi="' + i + '" title="点击应用，拖动排序">' +
        UI.esc(v.name) + '<button class="x" type="button" data-view-del="' + v.id + '" aria-label="删除视图">×</button></span>').join('');

      let dragFrom = -1;
      bar.querySelectorAll('[data-view]').forEach((chip) => {
        chip.addEventListener('click', (e) => {
          if (e.target.closest('[data-view-del]')) return;
          const v = Store.state.views.find((x) => x.id === chip.getAttribute('data-view'));
          if (!v) return;
          Object.assign(F, { q: '', module: 'all', type: 'all', diff: 'all', status: 'all', sort: 'default' }, v.filters, { sort: v.sort });
          const search = document.getElementById('bankSearch');
          if (search) search.value = F.q || '';
          document.getElementById('bankType').value = F.type;
          document.getElementById('bankDiff').value = F.diff;
          document.getElementById('bankStatus').value = F.status;
          document.getElementById('bankSort').value = F.sort;
          renderChips();
          renderList();
          Router.refreshBadges();
        });
        chip.addEventListener('dragstart', (e) => {
          dragFrom = Number(chip.getAttribute('data-vi'));
          chip.classList.add('dragging');
          e.dataTransfer.effectAllowed = 'move';
        });
        chip.addEventListener('dragend', () => chip.classList.remove('dragging'));
        chip.addEventListener('dragover', (e) => e.preventDefault());
        chip.addEventListener('drop', (e) => {
          e.preventDefault();
          const to = Number(chip.getAttribute('data-vi'));
          Store.reorderView(dragFrom, to);
          renderViewsBar();
        });
      });
      bar.querySelectorAll('[data-view-del]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.getAttribute('data-view-del');
          const idx = Store.state.views.findIndex((v) => v.id === id);
          const removed = Store.removeView(id);
          if (removed) {
            renderViewsBar();
            UI.toast('已删除视图「' + UI.esc(removed.name) + '」', {
              action: {
                label: '撤销', onClick: () => { Store.state.views.splice(idx, 0, removed); Store.save(); renderViewsBar(); },
              },
            });
          }
        });
      });
    }

    function renderChips() {
      const box = document.getElementById('bankModChips');
      if (box) box.innerHTML = moduleChips();
      box.querySelectorAll('[data-fmod]').forEach((b) => b.addEventListener('click', () => {
        F.module = b.getAttribute('data-fmod');
        renderChips();
        renderList();
      }));
    }

    function currentItems() {
      let items = QBank.filterQuestions({ module: F.module, type: F.type, diff: F.diff, status: F.status, keyword: F.q });
      if (F.sort === 'difficulty') items = items.slice().sort((a, b) => a.difficulty - b.difficulty);
      else if (F.sort === 'wrongfirst') {
        items = items.slice().sort((a, b) => {
          const wa = Store.state.wrong.includes(a.id) ? 0 : 1;
          const wb = Store.state.wrong.includes(b.id) ? 0 : 1;
          return wa - wb || a.difficulty - b.difficulty;
        });
      }
      return items;
    }

    function renderList() {
      visible = currentItems();
      const list = document.getElementById('bankList');
      const meta = document.getElementById('bankMeta');
      const st = QBank.overall();
      if (meta) meta.textContent = '当前 ' + visible.length + ' 题 · 题库共 ' + st.total + ' 题 · 已练 ' + st.seen + ' · 总正确率 ' + (st.accuracy == null ? '—' : st.accuracy + '%');
      if (!visible.length) {
        list.innerHTML = UI.empty('search', '没有符合条件的题目', '换个关键词或放宽筛选条件试试。',
          '<button class="btn btn-secondary btn-sm" type="button" id="resetFilter">清空筛选</button>');
        const r = document.getElementById('resetFilter');
        if (r) r.addEventListener('click', () => {
          Object.assign(F, { q: '', module: 'all', type: 'all', diff: 'all', status: 'all', sort: 'default' });
          document.getElementById('bankSearch').value = '';
          document.getElementById('bankType').value = 'all';
          document.getElementById('bankDiff').value = 'all';
          document.getElementById('bankStatus').value = 'all';
          document.getElementById('bankSort').value = 'default';
          renderChips();
          renderList();
        });
      } else {
        list.innerHTML = visible.map((q) => rowHtml(q, { bulk, selected: selected.has(q.id) })).join('');
      }
      renderBulkBar();
      syncSelectAll();
    }

    function syncSelectAll() {
      const cb = document.getElementById('selectAll');
      if (!cb) return;
      const label = document.getElementById('selectAllLabel');
      if (label) label.hidden = !bulk;
      const total = visible.length;
      const chosen = visible.filter((q) => selected.has(q.id)).length;
      cb.checked = total > 0 && chosen === total;
      cb.indeterminate = chosen > 0 && chosen < total;
      cb.disabled = !bulk || total === 0;
    }

    function renderBulkBar() {
      const wrap = document.getElementById('bulkBarWrap');
      if (!wrap) return;
      if (!bulk || selected.size === 0) { wrap.innerHTML = ''; return; }
      wrap.innerHTML = '<div class="bulk-bar"><span class="count">已选 ' + selected.size + ' 题</span>' +
        '<button class="btn btn-sm" type="button" data-bulk="fav">收藏</button>' +
        '<button class="btn btn-sm" type="button" data-bulk="basket">加入组卷篮</button>' +
        '<button class="btn btn-sm" type="button" data-bulk="unwrong">移出错题本</button>' +
        '<button class="btn btn-sm" type="button" data-bulk="practice">开始练习</button>' +
        '<button class="btn btn-sm" type="button" data-bulk="none">取消选择</button></div>';
      wrap.querySelectorAll('[data-bulk]').forEach((b) => b.addEventListener('click', () => {
        const act = b.getAttribute('data-bulk');
        if (act === 'fav') {
          let n = 0;
          selected.forEach((id) => { if (!Store.state.fav.includes(id)) { Store.toggleFav(id); n++; } });
          UI.toast('已收藏 ' + n + ' 题');
        }
        if (act === 'basket') {
          const n = Store.addBasket(Array.from(selected));
          UI.toast('已加入组卷篮 ' + n + ' 题');
        }
        if (act === 'unwrong') {
          const ids = Array.from(selected).filter((id) => Store.state.wrong.includes(id));
          ids.forEach((id) => Store.removeWrong(id, true));
          Store.save();
          UI.toast(ids.length ? '已移出 ' + ids.length + ' 道错题' : '所选题目不在错题本中', {
            action: ids.length ? { label: '撤销', onClick: () => { ids.forEach((id) => Store.addWrong(id)); Router.refreshBadges(); Router.render(); } } : undefined,
          });
        }
        if (act === 'practice') {
          const ids = visible.filter((q) => selected.has(q.id)).map((q) => q.id);
          Quiz.startCustom(ids, { title: '批量练习' });
          return;
        }
        if (act === 'none') { selected.clear(); }
        Router.refreshBadges();
        renderList();
      }));
    }

    return {
      html,
      mount(root) {
        const search = root.querySelector('#bankSearch');
        const onSearch = UI.debounce(() => { F.q = search.value; renderList(); }, 160);
        search.addEventListener('input', onSearch);
        root.querySelector('#bankType').addEventListener('change', (e) => { F.type = e.target.value; renderList(); });
        root.querySelector('#bankDiff').addEventListener('change', (e) => { F.diff = e.target.value; renderList(); });
        root.querySelector('#bankStatus').addEventListener('change', (e) => { F.status = e.target.value; renderList(); });
        root.querySelector('#bankSort').addEventListener('change', (e) => { F.sort = e.target.value; renderList(); });

        root.querySelector('#bulkToggle').addEventListener('click', (e) => {
          bulk = !bulk;
          e.currentTarget.classList.toggle('active', bulk);
          e.currentTarget.innerHTML = (bulk ? UI.icon('x') + '退出批量' : UI.icon('check') + '批量管理');
          if (!bulk) selected.clear();
          renderList();
        });

        root.querySelector('#saveViewBtn').addEventListener('click', () => {
          UI.modal({
            title: '保存当前筛选视图',
            body: '<p style="margin-bottom:10px">给这组筛选条件起个名字，之后可一键还原。</p><input class="input" style="width:100%" maxlength="20" placeholder="例如：法规·未做">',
            confirmText: '保存',
            onConfirm: (name) => {
              const n = String(name || '').trim();
              if (!n) { UI.toast('请填写视图名称', { type: 'bad' }); return; }
              Store.addView(n, { q: F.q, module: F.module, type: F.type, diff: F.diff, status: F.status }, F.sort);
              renderViewsBar();
              UI.toast('视图已保存');
            },
          });
        });

        root.querySelector('#selectAll').addEventListener('change', (e) => {
          if (e.target.checked) visible.forEach((q) => selected.add(q.id));
          else visible.forEach((q) => selected.delete(q.id));
          renderList();
        });

        root.querySelector('#bankList').addEventListener('click', (e) => {
          const favBtn = e.target.closest('[data-fav]');
          if (favBtn) {
            const id = favBtn.getAttribute('data-fav');
            const on = Store.toggleFav(id);
            favBtn.classList.toggle('on', on);
            UI.toast(on ? '已收藏本题' : '已取消收藏');
            Router.refreshBadges();
            return;
          }
          const cb = e.target.closest('[data-check]');
          if (cb) {
            const id = cb.getAttribute('data-check');
            if (cb.checked) selected.add(id); else selected.delete(id);
            cb.closest('.q-row').classList.toggle('selected', cb.checked);
            renderBulkBar();
            syncSelectAll();
            return;
          }
          const row = e.target.closest('[data-qid]');
          if (row) openQuestionDrawer(row.getAttribute('data-qid'));
        });

        renderChips();
        renderViewsBar();
        renderList();
      },
    };
  }

  /* ---------- 错题本 / 收藏 ---------- */
  function listRoute(kind) {
    const isWrong = kind === 'wrong';
    const F = { q: '', module: 'all', type: 'all' };
    let bulk = false;
    const selected = new Set();
    let visible = [];

    function baseIds() {
      return (isWrong ? Store.state.wrong : Store.state.fav).slice();
    }

    function items() {
      const ids = baseIds();
      return QBank.filterQuestions({ module: F.module, type: F.type, keyword: F.q }).filter((q) => ids.includes(q.id));
    }

    const html =
      '<div class="container view">' +
      '<div class="page-head"><div class="eyebrow">' + (isWrong ? 'Mistakes' : 'Favorites') + '</div>' +
      '<h1 class="page-title">' + (isWrong ? '错题本' : '收藏夹') + '</h1>' +
      '<p class="page-sub">' + (isWrong
        ? '答错的题会自动进来，答对一次后自动移除。先把错题吃透，再回题库按板块排查薄弱点。'
        : '把易错、易混的题收在一起，考前集中过一遍。') + '</p>' +
      '<div class="page-actions">' +
      (isWrong ? '<button class="btn btn-primary" type="button" id="practiceWrong">' + UI.icon('play') + '开始重练错题</button>' : '') +
      '<a class="btn btn-secondary" href="#/bank">去题库挑题</a>' +
      '</div></div>' +
      '<div class="bank-toolbar"><div class="toolbar-row">' +
      '<div class="search-box">' + UI.icon('search') + '<input class="input" id="listSearch" type="search" placeholder="搜索题目"></div>' +
      '<div class="filter-chips" id="listModChips"></div>' +
      selectHtml('listType', TYPE_OPTIONS, 'all') +
      '<button class="chip" type="button" id="listBulkToggle">' + UI.icon('check') + '批量管理</button>' +
      '</div><div class="bank-meta"><span id="listMeta"></span></div></div>' +
      '<div class="q-list" id="listRows"></div>' +
      '<div id="listBulkWrap"></div>' +
      '</div>';

    const chips = () => ['all'].concat(QBank.modules.map((m) => m.id)).map((mid) => {
      const m = mid === 'all' ? null : QBank.moduleOf(mid);
      return '<button class="chip' + (F.module === mid ? ' active' : '') + '" type="button" data-lmod="' + mid + '">' + (m ? UI.esc(m.short) : '全部') + '</button>';
    }).join('');

    function render() {
      visible = items();
      const rows = document.getElementById('listRows');
      const meta = document.getElementById('listMeta');
      if (meta) meta.textContent = '共 ' + visible.length + ' 题' + (bulk ? ' · 已选 ' + selected.size + ' 题' : '');
      if (!visible.length) {
        rows.innerHTML = UI.empty(isWrong ? 'check' : 'star',
          isWrong ? '错题本空空如也' : '收藏夹还是空的',
          isWrong ? '去练习几组题，答错的会自动收进这里。' : '在题库或答题页点星标即可收藏。',
          '<a class="btn btn-primary btn-sm" href="#/practice">去刷题</a>');
      } else {
        rows.innerHTML = visible.map((q) => rowHtml(q, { bulk, selected: selected.has(q.id) })).join('');
      }
      renderBulk();
    }

    function renderBulk() {
      const wrap = document.getElementById('listBulkWrap');
      if (!wrap) return;
      if (!bulk || !selected.size) { wrap.innerHTML = ''; return; }
      wrap.innerHTML = '<div class="bulk-bar"><span class="count">已选 ' + selected.size + ' 题</span>' +
        '<button class="btn btn-sm" type="button" data-lb="practice">开始练习</button>' +
        '<button class="btn btn-sm" type="button" data-lb="basket">加入组卷篮</button>' +
        (isWrong ? '<button class="btn btn-sm" type="button" data-lb="remove">移出错题本</button>' : '<button class="btn btn-sm" type="button" data-lb="unfav">取消收藏</button>') +
        '<button class="btn btn-sm" type="button" data-lb="none">取消选择</button></div>';
      wrap.querySelectorAll('[data-lb]').forEach((b) => b.addEventListener('click', () => {
        const act = b.getAttribute('data-lb');
        const ids = Array.from(selected);
        if (act === 'practice') { Quiz.startCustom(visible.filter((q) => selected.has(q.id)).map((q) => q.id), { title: isWrong ? '错题重练' : '收藏练习' }); return; }
        if (act === 'basket') { const n = Store.addBasket(ids); UI.toast('已加入组卷篮 ' + n + ' 题'); }
        if (act === 'remove') {
          ids.forEach((id) => Store.removeWrong(id, true));
          Store.save();
          UI.toast('已移出 ' + ids.length + ' 道错题', {
            action: { label: '撤销', onClick: () => { ids.forEach((id) => Store.addWrong(id)); Router.refreshBadges(); Router.render(); } },
          });
        }
        if (act === 'unfav') {
          ids.forEach((id) => { if (Store.state.fav.includes(id)) Store.toggleFav(id); });
          UI.toast('已取消收藏 ' + ids.length + ' 题');
        }
        if (act === 'none') selected.clear();
        Router.refreshBadges();
        render();
        const all = document.getElementById('listMeta');
        if (all) all.textContent = '共 ' + visible.length + ' 题';
      }));
    }

    return {
      html,
      mount(root) {
        const search = root.querySelector('#listSearch');
        search.addEventListener('input', UI.debounce(() => { F.q = search.value; render(); }, 160));
        root.querySelector('#listType').addEventListener('change', (e) => { F.type = e.target.value; render(); });
        root.querySelector('#listModChips').addEventListener('click', (e) => {
          const b = e.target.closest('[data-lmod]');
          if (!b) return;
          F.module = b.getAttribute('data-lmod');
          root.querySelector('#listModChips').innerHTML = chips();
          render();
        });
        const toggleBtn = root.querySelector('#listBulkToggle');
        toggleBtn.addEventListener('click', () => {
          bulk = !bulk;
          selected.clear();
          toggleBtn.classList.toggle('active', bulk);
          toggleBtn.innerHTML = bulk ? UI.icon('x') + '退出批量' : UI.icon('check') + '批量管理';
          render();
        });
        const practiceAll = root.querySelector('#practiceWrong');
        if (practiceAll) practiceAll.addEventListener('click', () => {
          const ids = items().map((q) => q.id);
          if (!ids.length) { UI.toast('错题本是空的', { type: 'bad' }); return; }
          Quiz.startCustom(ids, { title: '错题重练' });
        });
        root.querySelector('#listRows').addEventListener('click', (e) => {
          const favBtn = e.target.closest('[data-fav]');
          if (favBtn) {
            const id = favBtn.getAttribute('data-fav');
            const on = Store.toggleFav(id);
            favBtn.classList.toggle('on', on);
            UI.toast(on ? '已收藏本题' : '已取消收藏');
            Router.refreshBadges();
            if (!isWrong && !on) render();
            return;
          }
          const cb = e.target.closest('[data-check]');
          if (cb) {
            const id = cb.getAttribute('data-check');
            if (cb.checked) selected.add(id); else selected.delete(id);
            renderBulk();
            const meta = document.getElementById('listMeta');
            if (meta) meta.textContent = '共 ' + visible.length + ' 题' + (selected.size ? ' · 已选 ' + selected.size + ' 题' : '');
            return;
          }
          const row = e.target.closest('[data-qid]');
          if (row) openQuestionDrawer(row.getAttribute('data-qid'));
        });
        render();
      },
    };
  }

  /* ---------- 组卷篮 ---------- */
  function basketRoute() {
    const html =
      '<div class="container view">' +
      '<div class="page-head"><div class="eyebrow">Basket</div><h1 class="page-title">组卷篮</h1>' +
      '<p class="page-sub">从题库、答题页加入的题目会汇总在这里。拖动左侧手柄调整顺序，按当前顺序开始练习。</p></div>' +
      '<div class="basket-toolbar" id="basketBar"></div>' +
      '<div class="basket-list" id="basketList"></div>' +
      '</div>';

    return {
      html,
      mount(root) {
        let dragFrom = -1;
        const bar = root.querySelector('#basketBar');
        const list = root.querySelector('#basketList');

        function render() {
          const ids = Store.state.basket;
          if (!ids.length) {
            bar.innerHTML = '';
            list.innerHTML = UI.empty('layers', '组卷篮是空的', '在题库列表、题目详情或答题页点击「加入组卷篮」，把想练的题攒成一套。',
              '<div class="row" style="justify-content:center"><a class="btn btn-primary" href="#/bank">去题库挑题</a><a class="btn btn-secondary" href="#/practice">直接刷题</a></div>');
            return;
          }
          bar.innerHTML =
            '<button class="btn btn-primary" type="button" id="startBasket">' + UI.icon('play') + '开始练习（' + ids.length + ' 题）</button>' +
            '<button class="btn btn-danger-ghost" type="button" id="clearBasket">' + UI.icon('trash') + '清空</button>' +
            '<span class="muted" style="font-size:var(--text-xs)">拖动题目可调整作答顺序</span>';
          bar.querySelector('#startBasket').addEventListener('click', () => {
            Quiz.startCustom(ids.slice(), { title: '组卷篮练习' });
          });
          bar.querySelector('#clearBasket').addEventListener('click', () => {
            UI.modal({
              title: '清空组卷篮？', body: '共 ' + ids.length + ' 道题将从组卷篮移除。', confirmText: '清空', danger: true,
              onConfirm: () => {
                const snap = Store.clearBasket();
                Router.refreshBadges();
                render();
                UI.toast('组卷篮已清空', {
                  action: { label: '撤销', onClick: () => { Store.restoreBasket(snap); Router.refreshBadges(); Router.render(); } },
                });
              },
            });
          });

          list.innerHTML = ids.map((id, i) => {
            const q = QBank.byId[id];
            if (!q) return '';
            const fav = Store.state.fav.includes(id);
            return '<div class="basket-item" draggable="true" data-bi="' + i + '" data-qid="' + q.id + '">' +
              '<span class="drag-handle" title="拖动排序">' + UI.icon('grip') + '</span>' +
              '<span class="ord">' + String(i + 1).padStart(2, '0') + '</span>' +
              '<div class="body"><div class="stem">' + UI.esc(q.stem) + '</div>' +
              '<div class="meta">' + UI.moduleTag(q.module) + '<span class="tag tag-outline">' + QBank.typeShort(q.type) + '</span>' + UI.diffDots(q.difficulty) + '</div></div>' +
              '<button class="star-btn' + (fav ? ' on' : '') + '" type="button" data-bfav="' + q.id + '" aria-label="收藏">' + UI.icon('star') + '</button>' +
              '<button class="star-btn" type="button" data-bremove="' + q.id + '" aria-label="移出" title="移出组卷篮">' + UI.icon('close') + '</button>' +
              '</div>';
          }).join('');

          list.querySelectorAll('.basket-item').forEach((item) => {
            item.addEventListener('dragstart', (e) => {
              dragFrom = Number(item.getAttribute('data-bi'));
              item.classList.add('dragging');
              e.dataTransfer.effectAllowed = 'move';
            });
            item.addEventListener('dragend', () => item.classList.remove('dragging'));
            item.addEventListener('dragover', (e) => e.preventDefault());
            item.addEventListener('drop', (e) => {
              e.preventDefault();
              const to = Number(item.getAttribute('data-bi'));
              Store.reorderBasket(dragFrom, to);
              render();
            });
          });

          list.querySelectorAll('[data-bremove]').forEach((b) => b.addEventListener('click', () => {
            const id = b.getAttribute('data-bremove');
            const removed = Store.removeBasket(id);
            if (removed) {
              Router.refreshBadges();
              render();
              UI.toast('已移出组卷篮', {
                action: { label: '撤销', onClick: () => { Store.state.basket.push(id); Store.save(); Router.refreshBadges(); render(); } },
              });
            }
          }));
          list.querySelectorAll('[data-bfav]').forEach((b) => b.addEventListener('click', () => {
            const on = Store.toggleFav(b.getAttribute('data-bfav'));
            b.classList.toggle('on', on);
            UI.toast(on ? '已收藏本题' : '已取消收藏');
          }));
        }
        render();
      },
    };
  }

  window.Bank = {
    bankRoute,
    wrongRoute: () => listRoute('wrong'),
    favRoute: () => listRoute('fav'),
    basketRoute,
    openQuestionDrawer,
  };
})();
