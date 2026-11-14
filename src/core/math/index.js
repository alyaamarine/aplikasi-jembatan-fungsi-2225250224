/**
 * core/math — parser rumus fungsi dan substitusi bertahap (F2, F3).
 * TypeScript-murni-gaya: tanpa React, three.js, Capacitor, atau DOM.
 *
 * @typedef {{kind:'num', value:number}
 *   | {kind:'var'}
 *   | {kind:'neg', arg:Expr}
 *   | {kind:'bin', op:'+'|'-'|'*'|'/'|'^', left:Expr, right:Expr}} Expr
 *
 * @typedef {'neg_times_pos'|'neg_times_neg'|'pos_times_pos'|'add_negative'|'subtract'|'add'} SkillTag
 * @typedef {{kind:'substitute'|'multiply'|'add'|'result', display:string, expected:number|null, skillTag?:SkillTag}} SubstStep
 * @typedef {{x:number, y:number, steps:SubstStep[]}} Evaluation
 */
import { clean, fmt, paren, MINUS } from './format.js';

export * from './format.js';

export class ParseError extends Error {}

function normalize(input) {
  let s = String(input).trim();
  s = s.replace(/^\s*(f|g|h)\s*\(\s*x\s*\)\s*=\s*/i, '');
  s = s.replace(/^\s*(f|g|h)\s*:\s*x\s*(->|→)\s*/i, '');
  s = s.replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/[÷:]/g, '/');
  s = s.replace(/X/g, 'x').replace(/\s+/g, '');
  return s;
}

function tokenize(s) {
  const tokens = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\d/.test(c) || (c === '.' && /\d/.test(s[i + 1] || ''))) {
      let j = i;
      while (j < s.length && /[\d.]/.test(s[j])) j++;
      const raw = s.slice(i, j);
      if ((raw.match(/\./g) || []).length > 1) throw new ParseError(`Angka "${raw}" tidak dikenali. Untuk desimal pakai satu titik, mis. 2.5`);
      tokens.push({ t: 'num', v: Number(raw) });
      i = j;
    } else if (c === 'x') { tokens.push({ t: 'x' }); i++; }
    else if ('+-*/^()'.includes(c)) { tokens.push({ t: c }); i++; }
    else throw new ParseError(`Simbol "${c}" tidak dikenali. Gunakan angka, x, + − × : ( ) dan ^.`);
  }
  // perkalian implisit: 3x, 2(x+1), x(…), )( , )x
  const out = [];
  for (let k = 0; k < tokens.length; k++) {
    const a = out[out.length - 1], b = tokens[k];
    if (a && (a.t === 'num' || a.t === 'x' || a.t === ')') && (b.t === 'x' || b.t === '(' || (b.t === 'num' && a.t !== 'num'))) {
      out.push({ t: '*' });
    }
    out.push(b);
  }
  return out;
}

/**
 * "f(x) = -3x + 2" atau "-3x+2" → AST.
 * @param {string} input
 * @returns {Expr}
 */
export function parse(input) {
  const s = normalize(input);
  if (!s) throw new ParseError('Rumus masih kosong.');
  const tk = tokenize(s);
  let p = 0;
  const peek = () => tk[p];
  const eat = (t) => {
    if (!tk[p] || tk[p].t !== t) throw new ParseError(t === ')' ? 'Kurung tutup ")" kurang.' : 'Rumus belum lengkap.');
    return tk[p++];
  };
  function expr() {
    let left = term();
    while (peek() && (peek().t === '+' || peek().t === '-')) {
      const op = tk[p++].t;
      left = { kind: 'bin', op, left, right: term() };
    }
    return left;
  }
  function term() {
    let left = unary();
    while (peek() && (peek().t === '*' || peek().t === '/')) {
      const op = tk[p++].t;
      left = { kind: 'bin', op, left, right: unary() };
    }
    return left;
  }
  function unary() {
    if (peek() && peek().t === '-') { p++; return { kind: 'neg', arg: unary() }; }
    if (peek() && peek().t === '+') { p++; return unary(); }
    return power();
  }
  function power() {
    const base = atom();
    if (peek() && peek().t === '^') { p++; return { kind: 'bin', op: '^', left: base, right: unary() }; }
    return base;
  }
  function atom() {
    const t = peek();
    if (!t) throw new ParseError('Rumus belum lengkap.');
    if (t.t === 'num') { p++; return { kind: 'num', value: t.v }; }
    if (t.t === 'x') { p++; return { kind: 'var' }; }
    if (t.t === '(') { p++; const e = expr(); eat(')'); return e; }
    throw new ParseError(`Ada tanda "${t.t}" yang posisinya kurang tepat.`);
  }
  const tree = expr();
  if (p < tk.length) throw new ParseError(`Ada tanda "${tk[p].t}" yang posisinya kurang tepat.`);
  return tree;
}

/** @param {Expr} e @param {number} x */
export function evaluate(e, x) {
  switch (e.kind) {
    case 'num': return e.value;
    case 'var': return x;
    case 'neg': return -evaluate(e.arg, x);
    case 'bin': {
      const a = evaluate(e.left, x), b = evaluate(e.right, x);
      switch (e.op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return a / b;
        case '^': return a ** b;
      }
    }
  }
  throw new Error('AST tidak valid');
}

/**
 * Bila rumus berbentuk ax + b, kembalikan {a, b}; selain itu null.
 * @param {Expr} e
 */
export function asLinear(e) {
  const f = (x) => evaluate(e, x);
  const b = clean(f(0));
  const a = clean(f(1) - f(0));
  const samples = [-3, -1, 2, 5, 10];
  if (![a, b].every(Number.isFinite)) return null;
  for (const x of samples) {
    if (Math.abs(f(x) - (a * x + b)) > 1e-9) return null;
  }
  return { a, b };
}

/** Tulisan rumus rapi: {a:-3,b:2} → "−3x + 2" */
export function linearToString({ a, b }) {
  let s;
  if (a === 0) return fmt(b);
  if (a === 1) s = 'x';
  else if (a === -1) s = `${MINUS}x`;
  else s = `${fmt(a)}x`;
  if (b > 0) s += ` + ${fmt(b)}`;
  if (b < 0) s += ` ${MINUS} ${fmt(-b)}`;
  return s;
}

function multiplyTag(a, x) {
  if (a < 0 && x < 0) return 'neg_times_neg';
  if (a < 0 || x < 0) return 'neg_times_pos';
  return 'pos_times_pos';
}

/**
 * Hitung f(x) untuk setiap anggota domain beserta langkahnya.
 * Untuk ax + b: substitusi → kali → tambah/kurang → pasangan (x, y).
 * Untuk rumus lain: substitusi → hasil.
 * @param {Expr} expr
 * @param {number[]} domain
 * @returns {Evaluation[]}
 */
export function evaluateSteps(expr, domain) {
  const lin = asLinear(expr);
  return domain.map((x) => {
    const y = clean(evaluate(expr, x));
    /** @type {SubstStep[]} */
    const steps = [];
    if (lin) {
      const { a, b } = lin;
      const ax = clean(a * x);
      const bPart = b === 0 ? '' : b > 0 ? ` + ${fmt(b)}` : ` ${MINUS} ${fmt(-b)}`;
      steps.push({ kind: 'substitute', display: `${fmt(a)} × ${paren(x)}${bPart}`, expected: null });
      steps.push({ kind: 'multiply', display: `${fmt(a)} × ${paren(x)}`, expected: ax, skillTag: multiplyTag(a, x) });
      if (b !== 0) {
        const tag = b < 0 ? 'subtract' : ax < 0 ? 'add_negative' : 'add';
        steps.push({ kind: 'add', display: `${fmt(ax)}${bPart}`, expected: y, skillTag: tag });
      }
    } else {
      steps.push({ kind: 'substitute', display: `x = ${paren(x)}`, expected: null });
    }
    steps.push({ kind: 'result', display: `(${fmt(x)}, ${fmt(y)})`, expected: y });
    return { x, y, steps };
  });
}

/**
 * Klasifikasi kesalahan jawaban siswa pada satu langkah.
 * @param {SubstStep} step @param {number|null} answer
 * @returns {{correct:boolean, errorType:null|'empty'|'sign'|'multiply'|'add'}}
 */
export function checkStep(step, answer) {
  if (answer == null || Number.isNaN(answer)) return { correct: false, errorType: 'empty' };
  const exp = step.expected;
  if (Math.abs(answer - exp) < 1e-9) return { correct: true, errorType: null };
  if (exp !== 0 && Math.abs(answer + exp) < 1e-9) return { correct: false, errorType: 'sign' };
  return { correct: false, errorType: step.kind === 'multiply' ? 'multiply' : 'add' };
}
