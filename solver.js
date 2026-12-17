/* MathFacile Collège — solver.js v2
   Moteur de résolution exact (fractions) pour les exercices scannés :
   calculs avec priorités/parenthèses/puissances, fractions irréductibles,
   équations linéaires et du 2nd degré, équations avec racine carrée,
   pourcentages, PGCD/PPCM, ensembles de nombres (N, Z, D, Q). */
const SOLVER = (() => {
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

  /* ---------- fractions exactes ---------- */
  function F(n, d) {
    if (d === 0) return null;
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  }
  const fAdd = (x, y) => F(x.n * y.d + y.n * x.d, x.d * y.d);
  const fSub = (x, y) => F(x.n * y.d - y.n * x.d, x.d * y.d);
  const fMul = (x, y) => F(x.n * y.n, x.d * y.d);
  const fDiv = (x, y) => (y.n === 0 ? null : F(x.n * y.d, x.d * y.n));
  const fPow = (x, k) => (k >= 0 ? F(Math.pow(x.n, k), Math.pow(x.d, k)) : (x.n === 0 ? null : F(Math.pow(x.d, -k), Math.pow(x.n, -k))));
  const fmt = (f) => (f.d === 1 ? String(f.n) : f.n + '/' + f.d);
  const approx = (f) => String(Math.round(f.n / f.d * 10000) / 10000).replace('.', ',');

  /* ---------- parseur d'expressions numériques ---------- */
  function evalNumeric(s, steps) {
    s = s.replace(/×/g, '*').replace(/·/g, '*').replace(/÷/g, '/').replace(/:/g, '/')
      .replace(/−/g, '-').replace(/–/g, '-').replace(/,/g, '.').replace(/\s+/g, '');
    if (!/^[\d.+\-*/()^]+$/.test(s) || !/\d/.test(s)) return null;
    /* a/b : c/d → (a/b) ÷ (c/d) : la division porte sur la fraction entière */
    s = s.replace(/(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)/g, '($1/$2)/($3/$4)');
    const tk = s.match(/(\d+\.?\d*|[+\-*/()^])/g);
    if (!tk) return null;
    let i = 0;
    const peek = () => tk[i];
    function expr() {
      let v = term();
      while (peek() === '+' || peek() === '-') {
        const op = tk[i++]; const r = term(); if (!r) return null;
        const res = op === '+' ? fAdd(v, r) : fSub(v, r);
        if (!res) return null;
        if (v.d === 1 && r.d === 1) steps.push(fmt(v) + ' ' + op + ' ' + fmt(r) + ' = ' + fmt(res));
        else steps.push(fmt(v) + (op === '+' ? ' + ' : ' − ') + fmt(r) + ' : dénominateur commun ' + lcm(v.d, r.d) + ' → ' + fmt(res));
        v = res;
      }
      return v;
    }
    function term() {
      let v = power();
      while (peek() === '*' || peek() === '/') {
        const op = tk[i++]; const r = power(); if (!r) return null;
        let res;
        if (op === '*') {
          res = fMul(v, r); if (!res) return null;
          const g = gcd(v.n * r.n, v.d * r.d);
          steps.push(fmt(v) + ' × ' + fmt(r) + ' = ' + (v.n * r.n) + '/' + (v.d * r.d) + (g > 1 ? ' → on simplifie par ' + g + ' : ' + fmt(res) : ''));
        } else {
          res = fDiv(v, r); if (!res) return null;
          steps.push(fmt(v) + ' ÷ ' + fmt(r) + ' : diviser = multiplier par l\'inverse → ' + fmt(v) + ' × ' + fmt(F(r.d, r.n)) + ' = ' + fmt(res));
        }
        v = res;
      }
      return v;
    }
    function power() {
      let v = atom();
      if (peek() === '^') {
        i++;
        let sign = 1;
        if (peek() === '-') { sign = -1; i++; }
        const k = sign * parseInt(tk[i++], 10);
        if (isNaN(k)) return null;
        const res = fPow(v, k); if (!res) return null;
        steps.push(fmt(v) + (k < 0 ? ' ^ (' + k + ') = 1/' + fmt(fPow(v, -k)) + ' = ' : ' ^ ' + k + ' = ') + fmt(res));
        v = res;
      }
      return v;
    }
    function atom() {
      const t = tk[i];
      if (t === '(') { i++; const v = expr(); if (!v || tk[i] !== ')') return null; i++; return v; }
      if (t === '-') { i++; const v = atom(); return v ? F(-v.n, v.d) : null; }
      if (t === '+') { i++; return atom(); }
      if (!t || !/^\d/.test(t)) return null;
      i++;
      return t.indexOf('.') < 0 ? F(parseInt(t, 10), 1) : F(Math.round(parseFloat(t) * 1000), 1000);
    }
    const v = expr();
    if (!v || i < tk.length) return null;
    return v;
  }

  /* ---------- côtés d'équation → a·x² + b·x + c ---------- */
  function parseSide(s) {
    s = s.replace(/\s+/g, '').replace(/²/g, '^2');
    let a2 = 0, a = 0, b = 0, sg = 1, i = 0;
    if (s[0] === '-') { sg = -1; i = 1; } else if (s[0] === '+') { i = 1; }
    const terms = s.slice(i).match(/[+-]?[^+-]+/g);
    if (!terms) return null;
    for (const t0 of terms) {
      let s2 = sg, t = t0;
      if (t[0] === '+') t = t.slice(1); else if (t[0] === '-') { s2 = -s2; t = t.slice(1); }
      let m;
      if (m = t.match(/^(\d*\.?\d*)\*?x\^2$/i)) a2 += s2 * (m[1] === '' ? 1 : parseFloat(m[1]));
      else if (m = t.match(/^(\d*\.?\d*)\*?x$/i)) a += s2 * (m[1] === '' ? 1 : parseFloat(m[1]));
      else if (/^\d+\.?\d*$/.test(t)) b += s2 * parseFloat(t);
      else return null;
    }
    return { a2, a, b };
  }

  function fmtRoot(f) { return fmt(f) + (f.d !== 1 ? ' ≈ ' + approx(f) : ''); }

  function quadraticSteps(A, B, C, steps) {
    const f = (v) => String(Math.round(v * 10000) / 10000).replace('.', ',');
    steps.push('Forme réduite : ' + A + 'x² ' + (B >= 0 ? '+ ' + B : '− ' + (-B)) + 'x ' + (C >= 0 ? '+ ' + C : '− ' + (-C)) + ' = 0');
    const D = B * B - 4 * A * C;
    steps.push('Discriminant : Δ = b² − 4ac = ' + f(B * B) + ' − 4 × ' + f(A) + ' × ' + f(C) + ' = ' + f(D));
    if (D < 0) { steps.push('Δ < 0 : pas de solution réelle.'); return []; }
    if (D === 0) {
      const x = F(-B, 2 * A);
      steps.push('Δ = 0 : une seule solution x = −b/(2a) = ' + fmtRoot(x));
      return [x];
    }
    steps.push('Δ > 0 : deux solutions x = (−b ± √Δ)/(2a).');
    const r = Math.sqrt(D);
    if (Number.isInteger(r)) {
      const x1 = F(-B + r, 2 * A), x2 = F(-B - r, 2 * A);
      steps.push('x₁ = (' + (-B) + ' + ' + r + ') / ' + (2 * A) + ' = ' + fmtRoot(x1));
      steps.push('x₂ = (' + (-B) + ' − ' + r + ') / ' + (2 * A) + ' = ' + fmtRoot(x2));
      return [x1, x2].sort((p, q) => p.n / p.d - q.n / q.d);
    }
    const x1 = (-B + r) / (2 * A), x2 = (-B - r) / (2 * A);
    steps.push('x₁ ≈ ' + f(x1) + '   et   x₂ ≈ ' + f(x2));
    return null;
  }

  /* ---------- équation (linéaire ou 2nd degré) ---------- */
  function equation(line) {
    let s = line.replace(/×/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/,/g, '.').replace(/\s+/g, '');
    if (!/x/i.test(s) || !s.includes('=')) return null;
    s = s.replace(/(\d)\*x/gi, '$1x');
    if (/[*()]/.test(s)) return null;
    const parts = s.split('=');
    if (parts.length !== 2) return null;
    const L = parseSide(parts[0]), R = parseSide(parts[1]);
    if (!L || !R) return null;
    const A = L.a2 - R.a2, B = L.a - R.a, C = L.b - R.b;
    const steps = ['Équation : ' + parts[0] + ' = ' + parts[1]];
    if (A === 0) {
      if (B === 0) return null;
      steps.push('On regroupe : les x d\'un côté, les nombres de l\'autre.');
      steps.push(B + 'x = ' + (-C));
      const x = F(-C, B);
      steps.push('On divise par ' + B + ' : x = ' + fmt(-C) + ' ÷ ' + fmt(B) + ' = ' + fmtRoot(x));
      const xv = x.n / x.d;
      steps.push('Vérification : à gauche ' + Math.round((L.a * xv + L.b) * 10000) / 10000 + ', à droite ' + Math.round((R.a * xv + R.b) * 10000) / 10000 + ' ✓');
      return [{ input: line, steps, answer: 'x = ' + fmtRoot(x) }];
    }
    steps.push('On passe tout dans le membre de gauche ( forme ax² + bx + c = 0 ).');
    const roots = quadraticSteps(A, B, C, steps);
    if (!roots || !roots.length) return [{ input: line, steps, answer: roots ? 'aucune solution réelle' : 'pas de solution réelle (Δ < 0)' }];
    const checked = roots.filter((x) => {
      const v = A * (x.n / x.d) * (x.n / x.d) + B * (x.n / x.d) + C;
      return Math.abs(v) < 1e-6;
    });
    steps.push('Vérification : on remplace x par chaque valeur dans l\'équation ✓');
    return [{ input: line, steps, answer: 'x = ' + checked.map(fmtRoot).join('  ou  x = ') }];
  }

  /* ---------- √(…) = … ---------- */
  function sqrtEquation(line) {
    const m = line.replace(/\s+/g, '').match(/(?:√|sqrt|racine)\(([^()]+)\)=(.+)$/i);
    if (!m || !/x/i.test(m[1]) || !/x/i.test(m[2])) return null;
    const inner = parseSide(m[1].replace(/,/g, '.')), rhs = parseSide(m[2].replace(/×/g, '*').replace(/,/g, '.'));
    if (!inner || !rhs || inner.a2 || rhs.a2) return null;
    const A = rhs.a * rhs.a;
    const B = 2 * rhs.a * rhs.b - inner.a;
    const C = rhs.b * rhs.b - inner.b;
    const steps = ['Équation : √(' + m[1] + ') = ' + m[2]];
    steps.push('On élève les deux membres au carré (condition : les deux membres doivent être positifs).');
    steps.push('Identité : (ax + b)² = a²x² + 2abx + b².');
    const roots = quadraticSteps(A, B, C, steps);
    if (!roots || !roots.length) return [{ input: line, steps, answer: roots ? 'aucune solution réelle' : 'pas de solution réelle (Δ < 0)' }];
    const ok = [];
    for (const x of roots) {
      const v = x.n / x.d;
      const g = inner.a * v + inner.b, d = rhs.a * v + rhs.b;
      if (g >= 0 && d >= 0 && Math.abs(Math.sqrt(g) - d) < 1e-6) ok.push(x);
      else steps.push('x = ' + fmtRoot(x) + ' : à rejeter — la vérification dans l\'équation de départ échoue (membre négatif ou inégal).');
    }
    if (!ok.length) return [{ input: line, steps, answer: 'aucune solution (toutes rejetées à la vérification)' }];
    return [{ input: line, steps, answer: 'x = ' + ok.map(fmtRoot).join('  ou  x = ') }];
  }

  /* ---------- ensembles de nombres ---------- */
  function membership(line) {
    if (!/[NZDQ]/.test(line) || !/∈|∉|…|\.\.|\?|=/.test(line)) return null;
    const out = [];
    for (let seg0 of line.split(';')) {
      const seg = seg0.replace(/\s+/g, '').replace(/,/g, '.');
      const m = seg.match(/^([+-]?\d+(?:\.\d+)?|[+-]?\d+\/\d+)(?:∈|∉|E|\?+|…+|\.\.+|=)([NZDQ])$/i);
      if (!m) continue;
      const num = m[1], S = m[2].toUpperCase();
      const isFrac = num.includes('/');
      const [fn, fd] = isFrac ? num.split('/').map(Number) : [0, 1];
      const v = isFrac ? fn / fd : parseFloat(num);
      const isInt = !isFrac && !num.includes('.');
      const isNat = isInt && v >= 0;
      let decFinite = !isFrac;
      if (isFrac) { let d = Math.abs(fd); while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; decFinite = d === 1; }
      const defs = {
        N: 'entiers naturels (0, 1, 2, …)', Z: 'entiers relatifs (…, −2, −1, 0, 1, …)',
        D: 'nombres décimaux (virgule finie)', Q: 'nombres rationnels (quotients de deux entiers)'
      };
      const inside = { N: isNat, Z: isInt, D: decFinite, Q: true };
      const steps = [
        'Rappel des ensembles :',
        '   N : ' + defs.N, '   Z : ' + defs.Z, '   D : ' + defs.D, '   Q : ' + defs.Q,
        num.replace('-', '−') + (inside[S] ? ' appartient bien à ' + S + '.' : ' n\'appartient pas à ' + S + '.')
      ];
      out.push({ input: seg0.trim(), steps, answer: (inside[S] ? 'Oui, ∈ ' + S : 'Non, ∉ ' + S) });
    }
    return out.length ? out : null;
  }

  /* ---------- pourcentages / PGCD / PPCM ---------- */
  function pourcentage(line) {
    const m = line.replace(/,/g, '.').match(/(\d+\.?\d*)\s*%\s*(?:de|du|des)\s*(\d+\.?\d*)/i);
    if (!m) return null;
    const p = parseFloat(m[1]), n = parseFloat(m[2]);
    return [{
      input: line, answer: String(Math.round(p * n / 100 * 10000) / 10000).replace('.', ','),
      steps: [p + ' % de ' + n + ' = ' + p + ' × ' + n + ' ÷ 100', '= ' + Math.round(p * n * 100) / 100 + ' ÷ 100', 'Astuce : prendre un pourcentage, c\'est multiplier par ' + p + '/100.']
    }];
  }
  function euclide(a, b) {
    const steps = []; let x = a, y = b;
    while (y) { steps.push(x + ' = ' + y + ' × ' + Math.floor(x / y) + ' + ' + (x % y)); const t = x % y; x = y; y = t; }
    return { steps, answer: String(x) };
  }
  function pgcdppcm(line) {
    if (!/pgcd|ppcm/i.test(line)) return null;
    const nums = line.match(/\d+/g);
    if (!nums || nums.length < 2) return null;
    const a = parseInt(nums[0]), b = parseInt(nums[1]);
    const e = euclide(a, b);
    if (/ppcm/i.test(line)) {
      const g = parseInt(e.answer);
      return [{ input: line, answer: 'PPCM = ' + (a * b / g), steps: ['On calcule d\'abord le PGCD par l\'algorithme d\'Euclide :', ...e.steps.map(s => '   ' + s), 'Puis PPCM = (a × b) ÷ PGCD = (' + a + ' × ' + b + ') ÷ ' + g + ' = ' + (a * b / g) + '.'] }];
    }
    return [{ input: line, answer: 'PGCD = ' + e.answer, steps: ['Algorithme d\'Euclide (divisions successives) :', ...e.steps.map(s => '   ' + s), 'Le PGCD est le dernier reste non nul : ' + e.answer + '.'] }];
  }

  /* ---------- calculs numériques (avec fractions exactes) ---------- */
  function tryNumeric(raw) {
    let s = raw.trim().replace(/[=:]\s*$/, '');
    s = s.replace(/(\d|\))\s*[xX×·]\s*(?=[\d(])/g, '$1*');
    const noLabel = s.replace(/^[A-Za-z]\s*=\s*/, '');
    if (noLabel.length && !/[a-z]/i.test(noLabel)) s = noLabel;
    if (/[a-z]/i.test(s)) return null;
    const parts = s.split('=');
    const cands = parts.map(p => p.trim()).filter(p => p.length >= 2 && /^[\d.+\-*/():^×÷·,\s−–]+$/.test(p) && /\d/.test(p) && /[+\-*/:^×÷:]/.test(p));
    if (!cands.length) return null;
    const out = [];
    for (const c of cands) {
      const steps = [];
      const v = evalNumeric(c, steps);
      if (!v) continue;
      steps.push('Résultat : ' + fmt(v) + (v.d !== 1 ? ' ≈ ' + approx(v) : ''));
      out.push({ input: (cands.length > 1 ? c + ' =' : raw.trim()), steps, answer: fmt(v) + (v.d !== 1 ? ' (≈ ' + approx(v) + ')' : '') });
    }
    return out.length ? out : null;
  }

  /* ---------- point d'entrée (gère les épreuves complètes) ---------- */
  function solve(text) {
    const results = [];
    let section = null;
    const lines = text.split(/\n+/).map(l => l.trim()).filter(Boolean);
    for (let raw of lines) {
      if (results.length >= 40) break;
      /* titres de sections d'une épreuve : Exercice 1, Partie A, Problème… */
      const hm = raw.match(/^(exercice|probl[eè]me|partie|activit[ée])\s*(n[°o]?\s*)?(\d+|[abAB])\b/i);
      if (hm && raw.length < 60) { section = 'Exercice ' + (parseInt(hm[3]) || hm[3].toUpperCase()); continue; }
      if (/^(page|d[ée]fi|à toi de jouer|nom|pr[ée]nom|classe|date)\b/i.test(raw) && raw.length < 40) continue;
      const line = raw.replace(/^\d+[).]\s*/, '')
        .replace(/^(calculer|résoudre|resoudre|calcule|simplifier|effectuer|compléter|recopie)( puis compléter par ∈ ou ∉| les? (calculs|fractions|équations?)( suivantes?| suivants?))?\s*(sans calculatrice)?\s*:?\s*/i, '');
      let r = membership(line);
      if (!r) r = pourcentage(line);
      if (!r) r = pgcdppcm(line);
      if (!r) r = sqrtEquation(line);
      if (!r) r = equation(line);
      if (!r) r = tryNumeric(line);
      if (r) (Array.isArray(r) ? r : [r]).forEach(function (item) {
        item.section = section;
        results.push(item);
      });
    }
    return results;
  }

  return { solve };
})();
