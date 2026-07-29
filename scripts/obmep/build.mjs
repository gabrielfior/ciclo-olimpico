#!/usr/bin/env node
/**
 * OBMEP content build.
 *
 * Single source of truth lives in content/obmep/:
 *   - problems.json                     verified exam problems (from real PDFs)
 *   - lessons/n{1,2,3}/{CODE}.json      per level×topic pedagogical lessons
 *
 * This script assembles the QDATA and LESSONS objects and injects them into
 * public/obmep/index.html, replacing the `const QDATA = …;` and
 * `const LESSONS = …;` declarations in place. Worked-example statements and
 * step-by-step solutions are resolved from problems.json so an example can never
 * drift from its verified source.
 *
 * Usage: node scripts/obmep/build.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CONTENT = path.join(ROOT, 'content', 'obmep');
const HTML = path.join(ROOT, 'public', 'obmep', 'index.html');
const LEVELS = [1, 2, 3];

function die(msg) { console.error('✗ build: ' + msg); process.exit(1); }

/** Replace `const NAME = <literal>;` with `const NAME = <json>;`, brace-matching the literal (string-aware). */
function replaceConst(src, name, json) {
  const anchor = new RegExp(`const\\s+${name}\\s*=\\s*`);
  const m = anchor.exec(src);
  if (!m) die(`could not find "const ${name} =" in ${HTML}`);
  let i = m.index + m[0].length;
  // skip an optional /* … */ marker comment
  if (src.startsWith('/*', i)) { i = src.indexOf('*/', i) + 2; while (/\s/.test(src[i])) i++; }
  const open = src[i];
  if (open !== '{' && open !== '[') die(`expected { or [ after "const ${name} =", got "${open}"`);
  const close = open === '{' ? '}' : ']';
  let depth = 0, inStr = false, esc = false, end = -1;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === open) depth++;
    else if (c === close) { depth--; if (depth === 0) { end = j + 1; break; } }
  }
  if (end === -1) die(`unbalanced literal for "const ${name}"`);
  return src.slice(0, m.index) + `const ${name} = ${json}` + src.slice(end);
}

// ---- load source ----
const problems = JSON.parse(fs.readFileSync(path.join(CONTENT, 'problems.json'), 'utf8'));

const lessons = { 1: {}, 2: {}, 3: {} };
for (const lv of LEVELS) {
  const dir = path.join(CONTENT, 'lessons', 'n' + lv);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const code = f.replace(/\.json$/, '');
    lessons[lv][code] = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  }
}

// ---- assemble QDATA: {lv:{yr:[[num,topic,diff,title,technique,summary],…]}} ----
const QDATA = {};
for (const lv of LEVELS) {
  QDATA[lv] = {};
  for (const yr of Object.keys(problems[lv]).map(Number).sort((a, b) => a - b)) {
    QDATA[lv][yr] = problems[lv][yr]
      .slice().sort((a, b) => a.num - b.num)
      .map(q => [q.num, q.topic, q.difficulty, q.title, q.technique, q.summary]);
  }
}

// ---- assemble LESSONS, resolving worked examples from problems.json ----
const LESSONS = {};
for (const lv of LEVELS) {
  LESSONS[lv] = {};
  for (const code of Object.keys(lessons[lv]).sort()) {
    const L = lessons[lv][code];
    let exemplo = null;
    if (L.exemplo && L.exemplo.year && L.exemplo.num) {
      const prob = (problems[lv][L.exemplo.year] || []).find(p => p.num === L.exemplo.num);
      if (!prob) die(`n${lv}/${code}: exemplo ${L.exemplo.year}·Q${L.exemplo.num} not in problems.json`);
      exemplo = { ref: `${L.exemplo.year}·Q${prob.num}`, enunciado: prob.summary, resolucao: prob.solution };
      if (L.exemplo.svg) exemplo.svg = L.exemplo.svg;
      if (L.exemplo.legenda) exemplo.legenda = L.exemplo.legenda;
    }
    LESSONS[lv][code] = {
      intro: L.intro, dica: L.dica, conceitos: L.conceitos, tecnicas: L.tecnicas,
      exemplo, diveDeep: L.diveDeep, erros: L.erros,
    };
  }
}

// ---- inject ----
let html = fs.readFileSync(HTML, 'utf8');
html = replaceConst(html, 'QDATA', JSON.stringify(QDATA));
html = replaceConst(html, 'LESSONS', '/*__LESSONS__*/' + JSON.stringify(LESSONS));
fs.writeFileSync(HTML, html);

const nLessons = LEVELS.reduce((n, lv) => n + Object.keys(LESSONS[lv]).length, 0);
const nProblems = LEVELS.reduce((n, lv) => n + Object.values(problems[lv]).reduce((s, a) => s + a.length, 0), 0);
console.log(`✓ build: injected ${nProblems} problems and ${nLessons} lessons into public/obmep/index.html`);
