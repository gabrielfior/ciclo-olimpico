#!/usr/bin/env node
/**
 * OBMEP content verifier — the QA gate for the pipeline.
 *
 * Checks the source of truth (content/obmep) for structural integrity before a
 * build ships. Hard failures exit non-zero; warnings are informational.
 *
 *   errors  → coverage holes, dangling example refs, malformed problems/lessons,
 *             years without a matching exam entry, LaTeX/dollar leakage.
 *   warnings→ thin practice cells, unusually short lessons.
 *
 * Usage: node scripts/obmep/verify.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CONTENT = path.join(ROOT, 'content', 'obmep');
const HTML = path.join(ROOT, 'public', 'obmep', 'index.html');
const LEVELS = [1, 2, 3];
const TAXONOMY = ['CC', 'TN', 'GE', 'AL', 'LO', 'SP', 'PE'];
const DIFFS = ['Fácil', 'Médio', 'Difícil'];

const errors = [], warnings = [];
const err = m => errors.push(m);
const warn = m => warnings.push(m);
const hasLatex = s => typeof s === 'string' && /(\$|\\[a-zA-Z]+|\\\(|\\\[|\\frac|\^\{|_\{)/.test(s);
const conceitoText = c => (typeof c === 'string' ? c : (c && c.texto) || '');
// SVG must be self-contained and inert: no scripts, event handlers, or external refs.
function checkSvg(svg, at) {
  if (svg == null) return;
  if (typeof svg !== 'string' || !/^<svg[\s>]/.test(svg.trim())) { err(`${at}: svg must be an inline <svg …> string`); return; }
  if (!/viewBox=/.test(svg)) warn(`${at}: svg has no viewBox (may not scale)`);
  if (/<script/i.test(svg)) err(`${at}: svg contains <script>`);
  if (/\son\w+\s*=/i.test(svg)) err(`${at}: svg contains an inline event handler`);
  if (/<image\b|href\s*=\s*["']?https?:|xlink:href\s*=\s*["']?https?:/i.test(svg)) err(`${at}: svg references an external resource`);
  const open = (svg.match(/<svg[\s>]/gi) || []).length, close = (svg.match(/<\/svg>/gi) || []).length;
  if (open !== close) err(`${at}: unbalanced <svg> tags`);
}

// ---- load ----
const problems = JSON.parse(fs.readFileSync(path.join(CONTENT, 'problems.json'), 'utf8'));
const html = fs.readFileSync(HTML, 'utf8');

// EXAMS from the page, to confirm every year has real prova/sol links
const examYears = { 1: new Set(), 2: new Set(), 3: new Set() };
{
  const m = html.match(/const EXAMS = (\[[\s\S]*?\]);/);
  if (!m) err('could not parse EXAMS from index.html');
  else {
    let EXAMS; try { EXAMS = eval(m[1]); } catch (e) { err('EXAMS eval failed: ' + e.message); EXAMS = []; }
    for (const e of EXAMS) if (e.fase === 2) {
      examYears[e.nivel].add(e.year);
      if (!e.prova) err(`EXAMS n${e.nivel} ${e.year} fase 2: missing prova link`);
      if (!e.sol) warn(`EXAMS n${e.nivel} ${e.year} fase 2: missing sol link`);
    }
  }
}

// ---- problems ----
const topicsWithProblems = { 1: new Set(), 2: new Set(), 3: new Set() };
const countByCell = {};
for (const lv of LEVELS) {
  if (!problems[lv]) { err(`problems.json missing level ${lv}`); continue; }
  for (const yr of Object.keys(problems[lv])) {
    if (!examYears[lv].has(Number(yr))) err(`problems n${lv} ${yr}: no matching fase-2 exam in EXAMS`);
    const seen = new Set();
    for (const q of problems[lv][yr]) {
      const at = `n${lv} ${yr} Q${q.num}`;
      if (typeof q.num !== 'number') err(`${at}: num not a number`);
      if (seen.has(q.num)) err(`${at}: duplicate question number`);
      seen.add(q.num);
      if (!TAXONOMY.includes(q.topic)) err(`${at}: bad topic "${q.topic}"`);
      if (!DIFFS.includes(q.difficulty)) err(`${at}: bad difficulty "${q.difficulty}"`);
      for (const f of ['title', 'technique', 'summary']) if (!q[f] || !String(q[f]).trim()) err(`${at}: empty ${f}`);
      if (!Array.isArray(q.solution) || q.solution.length === 0) err(`${at}: empty solution`);
      for (const s of [q.title, q.summary, q.technique, ...(q.solution || [])]) if (hasLatex(s)) warn(`${at}: possible LaTeX/dollar in text`);
      topicsWithProblems[lv].add(q.topic);
      const key = `${lv}:${q.topic}`; countByCell[key] = (countByCell[key] || 0) + 1;
    }
  }
}

// ---- lessons ----
const lessons = { 1: {}, 2: {}, 3: {} };
for (const lv of LEVELS) {
  const dir = path.join(CONTENT, 'lessons', 'n' + lv);
  if (!fs.existsSync(dir)) { err(`missing lessons dir for level ${lv}`); continue; }
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const code = f.replace(/\.json$/, '');
    if (!TAXONOMY.includes(code)) err(`lesson n${lv}/${f}: code not in taxonomy`);
    let L; try { L = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); }
    catch (e) { err(`lesson n${lv}/${f}: invalid JSON — ${e.message}`); continue; }
    lessons[lv][code] = L;
  }
}

// every topic that has problems must have a lesson (else "aula em preparação" shows)
for (const lv of LEVELS)
  for (const code of topicsWithProblems[lv])
    if (!lessons[lv][code]) err(`n${lv} ${code}: has ${countByCell[`${lv}:${code}`]} problems but NO lesson`);

// every lesson should map to a topic that has problems (else the card never renders)
for (const lv of LEVELS)
  for (const code of Object.keys(lessons[lv]))
    if (!topicsWithProblems[lv].has(code)) warn(`n${lv} ${code}: lesson exists but no problems at this level (card won't render)`);

// lesson shape + example resolution
for (const lv of LEVELS) {
  for (const [code, L] of Object.entries(lessons[lv])) {
    const at = `lesson n${lv}/${code}`;
    if (!L.intro || !String(L.intro).trim()) err(`${at}: empty intro`);
    if (!L.dica || !String(L.dica).trim()) err(`${at}: empty dica`);
    if (!Array.isArray(L.conceitos) || L.conceitos.length < 3) err(`${at}: needs ≥3 conceitos`);
    for (const c of L.conceitos || []) {
      if (!conceitoText(c).trim()) err(`${at}: empty conceito`);
      if (c && typeof c === 'object') checkSvg(c.svg, `${at} conceito`);
    }
    if (!Array.isArray(L.tecnicas) || L.tecnicas.length < 3) err(`${at}: needs ≥3 tecnicas`);
    for (const t of L.tecnicas || []) {
      if (!t || !t.nome || !t.texto) err(`${at}: técnica missing nome/texto`);
      if (t) checkSvg(t.svg, `${at} técnica "${t && t.nome || '?'}"`);
    }
    if (!Array.isArray(L.diveDeep) || L.diveDeep.length < 1) err(`${at}: needs ≥1 diveDeep`);
    for (const d of L.diveDeep || []) if (!d || !d.titulo || !d.texto) err(`${at}: diveDeep missing titulo/texto`);
    if (!Array.isArray(L.erros) || L.erros.length < 3) err(`${at}: needs ≥3 erros`);
    // example must resolve to a real problem of THIS level+topic
    if (!L.exemplo || !L.exemplo.year || !L.exemplo.num) { err(`${at}: exemplo must be {year,num}`); }
    else {
      const prob = (problems[lv][L.exemplo.year] || []).find(p => p.num === L.exemplo.num);
      if (!prob) err(`${at}: exemplo ${L.exemplo.year}·Q${L.exemplo.num} not found in problems`);
      else if (prob.topic !== code) warn(`${at}: exemplo ${L.exemplo.year}·Q${L.exemplo.num} is tagged ${prob.topic}, not ${code}`);
      if (L.exemplo.svg) checkSvg(L.exemplo.svg, `${at} exemplo`);
      else warn(`${at}: exemplo has no diagram (svg)`);
    }
    // text hygiene
    const texts = [L.intro, L.dica, ...(L.conceitos || []).map(conceitoText), ...(L.erros || []),
      ...(L.tecnicas || []).flatMap(t => [t.nome, t.texto]),
      ...(L.diveDeep || []).flatMap(d => [d.titulo, d.texto])];
    for (const s of texts) if (hasLatex(s)) warn(`${at}: possible LaTeX/dollar in text`);
  }
}

// thin practice (informational)
for (const lv of LEVELS)
  for (const code of topicsWithProblems[lv])
    if (countByCell[`${lv}:${code}`] < 2) warn(`n${lv} ${code}: only ${countByCell[`${lv}:${code}`]} practice problem(s)`);

// ---- report ----
console.log('OBMEP content coverage:');
console.log('      ' + TAXONOMY.map(t => t.padEnd(4)).join(''));
for (const lv of LEVELS) {
  const row = TAXONOMY.map(t => {
    const n = countByCell[`${lv}:${t}`] || 0;
    const hasL = !!lessons[lv][t];
    return (n ? (n + (hasL ? '✓' : '✗')) : '·').padEnd(4);
  });
  console.log(`N${lv}   ` + row.join(''));
}
console.log('(n✓ = n problems + lesson · n✗ = problems but no lesson · · = none)\n');

if (warnings.length) { console.log(`⚠ ${warnings.length} warning(s):`); warnings.forEach(w => console.log('  - ' + w)); console.log(''); }
if (errors.length) { console.log(`✗ ${errors.length} error(s):`); errors.forEach(e => console.log('  - ' + e)); process.exit(1); }
console.log('✓ verify: content is complete and consistent.');
