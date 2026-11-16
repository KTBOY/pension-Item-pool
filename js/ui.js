/* 松鹤题库 · 通用 UI 组件 */
(function () {
  'use strict';

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC_MAP[c]);
  }

  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    star: '<path d="M12 3.6l2.5 5.1 5.6.8-4 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-4 5.6-.8z"/>',
    check: '<path d="M4.5 12.5l5 5 10-11"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-1.6 3.5L16 11H5"/>',
    book: '<path d="M4 19.2A2.2 2.2 0 0 1 6.2 17H20"/><path d="M6.2 2H20v20H6.2A2.2 2.2 0 0 1 4 19.8V4.2A2.2 2.2 0 0 1 6.2 2z"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    chart: '<path d="M4 3v17h17"/><path d="M8 16v-4M12.5 16V7.5M17 16v-6.5"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.2 2.2"/><path d="M9.5 2.5h5"/>',
    layers: '<path d="M12 3 3.5 7.5 12 12l8.5-4.5z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5"/><path d="m3.5 17 8.5 4.5 8.5-4.5"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M6.5 7l1 13h9l1-13"/><path d="M10 11v5.5M14 11v5.5"/>',
    download: '<path d="M12 3v11"/><path d="m7.5 10 4.5 4.5L16.5 10"/><path d="M4.5 20.5h15"/>',
    info: '<circle cx="12" cy="12" r="8.7"/><path d="M12 10.5V17"/><circle cx="12" cy="7.6" r="0.6" fill="currentColor" stroke="none"/>',
    alert: '<path d="M12 3.5 21 19H3z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.8" r="0.55" fill="currentColor" stroke="none"/>',
    arrowRight: '<path d="M4 12h15"/><path d="m13.5 6.5 5.5 5.5-5.5 5.5"/>',
    chevronLeft: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
    chevronRight: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
    chevronDown: '<path d="m5.5 9.5 6.5 6.5 6.5-6.5"/>',
    play: '<path d="M7 5.5v13l11-6.5z"/>',
    rotate: '<path d="M20 11a8 8 0 1 0-2.4 6.6"/><path d="M20 4.5V11h-6.5"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="0.8" fill="currentColor" stroke="none"/>',
    flame: '<path d="M12 21c-4 0-6.5-2.6-6.5-6 0-2.6 1.5-4.4 3-6.2 1-1.2 2-2.6 2.4-4.3 2.6 1.6 3.4 3.4 3.2 5.3 1-.6 1.7-1.6 2-2.9 1.6 1.7 2.4 3.8 2.4 6.1 0 4.4-2.5 8-6.5 8z"/>',
    grip: '<circle cx="9" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.2" fill="currentColor" stroke="none"/>',
    leaf: '<path d="M12 21c0-6.5 3.4-10.6 8.8-11.6C20.6 15.7 17.3 19.8 12 21z"/><path d="M12 21c0-6.5-3.4-10.6-8.8-11.6C3.4 15.7 6.7 19.8 12 21z"/><path d="M12 21v-6"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
    save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3"/><path d="M8 13h8v8H8z"/>',
  };

  function icon(name, cls) {
    const body = ICONS[name] || ICONS.info;
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  function diffDots(d) {
    let out = '<span class="difficulty" data-d="' + d + '" title="难度：' + QBank.difficultyLabel(d) + '">';
    for (let i = 1; i <= 3; i++) out += '<i class="' + (i <= d ? 'on' : '') + '"></i>';
    return out + '</span>';
  }

  function moduleTag(mid) {
    const m = QBank.moduleOf(mid);
    return '<span class="tag tag-' + m.id + '">' + esc(m.short) + '</span>';
  }

  function fmtDuration(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function fmtDate(ts) {
    const d = new Date(ts);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function pct(a, b) {
    if (!b) return 0;
    return Math.round((a / b) * 100);
  }

  /* ---------- Toast ---------- */
  function toast(msg, opts) {
    const o = opts || {};
    const root = document.getElementById('toastRoot');
    const el = document.createElement('div');
    el.className = 'toast' + (o.type ? ' ' + o.type : '');
    el.innerHTML = '<span class="msg">' + msg + '</span>' + (o.action ? '<button class="action" type="button">' + esc(o.action.label) + '</button>' : '');
    root.appendChild(el);
    let removed = false;
    const remove = () => {
      if (removed) return;
      removed = true;
      el.classList.add('out');
      setTimeout(() => el.remove(), 250);
    };
    if (o.action) {
      el.querySelector('.action').addEventListener('click', () => {
        try { o.action.onClick && o.action.onClick(); } finally { remove(); }
      });
    }
    setTimeout(remove, o.duration || 3000);
    return { remove, el };
  }

  /* ---------- Modal ---------- */
  let modalCloser = null;
  function modal(opts) {
    closeModal();
    const root = document.getElementById('modalRoot');
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mTitle">' +
      '<h3 id="mTitle">' + esc(opts.title || '') + '</h3>' +
      '<div class="m-body">' + (opts.body || '') + '</div>' +
      '<div class="m-actions">' +
      (opts.cancelText === null ? '' : '<button class="btn btn-ghost" data-m="cancel" type="button">' + esc(opts.cancelText || '取消') + '</button>') +
      '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-m="ok" type="button">' + esc(opts.confirmText || '确定') + '</button>' +
      '</div></div>';
    if (opts.danger) overlay.querySelector('[data-m="ok"]').style.background = 'var(--bad)';
    root.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('show'));
    document.body.style.overflow = 'hidden';

    const close = (confirmed) => {
      overlay.classList.remove('show');
      setTimeout(() => { overlay.remove(); }, 240);
      document.body.style.overflow = '';
      modalCloser = null;
      if (confirmed) {
        const val = overlay.querySelector('input');
        opts.onConfirm && opts.onConfirm(val ? val.value : true);
      } else {
        opts.onCancel && opts.onCancel();
      }
    };
    modalCloser = close;
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close(false);
    });
    overlay.querySelector('[data-m="cancel"]').addEventListener('click', () => close(false));
    overlay.querySelector('[data-m="ok"]').addEventListener('click', () => close(true));
    const input = overlay.querySelector('input');
    if (input) setTimeout(() => { input.focus(); input.select(); }, 60);
    else overlay.querySelector('[data-m="ok"]').focus();
    overlay.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && input) { e.preventDefault(); close(true); }
    });
    return { close };
  }

  function closeModal() {
    if (modalCloser) modalCloser(false);
  }

  /* ---------- Drawer ---------- */
  let drawerEls = null;
  function drawer(opts) {
    closeDrawer(true);
    const root = document.getElementById('drawerRoot');
    const overlay = document.createElement('div');
    overlay.className = 'drawer-overlay';
    const panel = document.createElement('aside');
    panel.className = 'drawer';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', opts.title || '详情');
    panel.innerHTML =
      '<div class="drawer-head"><span class="t">' + esc(opts.title || '详情') + '</span>' +
      '<button class="drawer-close" type="button" aria-label="关闭">' + icon('close') + '</button></div>' +
      '<div class="drawer-body">' + (opts.body || '') + '</div>' +
      (opts.foot ? '<div class="drawer-foot">' + opts.foot + '</div>' : '');
    root.appendChild(overlay);
    root.appendChild(panel);
    requestAnimationFrame(() => { overlay.classList.add('show'); panel.classList.add('show'); });
    document.body.style.overflow = 'hidden';

    const close = () => {
      overlay.classList.remove('show');
      panel.classList.remove('show');
      setTimeout(() => { overlay.remove(); panel.remove(); }, 230);
      document.body.style.overflow = '';
      drawerEls = null;
      opts.onClose && opts.onClose();
    };
    drawerEls = { overlay, panel, close, opts };
    overlay.addEventListener('click', close);
    panel.querySelector('.drawer-close').addEventListener('click', close);
    if (opts.onMount) opts.onMount(panel);
    setTimeout(() => panel.querySelector('.drawer-close').focus(), 50);
    return { close, panel };
  }

  function closeDrawer(silent) {
    if (drawerEls) {
      if (silent) {
        drawerEls.overlay.remove();
        drawerEls.panel.remove();
        document.body.style.overflow = '';
        drawerEls = null;
      } else {
        drawerEls.close();
      }
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modalCloser) closeModal();
      else if (drawerEls) closeDrawer();
    }
  });

  /* ---------- 静态题目视图 ---------- */
  function questionView(q, picked, opts) {
    const o = opts || {};
    const chosen = Array.isArray(picked) ? picked : [];
    const show = o.showAnswer !== false;
    const letters = 'ABCDEFGH';
    let optionsHtml = '';
    q.options.forEach((text, i) => {
      let cls = 'opt-view-item';
      const isCorrect = q.answer.includes(i);
      const isChosen = chosen.includes(i);
      if (show) {
        if (isCorrect) cls += ' correct';
        else if (isChosen) cls += ' chosen-bad';
      } else if (isChosen) cls += ' correct';
      optionsHtml += '<div class="' + cls + '"><span class="k">' + (q.type === 'judge' ? (i === 0 ? '✓' : '✕') : letters[i]) + '</span><span>' + esc(text) + '</span></div>';
    });

    const src = QBank.sourceOf(q);
    const ans = q.answer.map((i) => q.type === 'judge' ? (i === 0 ? '正确' : '错误') : letters[i]).join('、');

    return (
      '<div class="q-head">' +
        moduleTag(q.module) +
        '<span class="tag tag-outline">' + QBank.typeLabel(q.type) + '</span>' +
        diffDots(q.difficulty) +
        (o.extraTag || '') +
      '</div>' +
      '<p class="q-stem">' + esc(q.stem) + '</p>' +
      '<div class="opt-view">' + optionsHtml + '</div>' +
      (show
        ? '<div class="explain-box"><b>答案：' + ans + '</b><br>' + esc(q.explain || '') +
          (src.title ? '<div class="source-chip">' + icon('book') + '<span>依据：' + esc(src.title) + (q.clause ? ' · ' + esc(q.clause) : '') + (src.url ? '' : '') + '</span></div>' : '') +
          (src.url ? '<div class="source-chip" style="border-style:solid">' + icon('layers') + '<a href="' + esc(src.url) + '" target="_blank" rel="noopener">查看原文 ↗</a></div>' : '') +
          '</div>'
        : '') +
      (q.tags && q.tags.length ? '<div class="row mt-12">' + q.tags.map((t) => '<span class="tag">' + esc(t) + '</span>').join('') + '</div>' : '')
    );
  }

  /* ---------- 环形进度 ---------- */
  function ring(pctVal, size, opts) {
    const o = opts || {};
    const s = size || 168;
    const stroke = o.stroke || 10;
    const r = (s - stroke) / 2;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, pctVal || 0));
    const offset = c * (1 - clamped / 100);
    return (
      '<div class="score-ring" style="width:' + s + 'px;height:' + s + 'px">' +
      '<svg viewBox="0 0 ' + s + ' ' + s + '">' +
      '<circle class="bg" cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" fill="none" stroke-width="' + stroke + '"/>' +
      '<circle class="fg ' + (o.fail ? 'fail' : '') + '" cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" fill="none" stroke-width="' + stroke + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"/>' +
      '</svg>' +
      '<div class="score-center"><span class="num">' + Math.round(clamped) + '</span><span class="den">' + esc(o.caption || '') + '</span></div>' +
      '</div>'
    );
  }

  function empty(iconName, title, desc, actionsHtml) {
    return '<div class="empty"><div class="art">' + icon(iconName) + '</div><h3>' + esc(title) + '</h3><p>' + esc(desc) + '</p>' + (actionsHtml || '') + '</div>';
  }

  function debounce(fn, ms) {
    let t = null;
    return function (...args) {
      if (t) clearTimeout(t);
      t = setTimeout(() => { t = null; fn.apply(this, args); }, ms);
    };
  }

  window.UI = {
    esc,
    icon,
    diffDots,
    moduleTag,
    fmtDuration,
    fmtDate,
    pct,
    toast,
    modal,
    closeModal,
    drawer,
    closeDrawer,
    questionView,
    ring,
    empty,
    debounce,
    letters: 'ABCDEFGH',
  };
})();
