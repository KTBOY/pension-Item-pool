# 松鹤题库 · 养老服务师（初级/中级）2027 备考

把《养老服务师职业资格制度暂行规定》、政策法规、国家标准与照护规范，拆成 **169 道有出处、可追溯** 的练习题。

[![在线访问](https://img.shields.io/badge/在线访问-ktboy.github.io-1f5c4f?style=flat-square)](https://ktboy.github.io/pension-Item-pool/)
[![Stars](https://img.shields.io/github/stars/KTBOY/pension-Item-pool?style=flat-square)](https://github.com/KTBOY/pension-Item-pool/stargazers)
[![License](https://img.shields.io/github/license/KTBOY/pension-Item-pool?style=flat-square)](./LICENSE)
[![Last Commit](https://img.shields.io/github/last-commit/KTBOY/pension-Item-pool?style=flat-square)](https://github.com/KTBOY/pension-Item-pool/commits/main)
[![依赖](https://img.shields.io/badge/依赖-0-636e67?style=flat-square)](#快速开始)

[在线使用](https://ktboy.github.io/pension-Item-pool/) · [设计规范页](https://ktboy.github.io/pension-Item-pool/design/design.html) · [题目来源](#题目来源节选) · [提 issue](https://github.com/KTBOY/pension-Item-pool/issues)

## 截图

| 首页 | 备考指南 |
| --- | --- |
| ![首页](docs/screenshots/home.jpg) | ![备考指南](docs/screenshots/guide.jpg) |
| **题库浏览** | **题目详情（答案 + 解析 + 原文链接）** |
| ![题库](docs/screenshots/bank.jpg) | ![题目详情](docs/screenshots/bank-drawer.jpg) |
| **刷题（即时判分 + 依据）** | **模考（计时 + 答题卡 + 标记）** |
| ![刷题](docs/screenshots/practice.jpg) | ![模考](docs/screenshots/exam.jpg) |
| **成绩报告（分板块表现 + 逐题解析）** | **学习数据（7 日练习量 + 板块掌握度）** |
| ![成绩报告](docs/screenshots/result.jpg) | ![学习数据](docs/screenshots/stats.jpg) |

手机浏览器同样可用（自适应 + 触控）：

<img src="docs/screenshots/mobile-home.jpg" width="300" alt="移动端首页">

设计规范页（`design/design.html`，含配色对比度实测表）：

![设计规范](docs/screenshots/design.jpg)

## 这是什么

养老服务师是民政部、人社部 2026 年新设的**水平评价类职业资格**，分初级、中级、高级。制度框架已定（2026-06《暂行规定》、2026-09《考试实施办法》），但**首考大纲与考试日期尚未公布**。

所以这个题库只做「大纲发布前也确定要考」的部分：能力骨架、政策法规、评估方法与工具、照护操作规范、老年生理心理与健康管理。题型、分值、权重等大纲出来后再补。

| | |
| --- | --- |
| 题目 | 169 道（单选 109 / 判断 28 / 多选 32） |
| 依据 | 54 份公开文件，每题标注条款与原文链接 |
| 板块 | 5 个：能力骨架 32 · 政策法规 42 · 评估工具 25 · 照护操作 25 · 生理心理 45 |
| 数据 | 全部存在浏览器本地（localStorage），不上传服务器 |

## 功能

- **题库**：搜索题干/选项/标签，按板块、题型、难度、作答状态筛选，排序，保存常用视图，批量管理，组卷篮拖拽排序。
- **刷题**：随机 / 顺序 / 未做 / 错题 / 收藏 / 中等难度；即时判分、显示解析与法规条款；答错自动进错题本，答对自动移出（可撤销）。
- **模考**：倒计时、答题卡跳转、标记存疑、到时自动交卷；成绩报告含分板块表现与逐题解析，按 60% 合格线判定。
- **错题本 / 收藏**：搜索、筛选、批量移出、一键重练错题。
- **学习数据**：7 日练习量、板块掌握度雷达、模考记录、连续打卡；支持导出备份与重置。
- **备考指南**：制度节点、能力骨架（第十五条 / 第十六条）对照、报考条件、与养老护理员的区别、大纲前后的备考策略、完整来源清单。
- **体验**：键盘作答（1–4 / A–D、Enter、← →、F、M），字号三档、动效开关，桌面与手机自适应。

## 快速开始

零依赖：无框架、无构建、无 npm 包。

```bash
git clone https://github.com/KTBOY/pension-Item-pool.git
cd pension-Item-pool
node serve.mjs        # http://localhost:5173
```

也可以直接双击 `index.html`（支持 `file://` 运行）。

## 题库是怎么来的

```
data/bank-*.json  ──node scripts/build-data.mjs──▶  data/questions.js
```

每道题的结构：

```json
{
  "id": "c-001",
  "module": "m1",
  "type": "single",
  "stem": "养老服务师职业资格属于（　）。",
  "options": ["准入类职业资格", "水平评价类职业资格", "技能人员职业资格", "专项职业能力考核"],
  "answer": [1],
  "explain": "《养老服务师职业资格制度暂行规定》第三条明确：……",
  "sourceRef": "s1",
  "clause": "第三条",
  "difficulty": 1,
  "tags": ["资格性质"]
}
```

新增题目：在 `data/bank-*.json` 追加记录（`sources` 里声明出处），然后运行 `node scripts/build-data.mjs`。脚本会校验模块、题型、选项数、答案合法性、重复 id 与重复题干，并输出统计。

## 题目来源（节选）

| 文件 | 链接 |
| --- | --- |
| 《养老服务师职业资格制度暂行规定》（2026-06-04） | [中国职业资格网](https://www.chinazy.org/info/1015/21851.htm) |
| 《初级、中级养老服务师职业资格考试实施办法》（2026-09-15） | [新华网](https://www.news.cn/politics/20261105/41edcab545e84f5fa08caa31c98b7451/c.html) |
| 养老服务师职业资格制度建设专题新闻发布会（2026-11-05） | [上海市民政局](https://mzj.sh.gov.cn/2026bsmz/20261105/adef0fdf2ecd4f90a6e428d7392f2a24.html) |
| 《中华人民共和国老年人权益保障法》 | [中国政府网](https://www.gov.cn/guoqing/2021-10/29/content_5647622.htm) |
| 《养老机构管理办法》（2020-11-01） | [六盘水市人民政府](https://www.lps.gov.cn/zfxxgk/jczwgkbzhgfh/eslgzwgk/ylfw/t900339.shtml) |
| 《中共中央 国务院关于深化养老服务改革发展的意见》（2024-12-30） | [生态环境部](https://www.mee.gov.cn/zcwj/zyygwj/202501/t20250108_1100234.shtml) |
| 《“十四五”国家老龄事业发展和养老服务体系规划》 | [中国政府网](https://www.gov.cn/zhengce/content/2022-02/21/content_5674844.htm) |
| GB/T 42195-2022《老年人能力评估规范》全文 | [武汉市江岸区人民政府](https://www.jiangan.gov.cn/jaxxw/ztzl/szhylzhfwpt/ylxx/202410/t20241028_2474965.shtml) |
| GB 38600-2019《养老机构服务安全基本规范》全文 | [江油市人民政府](https://www.jiangyou.gov.cn/jysrmzf/c104680/202311/f257cce2a5a4424883f5c92280ad0f3d.shtml) |
| 《长期护理失能等级评估标准（试行）》（医保办发〔2021〕37号） | [国家医保局](https://www.nhsa.gov.cn/art/2021/8/3/art_14_5693.html) |
| 老年健康核心信息（20条） | [国家卫生健康委](https://www.nhc.gov.cn/rkjcyjtfzs/c100147/201410/b9088e8c55fd4b95be9e589feb1bf87b.shtml) |
| 国家基本公共卫生服务规范（第三版）·老年人健康管理 | [国家卫生健康委](https://www.nhc.gov.cn/ewebeditor/uploadfile/2017/04/20170417104506514.pdf) |

完整 54 条见站内「备考指南 → 官方来源」。

## 目录结构

```
index.html            应用入口
css/app.css           样式
design/tokens.css     设计令牌（颜色 / 字体 / 间距 / 动效）
design/design.html    设计规范页
js/store.js           本地存储（进度、错题、收藏、组卷篮、设置）
js/data.js            题库查询与抽题
js/ui.js              通用组件（图标、弹窗、抽屉、Toast、题目渲染）
js/router.js          hash 路由
js/quiz.js            练习与模考引擎
js/bank.js            题库、错题本、收藏、组卷篮
js/views.js           首页、备考指南、学习数据
data/bank-*.json      题库源数据（含出处）
data/questions.js     构建产物
scripts/build-data.mjs 题库校验与合并
serve.mjs             本地静态服务器
docs/                 README 截图与社交预览图
```

## 说明

- 本项目是个人学习工具，**与民政部、人社部及任何官方机构无关**。
- 题目依据公开文件自行编写，**不是真题**，难度与实际考试可能存在差异。
- 考试大纲、题型分值、报名与考试时间以民政部、人力资源社会保障部及中国人事考试网的正式公告为准。
- 模考按「单选/判断每题 1 分、多选每题 2 分、60% 合格」计分，仅为练习参考。

## License

[MIT](./LICENSE) © 2026 ktboy-舒克

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=KTBOY/pension-Item-pool&type=Date)](https://star-history.com/#KTBOY/pension-Item-pool&Date)
