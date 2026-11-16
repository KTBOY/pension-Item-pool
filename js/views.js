/* 松鹤题库 · 页面视图（首页 / 备考指南 / 学习数据 / 设置） */
(function () {
  'use strict';

  function daysTo2027() {
    const target = new Date(2027, 0, 1);
    return Math.max(0, Math.ceil((target - new Date()) / 86400000));
  }

  function strategyPanels() {
    const nowItems = [
      ['壹', '能力骨架', '《暂行规定》第十五条、第十六条已定，是所有内容的坐标系'],
      ['贰', '政策法规体系', '《老年人权益保障法》《养老机构管理办法》类法规，只增补、不推翻'],
      ['叁', '评估方法与工具', '评定老年人能力、需求、环境的国标与通用量表，不随考试变'],
      ['肆', '照护与护理操作规范', '喂饭、翻身、清洁、用药、应急，行业标准动作'],
      ['伍', '生理心理与健康管理', '八大系统疾病基础认知，案例分析题的背景板'],
    ];
    const laterItems = [
      ['壹', '题型与分值分布', '等官方大纲公布科目题型与配分后，再针对性刷题'],
      ['贰', '考核细则与重点权重', '按大纲标注的掌握程度（了解/熟悉/掌握）分配精力'],
      ['叁', '教材版本与章节对应', '官方教材出版后，按章节回填题库标签'],
      ['肆', '地区性政策补充要求', '单独划线地区与地方养老服务政策差异'],
      ['伍', '报名流程与资格审核', '首考公告发布后，按中国人事考试网要求准备材料'],
    ];
    return '<div class="strategy-grid">' +
      '<div class="strategy-card now"><div class="strategy-head"><h3>大纲发布前 · 现在就学</h3><span class="tag tag-m1">确定性高</span></div>' +
      '<p class="strategy-sub">这些内容由法律、国家文件与国家标准确定，早学不浪费。</p>' +
      '<ul class="strategy-list">' + nowItems.map(([n, t, d]) => '<li data-n="' + n + '"><span><b>' + t + '</b>　' + d + '</span></li>').join('') + '</ul></div>' +
      '<div class="strategy-card later"><div class="strategy-head"><h3>大纲发布后 · 那时再攻</h3><span class="tag tag-warn">等官方消息</span></div>' +
      '<p class="strategy-sub">依赖官方大纲与首考公告，发布后集中攻克。</p>' +
      '<ul class="strategy-list">' + laterItems.map(([n, t, d]) => '<li data-n="' + n + '"><span><b>' + t + '</b>　' + d + '</span></li>').join('') + '</ul></div>' +
      '</div>';
  }

  function moduleCardsHtml() {
    const stats = QBank.moduleStats();
    return QBank.modules.map((m) => {
      const s = stats[m.id];
      return '<a class="module-card" href="#/practice?module=' + m.id + '" data-glyph="' + m.glyph + '" style="--mc:var(--' + m.id + ');--mc-soft:var(--' + m.id + '-soft)">' +
        '<div class="module-top"><span class="module-dot"></span><span class="module-name">' + UI.esc(m.name) + '</span></div>' +
        '<p class="module-desc">' + UI.esc(m.desc) + '</p>' +
        '<div class="module-foot"><span class="progress"><i style="width:' + s.mastery + '%"></i></span>' +
        '<span><b>' + s.total + '</b> 题</span><span>掌握 ' + s.mastery + '%</span></div></a>';
    }).join('');
  }

  /* ---------- 首页 ---------- */
  function homeRoute() {
    const ov = QBank.overall();
    const streak = Store.streak();
    const today = Store.state.activity[Store.todayKey()] || 0;
    const dailyIds = QBank.dailySet(10);
    const dailyDone = dailyIds.filter((id) => {
      const p = Store.state.progress[id];
      return p && p.seen && (p.lastOk || p.lastPicked);
    }).length;
    const dailyAllDone = dailyDone === dailyIds.length;
    const recentWrong = Store.state.wrong.slice(-3).reverse().map((id) => QBank.byId[id]).filter(Boolean);

    const recentHtml = recentWrong.length
      ? '<div class="q-list">' + recentWrong.map((q) =>
        '<div class="q-row" data-home-q="' + q.id + '"><div class="q-row-main"><div class="q-row-title">' + UI.esc(q.stem) + '</div>' +
        '<div class="q-row-meta">' + UI.moduleTag(q.module) + '<span class="tag tag-outline">' + QBank.typeShort(q.type) + '</span></div></div>' +
        '<div class="q-row-side"><span class="tag tag-bad">待巩固</span></div></div>').join('') + '</div>' +
        '<div class="row mt-12"><a class="btn btn-secondary btn-sm" href="#/wrong">进入错题本（' + Store.state.wrong.length + '）</a></div>'
      : '<div class="callout info">' + UI.icon('spark') + '<div>还没有错题。开始第一组练习，答错会自动收录，答对一次自动移除。</div></div>';

    const html =
      '<div class="container view">' +

      '<section class="hero"><div class="hero-inner">' +
      '<div class="hero-copy">' +
      '<span class="hero-badge"><b>2027 考季</b>　养老服务师 · 初级 / 中级</span>' +
      '<h1 class="hero-title">用国家文件，练成<span class="accent">养老服务师</span></h1>' +
      '<p class="hero-sub">面向初学者：把《暂行规定》、政策法规、国家标准与照护规范拆成 <b>有出处、可追溯</b> 的练习题。先学确定的，再等大纲。</p>' +
      '<div class="hero-cta">' +
      '<a class="btn btn-primary btn-lg" href="#/practice">' + UI.icon('play') + '开始刷题</a>' +
      '<button class="btn btn-secondary btn-lg" type="button" id="dailyBtn">' + UI.icon('spark') + (dailyAllDone ? '再练今日一练' : '今日一练 · 10 题') + '</button>' +
      '</div>' +
      '<div class="hero-meta"><span><b>' + ov.total + '</b>道官方依据题</span><span><b>5</b>大知识板块</span><span><b>' + daysTo2027() + '</b>天 · 距离 2027 年</span></div>' +
      '</div>' +
      '<div class="hero-panel"><div class="hero-card">' +
      '<div class="hero-card-title"><span>考试制度 · 官方节点</span><span class="stamp">制度已定</span></div>' +
      '<div class="milestone done"><span class="milestone-date">2026.06</span><span class="milestone-body"><b>《暂行规定》印发</b>五章二十三条，设初级 / 中级 / 高级</span></div>' +
      '<div class="milestone done"><span class="milestone-date">2026.09</span><span class="milestone-body"><b>考试实施办法印发</b>两科、每年一次、成绩两年滚动</span></div>' +
      '<div class="milestone done"><span class="milestone-date">2026.11</span><span class="milestone-body"><b>专题发布会</b>制度框架搭建完成，首考筹备中</span></div>' +
      '<div class="milestone next"><span class="milestone-date">待发布</span><span class="milestone-body"><b>考试大纲与首考日期</b>以民政部、中国人事考试网公告为准</span></div>' +
      '<p class="muted" style="font-size:11px;margin-top:10px">依据：民政部、人力资源社会保障部公开文件 · 截至 2026-11</p>' +
      '<div class="hero-leaf">' + UI.icon('leaf') + '</div>' +
      '</div></div>' +
      '</div></section>' +

      '<div class="stat-strip">' +
      '<div class="stat-item"><div class="k">题库总量</div><div class="v">' + ov.total + '<small>题</small></div></div>' +
      '<div class="stat-item"><div class="k">已练题目</div><div class="v">' + ov.seen + '<small>/ ' + ov.total + '</small></div></div>' +
      '<div class="stat-item"><div class="k">总正确率</div><div class="v">' + (ov.accuracy == null ? '—' : ov.accuracy + '<small>%</small>') + '</div></div>' +
      '<div class="stat-item"><div class="k">连续打卡</div><div class="v">' + streak + '<small>天</small></div></div>' +
      '</div>' +

      '<section class="section"><div class="section-head"><div><div class="eyebrow">Five Modules</div><h2 class="section-title">五大知识板块</h2>' +
      '<p class="section-desc">按《暂行规定》能力骨架与备考框架划分，覆盖初级、中级共同的知识底座。</p></div>' +
      '<a class="section-link" href="#/bank">浏览全部题库 →</a></div>' +
      '<div class="modules-grid stagger">' + moduleCardsHtml() + '</div></section>' +

      '<section class="section"><div class="home-grid">' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">今日一练</span><span class="streak-flame">' + UI.icon('flame') + streak + ' 天连续</span></div>' +
      '<div class="panel-body daily-card">' +
      '<div class="daily-top"><div><div class="daily-title">' + (dailyAllDone ? '今日题目已完成' : '每天 10 题，稳住节奏') + '</div>' +
      '<p class="daily-sub">按日期固定抽题，五个板块混合出题；今天已作答 ' + today + ' 题。</p></div>' +
      '<span class="tag ' + (dailyAllDone ? 'tag-ok' : 'tag-warn') + '">' + dailyDone + ' / ' + dailyIds.length + '</span></div>' +
      '<div class="progress"><i style="width:' + Math.round((dailyDone / dailyIds.length) * 100) + '%"></i></div>' +
      '<div class="daily-facts"><span>预估用时 <b>8</b> 分钟</span><span>覆盖板块 <b>' + new Set(dailyIds.map((id) => QBank.byId[id].module)).size + '</b> 个</span><span>即时解析</span></div>' +
      '<div class="row"><button class="btn btn-primary" type="button" id="dailyStart">' + UI.icon('play') + (dailyAllDone ? '再练一遍' : '开始今日一练') + '</button>' +
      '<a class="btn btn-ghost" href="#/exam">直接模考 →</a></div>' +
      '</div></div>' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">错题速览</span><a class="section-link" href="#/wrong">全部 →</a></div>' +
      '<div class="panel-body">' + recentHtml + '</div></div>' +
      '</div></section>' +

      '<section class="section"><div class="section-head"><div><div class="eyebrow">Study Rhythm</div><h2 class="section-title">大纲发布前，先学什么</h2>' +
      '<p class="section-desc">官方大纲还没发布？这不影响先学五大确定性板块——它们来自法律、国家文件与国家标准，不随考试变动。</p></div>' +
      '<a class="section-link" href="#/guide">完整备考指南 →</a></div>' +
      strategyPanels() +
      '</section>' +

      '<section class="section"><div class="panel card-pad" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;background:linear-gradient(150deg,var(--pine-tint),var(--surface) 70%)">' +
      '<div><h3 style="font-size:var(--text-xl)">先摸底，再规划</h3><p class="muted" style="font-size:var(--text-s);margin-top:4px">来一套 40 题模拟卷，看看五大板块的起点在哪。</p></div>' +
      '<a class="btn btn-amber" href="#/exam">' + UI.icon('timer') + '开始模拟考试</a>' +
      '</div></section>' +

      '</div>';

    return {
      html,
      mount(root) {
        const startDaily = () => Quiz.startCustom(dailyIds, { title: '今日一练' });
        const b1 = root.querySelector('#dailyBtn');
        if (b1) b1.addEventListener('click', startDaily);
        const b2 = root.querySelector('#dailyStart');
        if (b2) b2.addEventListener('click', startDaily);
        root.querySelectorAll('[data-home-q]').forEach((row) => {
          row.addEventListener('click', () => Bank.openQuestionDrawer(row.getAttribute('data-home-q')));
        });
      },
    };
  }

  /* ---------- 备考指南 ---------- */
  function guideRoute() {
    const fixedSources = [
      { title: '养老服务师职业资格制度暂行规定', issuer: '民政部 人力资源社会保障部', date: '2026-06-04', url: 'https://www.chinazy.org/info/1015/21851.htm', note: '五章二十三条，含第十五、十六条能力要求' },
      { title: '初级、中级养老服务师职业资格考试实施办法', issuer: '民政部 人力资源社会保障部', date: '2026-09-15', url: 'https://www.news.cn/politics/20261105/41edcab545e84f5fa08caa31c98b7451/c.html', note: '两科、年度考试、成绩两年滚动' },
      { title: '养老服务师职业资格制度建设专题新闻发布会', issuer: '民政部 人力资源社会保障部', date: '2026-11-05', url: 'https://mzj.sh.gov.cn/2026bsmz/20261105/adef0fdf2ecd4f90a6e428d7392f2a24.html', note: '报考群体、备考建议、与养老护理员区别' },
      { title: '中华人民共和国老年人权益保障法（2018修正）', issuer: '全国人民代表大会常务委员会', date: '2018-12-29', url: '', note: '老年人定义、家庭赡养、社会保障与社会服务' },
      { title: '养老机构管理办法', issuer: '民政部（部令第66号）', date: '2020-09-01', url: '', note: '入院评估、服务协议、机构备案与人员管理' },
      { title: '老年人能力评估规范 GB/T 42195-2022', issuer: '国家市场监督管理总局 国家标准化管理委员会', date: '2022', url: '', note: '能力评估指标体系与等级划分' },
      { title: '长期护理保险失能等级评估标准（试行）', issuer: '国家医疗保障局', date: '2021', url: '', note: '失能等级评估维度与等级' },
      { title: '养老护理员国家职业技能标准（2019年版）', issuer: '人力资源社会保障部 民政部', date: '2019', url: '', note: '生活照护、基础照护操作要求' },
      { title: '养老机构服务安全基本规范 GB 38600-2019', issuer: '国家市场监督管理总局 国家标准化管理委员会', date: '2019', url: '', note: '噎食、压疮、跌倒等风险防范' },
      { title: '老年健康核心信息', issuer: '国家卫生健康委员会', date: '2014-10', url: '', note: '共 20 条，老年健康管理与常见病预防' },
    ];
    const normTitle = (t) => String(t || '').toLowerCase().replace(/[\s（）()《》·：:,，、\-—_“”"']/g, '');
    const fixedNorm = new Set(fixedSources.map((s) => normTitle(s.title)));
    const extraMap = new Map();
    QBank.sources.forEach((s) => {
      const k = normTitle(s.title);
      if (!k || fixedNorm.has(k) || extraMap.has(k)) return;
      extraMap.set(k, s);
    });
    const extraList = Array.from(extraMap.values());

    const sourceItems = (list, offset) => list.map((s, i) =>
      '<div class="source-item"><span class="idx">' + String(offset + i + 1).padStart(2, '0') + '</span>' +
      '<span class="t"><b>' + UI.esc(s.title) + '</b>' + UI.esc(s.issuer || '') + (s.date ? ' · ' + UI.esc(s.date) : '') + (s.note ? '　' + UI.esc(s.note) : '') +
      (s.url ? '<a href="' + UI.esc(s.url) + '" target="_blank" rel="noopener">查看原文 ↗</a>' : '<span class="muted" style="font-size:11px">　可在对应部委官网或国家标准全文公开系统检索</span>') +
      '</span></div>').join('');

    const html =
      '<div class="container view">' +
      '<div class="page-head"><div class="eyebrow">Exam Guide</div><h1 class="page-title">养老服务师 · 备考指南</h1>' +
      '<p class="page-sub">基于民政部、人力资源社会保障部 2026 年公开文件整理。首考大纲与日期尚未公布，先把制度框架和确定性知识学明白。</p></div>' +

      '<div class="fact-grid stagger">' +
      '<div class="fact"><div class="k">考试科目</div><div class="v">2 科<small> 综合知识 + 实务</small></div></div>' +
      '<div class="fact"><div class="k">合格标准</div><div class="v">60%<small> 试卷满分</small></div></div>' +
      '<div class="fact"><div class="k">成绩管理</div><div class="v">2 年<small> 滚动有效</small></div></div>' +
      '<div class="fact"><div class="k">考试频次</div><div class="v">每年 1 次<small> 原则安排</small></div></div>' +
      '</div>' +

      '<section class="section"><div class="section-head"><div><div class="eyebrow">Who</div><h2 class="section-title">这是一个什么职业</h2></div></div>' +
      '<div class="two-col"><div class="panel"><div class="panel-body prose">' +
      '<p><b>养老服务师</b>是国家设置的<b>水平评价类职业资格</b>，已纳入《国家职业资格目录》，面向居家、社区、机构等养老服务场景中从事养老服务工作的<b>专业技术人员</b>。</p>' +
      '<p>资格分<b>初级、中级、高级</b>三个级别；初级与中级实行全国统一大纲、统一命题、统一组织的考试制度，高级有关规定另行制定。</p>' +
      '<p>取得证书后，用人单位可根据工作需要聘用至相应级别专业技术岗位；自《暂行规定》施行之日起，不再实行初级、中级养老服务相关专业职称评审。</p>' +
      '<p class="muted">—— 依据《养老服务师职业资格制度暂行规定》第二、三、四、六、二十一条</p>' +
      '</div></div>' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">与养老护理员的区别</span></div><div class="panel-body" style="padding-top:8px">' +
      '<table class="table"><tr><th></th><th>养老服务师</th><th>养老护理员</th></tr>' +
      '<tr><td>人才体系</td><td>专业技术人员，水平评价类职业资格</td><td>技能人才，职业技能等级认定</td></tr>' +
      '<tr><td>岗位职责</td><td>评估、制定照护方案、指导培训与质量评价</td><td>一线生活照料与护理操作</td></tr>' +
      '<tr><td>考核维度</td><td>理论政策、综合评估、方案设计、风险处置、培训管理</td><td>标准化实操动手能力</td></tr>' +
      '<tr><td>发证方式</td><td>全国统一考试，人社部统一制作证书</td><td>备案机构或用人单位考核发证</td></tr>' +
      '</table><p class="muted" style="font-size:11px;margin-top:8px">依据：2026-11-05 专题新闻发布会答记者问。</p>' +
      '</div></div></div></section>' +

      '<section class="section"><div class="section-head"><div><div class="eyebrow">Capability Skeleton</div><h2 class="section-title">能力骨架：第十五条 / 第十六条</h2>' +
      '<p class="section-desc">这是官方文件已经确定的能力坐标系，也是本 APP 五大板块划分与出题的依据。</p></div></div>' +
      '<div class="two-col">' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">初级养老服务师</span><span class="tag tag-m1">第十五条</span></div>' +
      '<div class="panel-body prose" style="font-size:var(--text-s)"><ul>' +
      '<li>掌握基本的养老服务专业知识和技术，能够运用相关法律、法规、政策和标准；</li>' +
      '<li>参与老年人能力、需求、适老环境等状况的综合评估，提供信息咨询与建议，协助制定照护计划或服务需求解决方案；</li>' +
      '<li>提供失能照护、康复服务、健康管理、失智预防、心理支持、临终服务、适老环境规划设计等服务，熟练使用康复辅助器具和养老科技产品设备；</li>' +
      '<li>开展基本的服务质量和效果评价，并提出改进意见。</li></ul>' +
      '<p class="muted" style="font-size:11px;margin-top:10px">原文见《养老服务师职业资格制度暂行规定》第十五条。</p></div></div>' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">中级养老服务师</span><span class="tag tag-m3">第十六条</span></div>' +
      '<div class="panel-body prose" style="font-size:var(--text-s)"><ul>' +
      '<li>具有较丰富的专业知识和实践经验，熟练运用相关法律、法规、政策和标准；</li>' +
      '<li>组织开展综合评估，制定实施照护计划或解决方案，提供专业服务与指导，解决较复杂专业问题，识别防范处置各类服务风险，并对服务质量效果进行评价管理；</li>' +
      '<li>制定并实施养老照护人员培训带教计划，对初级养老服务师及其他照护人员进行专业培训和技术指导；</li>' +
      '<li>提供养老服务信息咨询、资源链接、服务转介。</li></ul>' +
      '<p class="muted" style="font-size:11px;margin-top:10px">原文见《养老服务师职业资格制度暂行规定》第十六条。</p></div></div>' +
      '</div></section>' +

      '<section class="section"><div class="section-head"><div><div class="eyebrow">Eligibility</div><h2 class="section-title">谁能报考</h2>' +
      '<p class="section-desc">报名条件以《暂行规定》原文为准；报名入口为中国人事考试网全国专业技术人员资格考试报名服务平台（zg.cpta.com.cn）。</p></div></div>' +
      '<div class="panel"><div class="panel-body" style="padding-top:8px"><table class="table">' +
      '<tr><th>级别</th><th>条件</th></tr>' +
      '<tr><td>初级</td><td>从事养老服务工作，具备国家教育部门认可的普通高中、中职学校（含技工学校）以上学历；<br>毕业年度普通高等学校学生可凭应届毕业证明报考。</td></tr>' +
      '<tr><td>中级（四选一）</td><td>① 高中 / 中职学历，取得初级资格后从事养老服务工作满 8 年；<br>② 养老服务相关专业大专学历，从业满 5 年；<br>③ 养老服务相关专业本科或学士学位，从业满 3 年；<br>④ 养老服务相关专业硕士及以上，从业满 1 年。<br><span class="muted">其他专业大专及以上学历，从业年限相应增加 1 年。</span></td></tr>' +
      '</table></div></div></section>' +

      '<section class="section"><div class="two-col">' +
      '<div><div class="section-head"><div><div class="eyebrow">Timeline</div><h2 class="section-title">制度时间线</h2></div></div>' +
      '<div class="timeline">' +
      '<div class="tl-item"><div class="tl-date">2024-12</div><div class="tl-title">《中共中央 国务院关于深化养老服务改革发展的意见》</div><div class="tl-desc">提出研究建立养老服务专业技术人才评价制度。</div></div>' +
      '<div class="tl-item"><div class="tl-date">2026-06</div><div class="tl-title">《养老服务师职业资格制度暂行规定》印发</div><div class="tl-desc">设置职业资格，明确级别、考试、能力要求与登记制度。</div></div>' +
      '<div class="tl-item"><div class="tl-date">2026-09</div><div class="tl-title">《初级、中级养老服务师职业资格考试实施办法》印发</div><div class="tl-desc">明确两科科目、年度考试、两年滚动与考务组织。</div></div>' +
      '<div class="tl-item"><div class="tl-date">2026-11</div><div class="tl-title">专题新闻发布会</div><div class="tl-desc">制度框架初步搭建，考试大纲与专家库筹备中，首考日期待公布。</div></div>' +
      '<div class="tl-item next"><div class="tl-date">待发布</div><div class="tl-title">考试大纲 · 首考公告</div><div class="tl-desc">关注民政部官网与中国人事考试网；2027 考季按此节奏准备。</div></div>' +
      '</div></div>' +
      '<div><div class="section-head"><div><div class="eyebrow">Exam</div><h2 class="section-title">考试怎么考</h2></div></div>' +
      '<div class="panel"><div class="panel-body prose" style="font-size:var(--text-s)">' +
      '<ul class="prose" style="margin-left:0;list-style:none;display:flex;flex-direction:column;gap:10px">' +
      '<li><b>科目设置：</b>初级、中级均设《养老服务综合知识》《养老服务实务》2 个科目，两个级别同科目名但目标与内容按级别区分。</li>' +
      '<li><b>命题组织：</b>民政部组织专家拟定大纲、命审题并建立试题库，人力资源社会保障部审定大纲与试题。</li>' +
      '<li><b>合格标准：</b>各科目合格标准为试卷满分的 60%，相对固定；乡村振兴重点帮扶等地区可单独划线。</li>' +
      '<li><b>成绩滚动：</b>在连续两个考试年度内通过全部应试科目，方可取得相应级别职业资格证书。</li>' +
      '<li><b>证书登记：</b>实行登记服务制度，由民政部社会福利中心负责；登记动态管理，需按要求完成继续教育。</li>' +
      '<li><b>培训边界：</b>考试与培训分开，国家未指定任何培训机构；警惕「包过」宣传。</li>' +
      '</ul></div></div></div>' +
      '</div></section>' +

      '<section class="section"><div class="callout">' + UI.icon('alert') +
      '<div><b>备考提醒：</b>官方考试大纲尚未发布，本页与题库中的题型、题量、分值为学习辅助设计，不代表正式考试结构。请以民政部、中国人事考试网发布的考试大纲与首考公告为准；涉及报名、资格审核的信息，务必回到官方原文核对。</div></div></section>' +

      '<section class="section"><div class="section-head"><div><div class="eyebrow">Study Rhythm</div><h2 class="section-title">大纲发布前后，怎么分配精力</h2>' +
      '<p class="section-desc">左侧五类内容由法律、国家文件与国家标准确定，先学不浪费；右侧依赖官方大纲与公告，发布后再集中攻克。</p></div></div>' +
      strategyPanels() + '</section>' +

      '<section class="section"><div class="section-head"><div><div class="eyebrow">Modules</div><h2 class="section-title">五大板块与练题入口</h2></div>' +
      '<a class="section-link" href="#/bank">题库浏览 →</a></div>' +
      '<div class="modules-grid">' + moduleCardsHtml() + '</div></section>' +

      '<section class="section"><div class="section-head"><div><div class="eyebrow">Sources</div><h2 class="section-title">官方来源</h2>' +
      '<p class="section-desc">题库每道题的解析都标注了对应文件与条款；以下为整理依据。</p></div></div>' +
      '<div class="source-list">' + sourceItems(fixedSources, 0) + '</div>' +
      (extraList.length
        ? '<details class="panel src-more"><summary>题库解析引用的其他来源（' + extraList.length + '）</summary>' +
          '<div class="source-list" style="padding:14px 18px 18px">' + sourceItems(extraList, fixedSources.length) + '</div></details>'
        : '') +
      '</section>' +

      '<section class="section"><div class="callout info">' + UI.icon('info') +
      '<div>本工具为非官方学习辅助，与民政部、人力资源社会保障部无隶属关系。题库内容依据公开文件与国家标准整理，若与官方最新发布不一致，以官方文件为准。</div></div></section>' +
      '</div>';

    return html;
  }

  /* ---------- 学习数据 ---------- */
  function radarSvg() {
    const stats = QBank.moduleStats();
    const size = 320, cx = 160, cy = 158, R = 104;
    const n = QBank.modules.length;
    const angle = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const pt = (i, r) => [cx + Math.cos(angle(i)) * r, cy + Math.sin(angle(i)) * r];

    let grid = '';
    [0.25, 0.5, 0.75, 1].forEach((f) => {
      const pts = QBank.modules.map((m, i) => {
        const [x, y] = pt(i, R * f);
        return x.toFixed(1) + ',' + y.toFixed(1);
      }).join(' ');
      grid += '<polygon class="radar-grid" points="' + pts + '"/>';
    });
    let axes = '';
    QBank.modules.forEach((m, i) => {
      const [x, y] = pt(i, R);
      axes += '<line class="radar-axis" x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>';
    });
    const valuePts = QBank.modules.map((m, i) => {
      const v = Math.max(0.04, stats[m.id].mastery / 100);
      const [x, y] = pt(i, R * v);
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    let labels = '';
    QBank.modules.forEach((m, i) => {
      const [x, y] = pt(i, R + 22);
      const anchor = Math.abs(x - cx) < 12 ? 'middle' : x > cx ? 'start' : 'end';
      labels += '<text class="radar-label" x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="' + anchor + '">' + UI.esc(m.short) + '</text>';
      const [vx, vy] = pt(i, R * Math.max(0.04, stats[m.id].mastery / 100));
      labels += '<circle cx="' + vx.toFixed(1) + '" cy="' + vy.toFixed(1) + '" r="3" fill="var(--pine)"/>';
    });
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" style="max-width:330px;width:100%">' +
      grid + axes + '<polygon class="radar-poly" points="' + valuePts + '"/>' + labels + '</svg>';
  }

  function actBars() {
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      days.push({ key: Store.todayKey(d), label: '日一二三四五六'[d.getDay()], n: Store.state.activity[Store.todayKey(d)] || 0, today: i === 0 });
    }
    const max = Math.max(1, ...days.map((d) => d.n));
    return '<div class="bars7">' + days.map((d) =>
      '<div class="bar7' + (d.today ? ' today' : '') + '" title="' + d.key + '：' + d.n + ' 题">' +
      '<span class="n">' + d.n + '</span><i style="height:' + Math.max(3, Math.round((d.n / max) * 100)) + '%"></i><span class="d">' + (d.today ? '今' : d.label) + '</span></div>').join('') + '</div>';
  }

  function settingsRows() {
    const s = Store.state.settings;
    return '<div class="settings-list">' +
      '<div class="setting-row"><div><div class="t">阅读字号</div><div class="d">正文与题干的显示大小</div></div>' +
      '<div class="seg" id="fontSeg"><button data-font="md" class="' + (s.font === 'md' ? 'on' : '') + '" type="button">标准</button><button data-font="lg" class="' + (s.font === 'lg' ? 'on' : '') + '" type="button">大</button><button data-font="xl" class="' + (s.font === 'xl' ? 'on' : '') + '" type="button">特大</button></div></div>' +
      '<div class="setting-row"><div><div class="t">界面动效</div><div class="d">关闭后减少过渡与飘落装饰</div></div>' +
      '<button class="switch" id="motionSwitch" role="switch" aria-checked="' + (s.motion ? 'true' : 'false') + '" type="button"></button></div>' +
      '<div class="setting-row"><div><div class="t">答对自动下一题</div><div class="d">练习模式答对后约 1 秒自动跳转</div></div>' +
      '<button class="switch" id="autoNextSwitch2" role="switch" aria-checked="' + (s.autoNext ? 'true' : 'false') + '" type="button"></button></div>' +
      '</div>';
  }

  function statsRoute() {
    const ov = QBank.overall();
    const stats = QBank.moduleStats();
    const streak = Store.streak();
    const exams = Store.state.exams;

    const modRows = QBank.modules.map((m) => {
      const s = stats[m.id];
      const done = s.seen;
      return '<div class="mpl" style="--mc:var(--' + m.id + ')"><span>' + UI.esc(m.short) + '</span>' +
        '<span class="bar"><i style="width:' + (s.total ? Math.round((done / s.total) * 100) : 0) + '%"></i></span>' +
        '<span class="v">' + done + '/' + s.total + (s.accuracy == null ? '' : ' · ' + s.accuracy + '%') + '</span></div>';
    }).join('');

    const examRows = exams.length
      ? exams.slice(0, 8).map((e) =>
        '<div class="eh-row"><span class="ts">' + UI.esc(UI.fmtDate(e.ts)) + '</span>' +
        '<span><span class="tag tag-outline">' + UI.esc(e.level) + '</span> <span class="meta">' + e.right + '/' + e.count + ' 题 · 用时 ' + UI.fmtDuration(e.timeUsed) + (e.auto ? ' · 自动交卷' : '') + '</span></span>' +
        '<span class="score">' + e.score + '/' + e.maxScore + '</span>' +
        '<span class="tag ' + (e.passed ? 'tag-ok' : 'tag-bad') + '">' + (e.passed ? '合格' : '未达线') + '</span></div>').join('')
      : UI.empty('timer', '还没有模考记录', '完成一次模拟考试后，这里会保留最近 30 次的成绩概览。', '<a class="btn btn-primary btn-sm" href="#/exam">开始模拟考试</a>');

    const html =
      '<div class="container view">' +
      '<div class="page-head"><div class="eyebrow">Progress</div><h1 class="page-title">学习数据</h1>' +
      '<p class="page-sub">数据保存在本机浏览器中，不上传服务器。可在下方导出备份或重置。</p></div>' +

      '<div class="stat-cards stagger">' +
      '<div class="stat-card"><div class="k">' + UI.icon('book') + '题库总量</div><div class="v">' + ov.total + ' <small>题</small></div><div class="sub">五大板块 · 全部带出处</div></div>' +
      '<div class="stat-card"><div class="k">' + UI.icon('pen') + '已练题目</div><div class="v">' + ov.seen + ' <small>题</small></div><div class="sub">已掌握 ' + ov.mastered + ' 题</div></div>' +
      '<div class="stat-card"><div class="k">' + UI.icon('target') + '总正确率</div><div class="v">' + (ov.accuracy == null ? '—' : ov.accuracy) + (ov.accuracy == null ? '' : ' <small>%</small>') + '</div><div class="sub">按累计作答计算</div></div>' +
      '<div class="stat-card"><div class="k">' + UI.icon('flame') + '连续打卡</div><div class="v">' + streak + ' <small>天</small></div><div class="sub">今日已练 ' + (Store.state.activity[Store.todayKey()] || 0) + ' 题</div></div>' +
      '</div>' +

      '<div class="dash-grid">' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">近 7 日练习量</span><span class="muted" style="font-size:11px">单位：题</span></div><div class="panel-body">' + actBars() + '</div></div>' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">板块掌握度</span><span class="muted" style="font-size:11px">按最近一次作答</span></div><div class="panel-body radar-wrap">' + radarSvg() + '</div></div>' +
      '</div>' +

      '<div class="grid-2 mt-16" style="align-items:start">' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">板块进度</span><a class="section-link" href="#/bank">去题库 →</a></div><div class="panel-body mod-progress-list">' + modRows + '</div></div>' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">模考记录</span><span class="muted" style="font-size:11px">最近 30 次</span></div><div class="panel-body exam-history" style="padding-top:12px">' + examRows + '</div></div>' +
      '</div>' +

      '<div class="grid-2 mt-16" style="align-items:start">' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">偏好设置</span></div><div class="panel-body">' + settingsRows() + '</div></div>' +
      '<div class="panel"><div class="panel-head"><span class="panel-title">数据管理</span></div><div class="panel-body prose" style="font-size:var(--text-s)">' +
      '<p>学习记录只保存在当前浏览器。换设备或清理缓存前，建议先导出备份。</p>' +
      '<div class="row mt-12"><button class="btn btn-secondary" type="button" id="exportBtn">' + UI.icon('download') + '导出学习数据</button>' +
      '<button class="btn btn-danger-ghost" type="button" id="resetBtn">' + UI.icon('rotate') + '重置学习数据</button></div>' +
      '<p class="muted" style="font-size:11px;margin-top:10px">重置会清空作答进度、错题本、收藏、组卷篮与模考记录，可在提示中撤销。</p>' +
      '</div></div>' +
      '</div>' +
      '</div>';

    return {
      html,
      mount(root) {
        bindSettings(root);
        const exportBtn = root.querySelector('#exportBtn');
        if (exportBtn) exportBtn.addEventListener('click', () => {
          const data = { app: 'songhe-bank', exportedAt: new Date().toISOString(), state: Store.snapshot() };
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'songhe-progress-' + Store.todayKey() + '.json';
          document.body.appendChild(a);
          a.click();
          setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
          UI.toast('已导出学习数据');
        });
        const resetBtn = root.querySelector('#resetBtn');
        if (resetBtn) resetBtn.addEventListener('click', () => {
          UI.modal({
            title: '重置全部学习数据？', body: '作答进度、错题本、收藏、组卷篮与模考记录都会被清空。', confirmText: '确认重置', danger: true,
            onConfirm: () => {
              const snap = Store.resetLearning();
              Router.refreshBadges();
              Router.render();
              UI.toast('学习数据已重置', {
                action: {
                  label: '撤销', onClick: () => { Store.replaceAll(snap); Router.refreshBadges(); Router.render(); },
                },
                duration: 5000,
              });
            },
          });
        });
      },
    };
  }

  /* ---------- 设置绑定 ---------- */
  function bindSettings(root) {
    const seg = root.querySelector('#fontSeg');
    if (seg) {
      seg.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
        const font = b.getAttribute('data-font');
        Store.setSetting('font', font);
        document.documentElement.setAttribute('data-font', font);
        seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      }));
    }
    const motion = root.querySelector('#motionSwitch');
    if (motion) motion.addEventListener('click', () => {
      const on = motion.getAttribute('aria-checked') !== 'true';
      motion.setAttribute('aria-checked', String(on));
      Store.setSetting('motion', on);
      document.documentElement.setAttribute('data-motion', on ? 'on' : 'off');
    });
    const auto = root.querySelector('#autoNextSwitch2');
    if (auto) auto.addEventListener('click', () => {
      const on = auto.getAttribute('aria-checked') !== 'true';
      auto.setAttribute('aria-checked', String(on));
      Store.setSetting('autoNext', on);
      const sw = document.getElementById('autoNextSwitch');
      if (sw) sw.setAttribute('aria-checked', String(on));
    });
  }

  function openSettingsDrawer() {
    UI.drawer({
      title: '设置',
      body: settingsRows() +
        '<div class="divider"></div>' +
        '<div class="prose" style="font-size:var(--text-s)">' +
        '<p><b>松鹤题库</b> · 养老服务师（初级 / 中级）备考练习</p>' +
        '<p class="muted" style="font-size:var(--text-xs)">题目依据公开法规与国家标准整理，仅供学习参考；正式考试以官方大纲为准。</p>' +
        '<p><a href="design/design.html" target="_blank" rel="noopener">查看设计规范 →</a>　<a href="#/guide">备考指南 →</a></p>' +
        '</div>',
      onMount(panel) { bindSettings(panel); },
    });
  }

  window.Views = {
    homeRoute,
    guideRoute,
    statsRoute,
    openSettingsDrawer,
    strategyPanels,
  };
})();
