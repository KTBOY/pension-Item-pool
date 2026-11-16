/* 松鹤题库 · 路由 */
(function () {
  'use strict';

  const routes = {};
  let currentPath = '/';

  function parse() {
    let hash = location.hash || '#/';
    if (!hash.startsWith('#')) hash = '#' + hash;
    const raw = hash.slice(1) || '/';
    const qi = raw.indexOf('?');
    const path = (qi >= 0 ? raw.slice(0, qi) : raw) || '/';
    const params = {};
    if (qi >= 0) {
      new URLSearchParams(raw.slice(qi + 1)).forEach((v, k) => { params[k] = v; });
    }
    return { path, params };
  }

  function register(path, handler) {
    routes[path] = handler;
  }

  function go(path) {
    if (location.hash === '#' + path) render();
    else location.hash = '#' + path;
  }

  function refreshBadges() {
    const wrongBadge = document.getElementById('wrongBadge');
    const basketBadge = document.getElementById('basketBadge');
    const w = Store.state.wrong.length;
    const b = Store.state.basket.length;
    if (wrongBadge) {
      wrongBadge.textContent = w > 99 ? '99+' : String(w);
      wrongBadge.hidden = w === 0;
    }
    if (basketBadge) {
      basketBadge.textContent = b > 99 ? '99+' : String(b);
      basketBadge.hidden = b === 0;
    }
  }

  function setActive(path) {
    document.querySelectorAll('#nav a').forEach((a) => {
      const r = a.getAttribute('data-route');
      const active = r === '/' ? path === '/' : (path === r || path.startsWith(r + '/'));
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function render() {
    const { path, params } = parse();
    const handler = routes[path] || routes['*'];
    if (!handler) return;
    const main = document.getElementById('main');
    UI.closeDrawer(true);
    UI.closeModal();
    let res;
    try {
      res = handler(params) || '';
    } catch (err) {
      console.error(err);
      res = '<div class="container"><div class="callout mt-16">页面渲染出错：' + UI.esc(err.message) + '</div></div>';
    }
    const html = typeof res === 'string' ? res : (res.html || '');
    main.innerHTML = html;
    if (typeof res === 'object' && res.mount) {
      try { res.mount(main); } catch (err) { console.error(err); }
    }
    window.scrollTo(0, 0);
    setActive(path);
    refreshBadges();
    currentPath = path;
    document.dispatchEvent(new CustomEvent('route:rendered', { detail: { path } }));
  }

  window.addEventListener('hashchange', render);

  window.Router = {
    register,
    go,
    render,
    parse,
    refreshBadges,
    get current() { return currentPath; },
  };
})();
