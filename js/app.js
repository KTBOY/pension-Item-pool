/* 松鹤题库 · 应用入口 */
(function () {
  'use strict';

  function applySettings() {
    const s = Store.state.settings;
    document.documentElement.setAttribute('data-font', s.font || 'md');
    document.documentElement.setAttribute('data-motion', s.motion === false ? 'off' : 'on');
  }

  applySettings();

  Router.register('/', Views.homeRoute);
  Router.register('/guide', Views.guideRoute);
  Router.register('/bank', Bank.bankRoute);
  Router.register('/practice', Quiz.practiceSetupRoute);
  Router.register('/exam', Quiz.examSetupRoute);
  Router.register('/stats', Views.statsRoute);
  Router.register('/wrong', Bank.wrongRoute);
  Router.register('/fav', Bank.favRoute);
  Router.register('/basket', Bank.basketRoute);
  Router.register('/session', Quiz.sessionRoute);
  Router.register('/result', Quiz.resultRoute);
  Router.register('*', function () {
    return '<div class="container view">' + UI.empty('search', '页面不存在', '链接可能已失效，回到首页继续学习吧。',
      '<a class="btn btn-primary" href="#/">返回首页</a>') + '</div>';
  });

  const settingsBtn = document.getElementById('settingsBtn');
  if (settingsBtn) settingsBtn.addEventListener('click', Views.openSettingsDrawer);

  Router.render();
})();
