/* 合并 data/bank-*.json → data/questions.js（window.BANK） */
import { readdir, readFile, writeFile } from 'node:fs/promises';

const DATA_DIR = new URL('../data/', import.meta.url);
const VALID_MODULES = ['m1', 'm2', 'm3', 'm4', 'm5'];
const VALID_TYPES = ['single', 'multi', 'judge'];

const modules = [
  { id: 'm1', name: '能力骨架与职业认知', short: '能力骨架', glyph: '壹', desc: '第十五条、第十六条能力要求，职业定位与考试制度' },
  { id: 'm2', name: '政策法规体系', short: '政策法规', glyph: '贰', desc: '老年人权益保障法、养老机构管理办法等法规要点' },
  { id: 'm3', name: '评估方法与工具', short: '评估工具', glyph: '叁', desc: '国标评估规范、失能等级标准与常用量表' },
  { id: 'm4', name: '照护与护理操作规范', short: '照护操作', glyph: '肆', desc: '生活照护、基础护理与安全应急处置' },
  { id: 'm5', name: '老年生理心理与健康管理', short: '生理心理', glyph: '伍', desc: '八大系统常见疾病、心理特点与健康管理' },
];

const files = (await readdir(DATA_DIR)).filter((f) => /^bank-.+\.json$/.test(f)).sort();
const warnings = [];
if (!files.length) {
  console.error('未找到 data/bank-*.json');
  process.exit(1);
}

const sources = [];
const sourceIds = new Set();
const questions = [];
const questionIds = new Set();
const stems = new Set();

for (const file of files) {
  const raw = await readFile(new URL(file, DATA_DIR), 'utf8');
  let bank;
  try {
    bank = JSON.parse(raw.replace(/^\uFEFF/, ''));
  } catch (e) {
    warnings.push(file + ' 解析失败：' + e.message);
    continue;
  }
  const bankId = bank.bank || file.replace(/^bank-/, '').replace(/\.json$/, '');
  const refMap = {};
  (bank.sources || []).forEach((s) => {
    if (!s.id || !s.title) return;
    const nid = bankId + '-' + s.id;
    refMap[s.id] = nid;
    if (sourceIds.has(nid)) return;
    sourceIds.add(nid);
    sources.push({
      id: nid,
      title: String(s.title).trim(),
      issuer: (s.issuer || '').trim(),
      date: (s.date || '').trim(),
      url: (s.url || '').trim(),
      note: (s.note || '').trim(),
      bank: bankId,
    });
  });

  (bank.questions || []).forEach((q) => {
    const tag = bankId + ':' + (q.id || '?');
    if (!q.id || !q.stem) { warnings.push(tag + ' 缺少 id 或题干'); return; }
    if (!VALID_MODULES.includes(q.module)) { warnings.push(tag + ' module 非法'); return; }
    if (!VALID_TYPES.includes(q.type)) { warnings.push(tag + ' type 非法'); return; }
    if (!Array.isArray(q.options) || q.options.length < 2) { warnings.push(tag + ' options 非法'); return; }
    if (!Array.isArray(q.answer) || !q.answer.length) { warnings.push(tag + ' answer 非法'); return; }
    if (q.answer.some((i) => !Number.isInteger(i) || i < 0 || i >= q.options.length)) { warnings.push(tag + ' 答案越界'); return; }
    if (q.type === 'judge' && q.options.length !== 2) { warnings.push(tag + ' 判断题选项数不为2'); return; }
    if (q.type === 'multi' && q.answer.length < 2) { warnings.push(tag + ' 多选题答案少于2项'); return; }
    if (q.type === 'single' && q.answer.length !== 1) { warnings.push(tag + ' 单选题答案数不为1'); return; }
    const stem = String(q.stem).trim();
    const stemKey = stem.replace(/\s+/g, '');
    if (stems.has(stemKey)) { warnings.push(tag + ' 题干重复，已跳过'); return; }
    stems.add(stemKey);
    let id = String(q.id);
    if (questionIds.has(id)) id = bankId + '-' + id;
    questionIds.add(id);
    questions.push({
      id,
      module: q.module,
      type: q.type,
      stem,
      options: q.options.map((o) => String(o).trim()),
      answer: q.answer.slice().sort((a, b) => a - b),
      explain: String(q.explain || '').trim(),
      sourceRef: refMap[q.sourceRef] || null,
      clause: (q.clause || '').trim(),
      difficulty: [1, 2, 3].includes(q.difficulty) ? q.difficulty : 1,
      tags: Array.isArray(q.tags) ? q.tags.map((t) => String(t).trim()).filter(Boolean) : [],
    });
  });
}

const byModule = {};
VALID_MODULES.forEach((m) => { byModule[m] = 0; });
questions.forEach((q) => { byModule[q.module]++; });
const byType = {};
questions.forEach((q) => { byType[q.type] = (byType[q.type] || 0) + 1; });

const out = {
  meta: {
    title: '松鹤题库 · 养老服务师（初级/中级）',
    version: '1.0.0',
    generatedAt: new Date().toISOString().slice(0, 10),
    total: questions.length,
    byModule,
    byType,
    note: '题目依据公开法规与国家标准整理，仅供学习参考；正式考试以官方考试大纲为准。',
  },
  modules,
  sources,
  questions,
};

await writeFile(new URL('questions.js', DATA_DIR), 'window.BANK = ' + JSON.stringify(out) + ';\n', 'utf8');

console.log('已生成 data/questions.js');
console.log('题数：' + questions.length + '  来源：' + sources.length);
console.log('板块：' + JSON.stringify(byModule));
console.log('题型：' + JSON.stringify(byType));
if (warnings.length) {
  console.log('\n警告（' + warnings.length + '）：');
  warnings.forEach((w) => console.log(' - ' + w));
}
const noSource = questions.filter((q) => !q.sourceRef).length;
if (noSource) console.log('无来源引用题目：' + noSource);
