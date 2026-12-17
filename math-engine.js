/* MathFacile Collège — moteur d'exercices
   Chaque générateur retourne :
   { q: énoncé HTML, steps: [démarche], answer: string, check: (rep) => bool } */

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
const frac = (n, d) => { const g = pgcd(n, d) || 1; return [n / g, d / g]; };

const ENGINE = {};

function reg(classe, chapitre, titre, gen) {
  const key = classe + "|" + chapitre;
  (ENGINE[key] = ENGINE[key] || { classe, chapitre, titre, gens: [] }).gens.push(gen);
}

function exo(key) {
  const ch = ENGINE[key];
  return pick(ch.gens)();
}

/* ==================== 6e ==================== */

reg("6e", "operations", "Les 4 opérations et priorités", () => {
  const a = R(12, 60), b = R(3, 9), c = R(3, 9);
  const res = a + b * c;
  return {
    q: `Calculer : <b>${a} + ${b} × ${c}</b>`,
    steps: [
      `Règle : la multiplication est prioritaire sur l'addition.`,
      `On calcule d'abord ${b} × ${c} = ${b * c}.`,
      `Puis ${a} + ${b * c} = ${res}.`,
      `Résultat : <b>${res}</b>`
    ],
    answer: String(res),
    check: (r) => Number(r) === res
  };
});

reg("6e", "operations", "Les 4 opérations et priorités", () => {
  const a = R(50, 150), b = R(10, 49);
  const q = Math.floor(a / b), r = a % b;
  return {
    q: `Poser la division : <b>${a} ÷ ${b}</b> — donner le quotient et le reste.`,
    steps: [
      `On cherche combien de fois ${b} tient dans ${a}.`,
      `${b} × ${q} = ${b * q}, et ${b} × ${q + 1} = ${b * (q + 1)} > ${a}.`,
      `Le quotient est donc ${q} et le reste : ${a} − ${b * q} = ${r}.`,
      `Vérification : ${b} × ${q} + ${r} = ${b * q + r} = ${a}. ✔`
    ],
    answer: `q=${q} r=${r}`,
    check: (s) => { const m = s.replace(/\s/g, "").match(/q=?(\d+).*r=?(\d+)/i); return m && +m[1] === q && +m[2] === r; }
  };
});

reg("6e", "geometrie", "Périmètres et aires", () => {
  const L = R(4, 15), l = R(2, L - 1);
  const p = 2 * (L + l), s = L * l;
  return {
    q: `Un rectangle a pour longueur <b>${L} cm</b> et largeur <b>${l} cm</b>. Calculer son périmètre et son aire.`,
    steps: [
      `Périmètre d'un rectangle : P = 2 × (Longueur + Largeur).`,
      `P = 2 × (${L} + ${l}) = 2 × ${L + l} = <b>${p} cm</b>.`,
      `Aire d'un rectangle : A = Longueur × Largeur.`,
      `A = ${L} × ${l} = <b>${s} cm²</b>.`
    ],
    answer: `P=${p} A=${s}`,
    check: (s2) => { const m = s2.replace(/\s/g, "").match(/P=?(\d+).*A=?(\d+)/i); return m && +m[1] === p && +m[2] === s; }
  };
});

reg("6e", "proportionnalite", "Proportionnalité", () => {
  const prix = pick([150, 200, 250, 300, 400]), n = R(3, 7);
  const total = prix * n;
  return {
    q: `${n} cahiers coûtent <b>${total} F</b>. Quel est le prix d'un seul cahier ? (proportionnalité)`,
    steps: [
      `Situation de proportionnalité : le prix total est proportionnel au nombre de cahiers.`,
      `Prix d'un cahier = prix total ÷ nombre de cahiers.`,
      `Prix = ${total} ÷ ${n} = <b>${prix} F</b>.`,
      `Vérification : ${prix} × ${n} = ${total} ✔`
    ],
    answer: String(prix),
    check: (r) => Number(r) === prix
  };
});

reg("6e", "fractions", "Fractions : comparer et additionner", () => {
  const d = pick([2, 3, 4, 5, 6]);
  const n1 = R(1, d - 2), n2 = R(n1 + 1, d - 1);
  const [sn, sd] = frac(n1 + n2, d);
  return {
    q: `Calculer et simplifier : <b>${n1}/${d} + ${n2}/${d}</b>`,
    steps: [
      `Même dénominateur (${d}) : on additionne les numérateurs.`,
      `${n1}/${d} + ${n2}/${d} = (${n1} + ${n2})/${d} = ${n1 + n2}/${d}.`,
      n1 + n2 === sn ? `Cette fraction est déjà simplifiée.` : `Simplification par ${pgcd(n1 + n2, d)} : ${n1 + n2}/${d} = <b>${sn}/${sd}</b>.`
    ],
    answer: `${sn}/${sd}`,
    check: (s) => { const m = s.replace(/\s/g, "").match(/^(\d+)\/(\d+)$/); if (!m) return false; const [a, b] = frac(+m[1], +m[2]); return a === sn && b === sd; }
  };
});

/* ==================== 5e ==================== */

reg("5e", "nombres-decimaux", "Nombres décimaux : opérations", () => {
  const a = (R(10, 99) + R(1, 9) / 10).toFixed(1), b = (R(5, 40) + R(1, 9) / 10).toFixed(1);
  const s = (parseFloat(a) + parseFloat(b)).toFixed(1);
  return {
    q: `Calculer : <b>${a} + ${b}</b>`,
    steps: [
      `On aligne les virgules (unités sous unités, dixièmes sous dixièmes).`,
      `${a} + ${b} = ${s}.`,
      `Astuce : on peut calculer sans virgule puis remettre la virgule (1 chiffre après la virgule ici).`
    ],
    answer: s,
    check: (r) => parseFloat(r.replace(",", ".")) === parseFloat(s)
  };
});

reg("5e", "pourcentages", "Pourcentages", () => {
  const n = pick([200, 300, 400, 500, 800]), p = pick([10, 15, 20, 25]);
  const res = n * p / 100;
  return {
    q: `Une veste coûte <b>${n} F</b>. Elle est soldée à <b>${p} %</b>. Quel est le montant de la réduction ?`,
    steps: [
      `Prendre ${p} % de ${n} = multiplier par ${p}/100.`,
      `Réduction = ${n} × ${p} ÷ 100 = <b>${res} F</b>.`,
      `Nouveau prix (si demandé) = ${n} − ${res} = ${n - res} F.`
    ],
    answer: String(res),
    check: (r) => Number(r) === res
  };
});

reg("5e", "angles", "Angles : complémentaires et supplémentaires", () => {
  const type = pick(["comp", "supp"]);
  if (type === "comp") {
    const a = R(15, 75), b = 90 - a;
    return { q: `Un angle mesure <b>${a}°</b>. Quelle est la mesure de son <b>complément</b> ?`,
      steps: [`Deux angles sont complémentaires si leur somme vaut 90°.`, `Complément = 90° − ${a}° = <b>${b}°</b>.`],
      answer: b + "°", check: (r) => parseInt(r) === b };
  }
  const a = R(95, 165), b = 180 - a;
  return { q: `Un angle mesure <b>${a}°</b>. Quelle est la mesure de son <b>supplément</b> ?`,
    steps: [`Deux angles sont supplémentaires si leur somme vaut 180°.`, `Supplément = 180° − ${a}° = <b>${b}°</b>.`],
    answer: b + "°", check: (r) => parseInt(r) === b };
});

reg("5e", "fractions", "Fractions : multiplier et simplifier", () => {
  const [n1, d1] = [R(2, 5), R(2, 7)], n2 = R(2, 6), d2 = pick([d1, d1 + 1, d1 + 2]);
  const [pn, pd] = frac(n1 * n2, d1 * d2);
  return {
    q: `Calculer et simplifier : <b>${n1}/${d1} × ${n2}/${d2}</b>`,
    steps: [
      `On multiplie les numérateurs entre eux et les dénominateurs entre eux.`,
      `= (${n1} × ${n2}) / (${d1} × ${d2}) = ${n1 * n2}/${d1 * d2}.`,
      `Simplification par ${pgcd(n1 * n2, d1 * d2) || 1} : <b>${pn}/${pd}</b>.`
    ],
    answer: `${pn}/${pd}`,
    check: (s) => { const m = s.replace(/\s/g, "").match(/^(\d+)\/(\d+)$/); if (!m) return false; const [a, b] = frac(+m[1], +m[2]); return a === pn && b === pd; }
  };
});

/* ==================== 4e ==================== */

reg("4e", "nombres-relatifs", "Nombres relatifs : additions", () => {
  const a = R(-25, -5), b = R(5, 30);
  const s = a + b;
  return {
    q: `Calculer : <b>(${a}) + (+${b})</b>`,
    steps: [
      `Somme de deux nombres de signes contraires : on garde le signe du plus « fort » et on soustrait les distances à zéro.`,
      `Distance à zéro : |${a}| = ${-a} et |${b}| = ${b}.`,
      `Le nombre ${Math.abs(s) === s ? "positif" : "négatif"} l'emporte : résultat = <b>${s}</b>.`
    ],
    answer: String(s),
    check: (r) => Number(r) === s
  };
});

reg("4e", "equations", "Équations du 1er degré", () => {
  const x = R(2, 12), a = R(2, 9), b = R(1, 20);
  const c = a * x + b;
  return {
    q: `Résoudre l'équation : <b>${a}x + ${b} = ${c}</b>`,
    steps: [
      `On isole le terme en x : ${a}x = ${c} − ${b} = ${c - b}.`,
      `On divise les deux membres par ${a} : x = ${c - b} ÷ ${a}.`,
      `Solution : <b>x = ${x}</b>.`,
      `Vérification : ${a} × ${x} + ${b} = ${c} ✔`
    ],
    answer: `x=${x}`,
    check: (s) => { const m = s.replace(/\s/g, "").match(/x=?(-?\d+\.?\d*)/i); return m && parseFloat(m[1]) === x; }
  };
});

reg("4e", "pythagore", "Théorème de Pythagore", () => {
  const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
  const [a, b, c] = pick(triples);
  return {
    q: `ABC est un triangle rectangle en A avec AB = <b>${a} cm</b> et AC = <b>${b} cm</b>. Calculer BC (hypoténuse).`,
    steps: [
      `Le triangle est rectangle en A, donc l'hypoténuse est BC.`,
      `Théorème de Pythagore : BC² = AB² + AC².`,
      `BC² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}.`,
      `BC = √${c * c} = <b>${c} cm</b>.`
    ],
    answer: `${c}`,
    check: (r) => parseFloat(r) === c
  };
});

reg("4e", "puissances", "Puissances", () => {
  const a = R(2, 6), m = R(2, 4), n = R(2, 3);
  const res = Math.pow(a, m + n);
  return {
    q: `Simplifier puis calculer : <b>${a}<sup>${m}</sup> × ${a}<sup>${n}</sup></b>`,
    steps: [
      `Produit de puissances de même base : on additionne les exposants.`,
      `${a}<sup>${m}</sup> × ${a}<sup>${n}</sup> = ${a}<sup>${m}+${n}</sup> = ${a}<sup>${m + n}</sup>.`,
      `${a}<sup>${m + n}</sup> = <b>${res}</b>.`
    ],
    answer: String(res),
    check: (r) => Number(r) === res
  };
});

/* ==================== 3e ==================== */

reg("3e", "thales", "Théorème de Thalès", () => {
  const ab = pick([8, 10, 12, 14]), k = pick([2, 3, 4]), am = ab / k, bc = pick([6, 9, 12]), mn = bc / k;
  return {
    q: `Dans le triangle ABC, M est sur (AB) et N sur (AC), avec <b>(MN) ∥ (BC)</b>. On donne : AB = <b>${ab} cm</b>, AM = <b>${am} cm</b> et BC = <b>${bc} cm</b>. Calculer MN.`,
    steps: [
      `M ∈ (AB), N ∈ (AC) et (MN) ∥ (BC) : le théorème de Thalès s'applique.`,
      `Il donne l'égalité des rapports : AM/AB = MN/BC.`,
      `On remplace : ${am}/${ab} = MN/${bc}.`,
      `MN = ${bc} × ${am} ÷ ${ab} = ${bc} × ${am}/${ab} ÷ ${k}... calcul : MN = ${bc} ÷ ${k} = <b>${mn} cm</b>.`
    ],
    answer: String(mn),
    check: (r) => parseFloat(r) === mn
  };
});

reg("3e", "systemes", "Systèmes de 2 équations", () => {
  const x = R(2, 9), y = R(1, 8), a = R(1, 4), b = R(1, 4), c = a * x + b * y, d = x - y;
  return {
    q: `Résoudre le système : <b>${a}x + ${b}y = ${c}</b> et <b>x − y = ${d}</b>`,
    steps: [
      `Méthode par substitution : de la 2e équation, x = y + ${d}.`,
      `On remplace dans la 1re : ${a}(y + ${d}) + ${b}y = ${c}.`,
      `${a}y + ${a * d} + ${b}y = ${c} → ${a + b}y = ${c - a * d} → y = ${y}.`,
      `Puis x = ${y} + ${d} = ${x}.`,
      `Solution : <b>x = ${x} ; y = ${y}</b>.`
    ],
    answer: `x=${x};y=${y}`,
    check: (s) => { const m = s.replace(/\s/g, "").match(/x=?(-?\d+)[;,]y=?(-?\d+)/i); return m && +m[1] === x && +m[2] === y; }
  };
});

reg("3e", "trigonometrie", "Trigonométrie : cos, sin, tan", () => {
  const [adj, hyp] = pick([[3, 5], [4, 5], [6, 10], [8, 10]]);
  const cos = (adj / hyp);
  return {
    q: `Dans un triangle rectangle, le côté adjacent à l'angle α mesure <b>${adj} cm</b> et l'hypoténuse <b>${hyp} cm</b>. Calculer cos(α) (fraction simplifiée).`,
    steps: [
      `Définition : cos(α) = côté adjacent ÷ hypoténuse.`,
      `cos(α) = ${adj}/${hyp}.`,
      pgcd(adj, hyp) > 1 ? `Simplification : <b>${adj / pgcd(adj, hyp)}/${hyp / pgcd(adj, hyp)}</b>.` : `Fraction déjà irréductible : <b>${adj}/${hyp}</b>.`
    ],
    answer: `${adj / pgcd(adj, hyp)}/${hyp / pgcd(adj, hyp)}`,
    check: (s) => { const m = s.replace(/\s/g, "").match(/^(\d+)\/(\d+)$/); return m && +m[1] * hyp === +m[2] * adj; }
  };
});

reg("3e", "arithmetique", "PGCD et PPCM", () => {
  const a = R(12, 48), b = R(6, 36);
  const g = pgcd(a, b), p = a * b / g;
  return {
    q: `Calculer le <b>PGCD</b> et le <b>PPCM</b> de <b>${a}</b> et <b>${b}</b>.`,
    steps: [
      `Méthode : décomposition ou algorithme d'Euclide.`,
      `PGCD(${a} ; ${b}) = ${g}. (Plus grand diviseur commun.)`,
      `PPCM = (a × b) ÷ PGCD = (${a} × ${b}) ÷ ${g} = ${p}.`,
      `PGCD = <b>${g}</b> ; PPCM = <b>${p}</b>.`
    ],
    answer: `PGCD=${g};PPCM=${p}`,
    check: (s) => { const m = s.replace(/\s/g, "").match(/PGCD=?(\d+).*PPCM=?(\d+)/i); return m && +m[1] === g && +m[2] === p; }
  };
});

/* ---------- helpers de mise en forme (lycée) ---------- */
function polyStr(coeffs) {
  let s = "";
  for (const [co, sym] of coeffs) {
    if (co === 0) continue;
    const abs = Math.abs(co);
    const core = (sym && abs === 1 ? "" : abs) + sym;
    s += s === "" ? (co < 0 ? "−" + core : core) : (co < 0 ? " − " : " + ") + core;
  }
  return s || "0";
}
const numIn = (r) => { const m = String(r).match(/-?\d+(?:[.,]\d+)?/); return m ? Number(m[0].replace(",", ".")) : NaN; };
const parseXY = (r) => { const m = String(r).match(/x\s*=\s*(-?\d+(?:[.,]\d+)?)\s*[,;]\s*y\s*=\s*(-?\d+(?:[.,]\d+)?)/); return m ? [+m[1], +m[2]] : null; };

/* ==================== 2nde ==================== */

reg("2nde", "puissances", "Puissances et règles de calcul", () => {
  const a = R(2, 6), m = R(2, 4), n = R(2, 4);
  const res = Math.pow(a, m + n);
  return {
    q: `Simplifier sous forme de puissance puis calculer : <b>${a}^${m} × ${a}^${n}</b>`,
    steps: [`Règle : a^m × a^n = a^(m+n).`, `${a}^${m} × ${a}^${n} = ${a}^${m + n}.`, `Calcul : ${a}^${m + n} = ${res}.`],
    answer: String(res),
    check: (r) => Number(r) === res
  };
});

reg("2nde", "puissances", "Puissances et règles de calcul", () => {
  const a = R(2, 5), m = R(3, 6), n = R(2, 4);
  const res = Math.pow(a, m * n);
  return {
    q: `Simplifier puis calculer : <b>(${a}^${m})^${n}</b>`,
    steps: [`Règle : (a^m)^n = a^(m×n).`, `(${a}^${m})^${n} = ${a}^${m * n} = ${res}.`],
    answer: String(res),
    check: (r) => Number(r) === res
  };
});

reg("2nde", "developpement", "Développer et réduire", () => {
  const a = R(-6, 6) || 2, b = R(-6, 6) || -3;
  return {
    q: `Développer et réduire : <b>(x ${a < 0 ? "− " + (-a) : "+ " + a})(x ${b < 0 ? "− " + (-b) : "+ " + b})</b>`,
    steps: [
      `Double distribution : (x ${a < 0 ? "− " + (-a) : "+ " + a})(x ${b < 0 ? "− " + (-b) : "+ " + b}) = x² ${b < 0 ? "− " + (-b) + "x" : "+ " + b + "x"} ${a < 0 ? "− " + (-a) + "x" : "+ " + a + "x"} ${a * b < 0 ? "− " + (-a * b) : "+ " + a * b}.`,
      `On réduit : x² + (${a + b})x + (${a * b}).`
    ],
    answer: polyStr([[1, "x²"], [a + b, "x"], [a * b, ""]]),
    check: (r) => String(r).replace(/\s/g, "").replace(/[−–]/g, "-") === polyStr([[1, "x^2"], [a + b, "x"], [a * b, ""]]).replace(/\s/g, "").replace(/[−–]/g, "-")
  };
});

reg("2nde", "developpement", "Développer et réduire", () => {
  const a = R(-7, 7) || 3;
  return {
    q: `Développer : <b>(x ${a < 0 ? "− " + (-a) : "+ " + a})²</b>`,
    steps: [`Identité remarquable : (x + a)² = x² + 2ax + a².`, `Ici 2a = ${2 * a} et a² = ${a * a}.`],
    answer: polyStr([[1, "x²"], [2 * a, "x"], [a * a, ""]]),
    check: (r) => String(r).replace(/\s/g, "").replace(/[−–]/g, "-") === polyStr([[1, "x^2"], [2 * a, "x"], [a * a, ""]]).replace(/\s/g, "").replace(/[−–]/g, "-")
  };
});

reg("2nde", "factorisation", "Factoriser", () => {
  const a = R(-6, 6) || 2, b = R(-6, 6) || -4;
  const S = a + b, P = a * b;
  return {
    q: `Factoriser : <b>x² ${S < 0 ? "− " + (-S) : "+ " + S}x ${P < 0 ? "− " + (-P) : "+ " + P}</b>`,
    steps: [
      `On cherche deux nombres de produit ${P} et de somme ${S} : ce sont ${a} et ${b}.`,
      `Forme factorisée : (x ${a < 0 ? "− " + (-a) : "+ " + a})(x ${b < 0 ? "− " + (-b) : "+ " + b}).`,
      `Vérification en redéveloppant : x² + (${S})x + (${P}) ✓`
    ],
    answer: `(x ${a < 0 ? "− " + (-a) : "+ " + a})(x ${b < 0 ? "− " + (-b) : "+ " + b})`,
    check: (r) => String(r).replace(/\s/g, "").replace(/[−–]/g, "-").includes("(") && String(r).replace(/\s/g, "").replace(/[−–]/g, "-").includes(String(a)) && String(r).replace(/\s/g, "").replace(/[−–]/g, "-").includes(String(b))
  };
});

reg("2nde", "factorisation", "Factoriser", () => {
  const a = R(2, 12);
  return {
    q: `Factoriser : <b>x² − ${a * a}</b>`,
    steps: [`Identité : a² − b² = (a − b)(a + b).`, `Ici x² − ${a * a} = x² − ${a}².`, `Donc (x − ${a})(x + ${a}).`],
    answer: `(x − ${a})(x + ${a})`,
    check: (r) => { const s = String(r).replace(/\s/g, "").replace(/[−–]/g, "-"); return s === `(x-${a})(x+${a})` || s === `(x+${a})(x-${a})`; }
  };
});

reg("2nde", "equations-inequations", "Équations et inéquations", () => {
  const a = R(2, 9), b = R(-15, 15), x = R(-8, 8), c = a * x + b;
  return {
    q: `Résoudre l'inéquation : <b>${a}x ${b < 0 ? "− " + (-b) : "+ " + b} ≤ ${c}</b> (donner la borne)`,
    steps: [
      `On isole : ${a}x ≤ ${c} ${b < 0 ? "+ " + (-b) : "− " + b} = ${c - b}.`,
      `On divise par ${a} (positif : le sens ne change pas) : x ≤ ${c - b} ÷ ${a} = ${x}.`
    ],
    answer: `x ≤ ${x}`,
    check: (r) => numIn(r) === x
  };
});

reg("2nde", "equations-inequations", "Équations et inéquations", () => {
  const a = R(2, 9), b = R(-15, 15), x = R(-8, 8), c = a * x + b;
  return {
    q: `Résoudre : <b>${a}x ${b < 0 ? "− " + (-b) : "+ " + b} = ${c}</b>`,
    steps: [`${a}x = ${c} ${b < 0 ? "+ " + (-b) : "− " + b} = ${c - b}.`, `x = ${c - b} ÷ ${a} = ${x}.`],
    answer: `x = ${x}`,
    check: (r) => numIn(r) === x
  };
});

reg("2nde", "systemes", "Systèmes de deux équations", () => {
  const y = R(-6, 6), k = R(-5, 5), a = R(2, 5), x = y + k, b = R(2, 5), s = a * x + b * y;
  return {
    q: `Résoudre le système : <b>x − y = ${k}</b> et <b>${a}x + ${b}y = ${s}</b>`,
    steps: [
      `De la 1re équation : x = y + ${k}.`,
      `On remplace dans la 2e : ${a}(y + ${k}) + ${b}y = ${s} → ${a + b}y = ${s - a * k}.`,
      `y = ${y}, puis x = y + ${k} = ${x}.`
    ],
    answer: `x=${x};y=${y}`,
    check: (r) => { const p = parseXY(r); return p && p[0] === x && p[1] === y; }
  };
});

reg("2nde", "fonctions", "Fonctions : image et antécédent", () => {
  const a = R(2, 9), b = R(-12, 12), k = R(-6, 6), v = a * k + b;
  return {
    q: `Soit f(x) = ${a}x ${b < 0 ? "− " + (-b) : "+ " + b}. Calculer <b>f(${k})</b>`,
    steps: [`f(${k}) = ${a} × ${k} ${b < 0 ? "− " + (-b) : "+ " + b}.`, `= ${a * k} ${b < 0 ? "− " + (-b) : "+ " + b} = ${v}.`],
    answer: String(v),
    check: (r) => Number(r) === v
  };
});

reg("2nde", "fonctions", "Fonctions : image et antécédent", () => {
  const a = R(2, 9), b = R(-12, 12), x = R(-6, 6), c = a * x + b;
  return {
    q: `Soit f(x) = ${a}x ${b < 0 ? "− " + (-b) : "+ " + b}. Calculer l'antécédent de <b>${c}</b>`,
    steps: [`On résout ${a}x ${b < 0 ? "− " + (-b) : "+ " + b} = ${c}.`, `${a}x = ${c - b}, donc x = ${x}.`],
    answer: String(x),
    check: (r) => Number(r) === x
  };
});

reg("2nde", "statistiques", "Statistiques", () => {
  const n = R(5, 5), vals = Array.from({ length: n }, () => R(6, 18));
  const s = vals.reduce((u, v) => u + v, 0), m = Math.round(s / n * 10) / 10;
  return {
    q: `Calculer la moyenne des notes : <b>${vals.join(" ; ")}</b>`,
    steps: [`Somme : ${vals.join(" + ")} = ${s}.`, `Moyenne = ${s} ÷ ${n} = ${m}.`],
    answer: String(m),
    check: (r) => numIn(r) === m
  };
});

reg("2nde", "statistiques", "Statistiques", () => {
  const v1 = R(2, 5), v2 = R(2, 5), e1 = R(2, 6), e2 = R(2, 6);
  const m = Math.round((v1 * e1 + v2 * e2) / (e1 + e2) * 10) / 10;
  return {
    q: `Moyenne pondérée : la valeur ${v1} a l'effectif ${e1}, la valeur ${v2} a l'effectif ${e2}.`,
    steps: [`Somme des valeurs pondérées : ${v1}×${e1} + ${v2}×${e2} = ${v1 * e1 + v2 * e2}.`, `Effectif total : ${e1 + e2}.`, `Moyenne = ${v1 * e1 + v2 * e2} ÷ ${e1 + e2} = ${m}.`],
    answer: String(m),
    check: (r) => numIn(r) === m
  };
});

/* ==================== 1ère ==================== */

reg("1ere", "second-degre", "Équations du second degré", () => {
  const r1 = R(-6, 6), r2 = R(-6, 6), S = r1 + r2, P = r1 * r2;
  return {
    q: `Résoudre : <b>x² ${S < 0 ? "− " + (-S) : "+ " + S}x ${P < 0 ? "− " + (-P) : "+ " + P} = 0</b>`,
    steps: [
      `Δ = b² − 4ac = ${S * S} − 4 × ${P} = ${S * S - 4 * P}.`,
      `√Δ = ${Math.abs(r1 - r2)}.`,
      `x₁ = (${(-S)} + ${Math.abs(r1 - r2)}) / 2 = ${Math.max(r1, r2)}   et   x₂ = (${(-S)} − ${Math.abs(r1 - r2)}) / 2 = ${Math.min(r1, r2)}.`
    ],
    answer: `x=${Math.max(r1, r2)} ou x=${Math.min(r1, r2)}`,
    check: (r) => String(r).includes(String(Math.max(r1, r2))) && String(r).includes(String(Math.min(r1, r2)))
  };
});

reg("1ere", "second-degre", "Équations du second degré", () => {
  const a = R(2, 3), r1 = R(-5, 5), r2 = R(-5, 5);
  const b = -a * (r1 + r2), c = a * r1 * r2, D = b * b - 4 * a * c;
  return {
    q: `Résoudre : <b>${a}x² ${b < 0 ? "− " + (-b) : "+ " + b}x ${c < 0 ? "− " + (-c) : "+ " + c} = 0</b>`,
    steps: [
      `Δ = (${b})² − 4 × ${a} × (${c}) = ${D}.`,
      `√Δ = ${Math.abs(r1 - r2)}.`,
      `x₁ = (${(-b)} + ${Math.abs(r1 - r2)}) / ${2 * a} = ${Math.max(r1, r2)}   et   x₂ = (${(-b)} − ${Math.abs(r1 - r2)}) / ${2 * a} = ${Math.min(r1, r2)}.`
    ],
    answer: `x=${Math.max(r1, r2)} ou x=${Math.min(r1, r2)}`,
    check: (r) => String(r).includes(String(Math.max(r1, r2))) && String(r).includes(String(Math.min(r1, r2)))
  };
});

reg("1ere", "suites-arithmetiques", "Suites arithmétiques", () => {
  const u0 = R(-5, 10), r = R(-6, 8), n = R(4, 12), un = u0 + n * r;
  return {
    q: `Suite arithmétique de premier terme u₀ = ${u0} et de raison r = ${r}. Calculer <b>u${n}</b>`,
    steps: [`Formule : u_n = u₀ + n×r.`, `u${n} = ${u0} + ${n} × ${r} = ${un}.`],
    answer: String(un),
    check: (r2) => Number(r2) === un
  };
});

reg("1ere", "suites-arithmetiques", "Suites arithmétiques", () => {
  const u1 = R(2, 10), r = R(2, 7), n = R(5, 10), un = u1 + (n - 1) * r, S = n * (u1 + un) / 2;
  return {
    q: `Suite arithmétique : u₁ = ${u1}, r = ${r}. Calculer la somme <b>S = u₁ + u₂ + … + u${n}</b>`,
    steps: [`Dernier terme : u${n} = ${u1} + ${n - 1} × ${r} = ${un}.`, `Somme : S = n × (u₁ + u${n}) / 2 = ${n} × (${u1} + ${un}) / 2 = ${S}.`],
    answer: String(S),
    check: (r2) => Number(r2) === S
  };
});

reg("1ere", "suites-geometriques", "Suites géométriques", () => {
  const u0 = R(2, 6), q = R(2, 3), n = R(3, 6), un = Math.pow(u0, 1) * Math.pow(q, n);
  return {
    q: `Suite géométrique : u₀ = ${u0}, q = ${q}. Calculer <b>u${n}</b>`,
    steps: [`Formule : u_n = u₀ × q^n.`, `u${n} = ${u0} × ${q}^${n} = ${un}.`],
    answer: String(un),
    check: (r2) => Number(r2) === un
  };
});

reg("1ere", "suites-geometriques", "Suites géométriques", () => {
  const u0 = R(2, 5), q = R(2, 3), n = R(3, 5), un = u0 * Math.pow(q, n), S = u0 * (Math.pow(q, n + 1) - 1) / (q - 1);
  return {
    q: `Suite géométrique : u₀ = ${u0}, q = ${q}. Calculer <b>S = u₀ + u₁ + … + u${n}</b>`,
    steps: [`Somme : S = u₀ × (q^(n+1) − 1) / (q − 1).`, `S = ${u0} × (${q}^${n + 1} − 1) / ${q - 1} = ${u0} × ${Math.pow(q, n + 1) - 1} / ${q - 1} = ${S}.`],
    answer: String(S),
    check: (r2) => Number(r2) === S
  };
});

reg("1ere", "derivation", "Dérivation", () => {
  const a = R(1, 4), b = R(-5, 5), c = R(-9, 9), d = R(-9, 9);
  return {
    q: `Dériver : <b>f(x) = ${polyStr([[a, "x³"], [b, "x²"], [c, "x"], [d, ""]])}</b>`,
    steps: [`Règle : (x^n)' = n x^(n-1).`, `f'(x) = ${polyStr([[3 * a, "x²"], [2 * b, "x"], [c, ""]])}.`],
    answer: polyStr([[3 * a, "x^2"], [2 * b, "x"], [c, ""]]),
    check: (r) => String(r).replace(/\s/g, "").replace(/[−–]/g, "-") === polyStr([[3 * a, "x^2"], [2 * b, "x"], [c, ""]]).replace(/\s/g, "").replace(/[−–]/g, "-")
  };
});

reg("1ere", "derivation", "Dérivation", () => {
  const a = R(2, 5), b = R(-8, 8), c = R(-9, 9), k = R(1, 5), v = 2 * a * k + b;
  return {
    q: `Soit f(x) = ${polyStr([[a, "x²"], [b, "x"], [c, ""]])}. Calculer <b>f'(${k})</b>`,
    steps: [`f'(x) = ${polyStr([[2 * a, "x"], [b, ""]])}.`, `f'(${k}) = ${2 * a} × ${k} ${b < 0 ? "− " + (-b) : "+ " + b} = ${v}.`],
    answer: String(v),
    check: (r2) => Number(r2) === v
  };
});

reg("1ere", "probabilites", "Probabilités", () => {
  const k = R(2, 4), fav = 6 - k;
  return {
    q: `On lance un dé équilibré à 6 faces. Quelle est la probabilité d'obtenir un nombre <b>strictement supérieur à ${k}</b> ? (fraction simplifiée)`,
    steps: [`Cas favorables : ${Array.from({ length: fav }, (_, i) => k + 1 + i).join(", ")} → ${fav} cas.`, `Cas possibles : 6.`, `P = ${fav}/6 = ${frac(fav, 6)[0]}/${frac(fav, 6)[1]}.`],
    answer: `${frac(fav, 6)[0]}/${frac(fav, 6)[1]}`,
    check: (r) => { const m = String(r).match(/(\d+)\s*\/\s*(\d+)/); return m && +m[1] * frac(fav, 6)[1] === frac(fav, 6)[0] * +m[2]; }
  };
});

reg("1ere", "probabilites", "Probabilités", () => {
  const total = pick([6, 8, 10, 12]), bleu = R(1, total - 1), f = frac(bleu, total);
  return {
    q: `Une urne contient ${total} billes indiscernables au toucher, dont ${bleu} bleues. Probabilité de tirer une bleue ? (fraction simplifiée)`,
    steps: [`Cas favorables : ${bleu}.`, `Cas possibles : ${total}.`, `P = ${bleu}/${total} = ${f[0]}/${f[1]}.`],
    answer: `${f[0]}/${f[1]}`,
    check: (r) => { const m = String(r).match(/(\d+)\s*\/\s*(\d+)/); return m && +m[1] * f[1] === f[0] * +m[2]; }
  };
});

reg("1ere", "evolutions", "Pourcentages et évolutions", () => {
  const P = R(2, 8) * 1000, t = R(1, 3) * 10, v = Math.round(P * (1 + t / 100));
  return {
    q: `Un prix de <b>${P} F</b> augmente de <b>${t} %</b>. Quel est le nouveau prix ?`,
    steps: [`Coefficient multiplicateur : 1 + ${t}/100 = ${(1 + t / 100).toFixed(2)}.`, `Nouveau prix : ${P} × ${(1 + t / 100).toFixed(2)} = ${v} F.`],
    answer: String(v),
    check: (r) => Number(r) === v
  };
});

reg("1ere", "evolutions", "Pourcentages et évolutions", () => {
  const P = R(2, 6) * 1000, t1 = R(1, 2) * 10, t2 = R(1, 2) * 10, v = Math.round(P * (1 + t1 / 100) * (1 - t2 / 100) * 100) / 100;
  return {
    q: `Un prix de <b>${P} F</b> augmente de ${t1} % puis baisse de ${t2} %. Prix final ? (arrondi à 0,01)`,
    steps: [`Coefficients : ${(1 + t1 / 100).toFixed(2)} puis ${(1 - t2 / 100).toFixed(2)}.`, `Coefficient global : ${(1 + t1 / 100).toFixed(2)} × ${(1 - t2 / 100).toFixed(2)} = ${(1 + t1 / 100).toFixed(2) * (1 - t2 / 100).toFixed(2) * 1}.`, `Prix final : ${P} × ... = ${v} F.`],
    answer: String(v),
    check: (r) => !isNaN(numIn(r)) && Math.abs(numIn(r) - v) < 0.01
  };
});

/* ==================== Terminale A · B (littéraire) ==================== */

reg("tleab", "evolutions", "Évolutions et indices", () => {
  const P = R(3, 9) * 1000, t = R(2, 5) * 5, v = Math.round(P * Math.pow(1 + t / 100, 2));
  return {
    q: `Un capital de <b>${P} F</b> est placé à <b>${t} % par an</b> (intérêts composés). Valeur après 2 ans ?`,
    steps: [`Coefficient annuel : ${(1 + t / 100).toFixed(2)}.`, `Après 2 ans : ${P} × ${(1 + t / 100).toFixed(2)}² = ${P} × ${Math.pow(1 + t / 100, 2).toFixed(4)} = ${v} F.`],
    answer: String(v),
    check: (r) => Math.abs(Number(r) - v) < 1
  };
});

reg("tleab", "evolutions", "Évolutions et indices", () => {
  const P = R(4, 9) * 1000, t = R(2, 5) * 5, n = R(2, 4), i = P * t / 100 * n;
  return {
    q: `Intérêts simples : un capital de <b>${P} F</b> est placé à <b>${t} %</b> pendant <b>${n} ans</b>. Intérêts totaux ?`,
    steps: [`Intérêts d'une année : ${P} × ${t}/100 = ${P * t / 100} F.`, `Pour ${n} ans : ${P * t / 100} × ${n} = ${i} F.`],
    answer: String(i),
    check: (r) => Number(r) === i
  };
});

reg("tleab", "suites", "Suites (épargne, prêts)", () => {
  const u0 = R(5, 15) * 1000, r = R(1, 4) * 500, n = R(4, 8), un = u0 + n * r;
  return {
    q: `Un élève épargne ${u0} F et ajoute <b>${r} F chaque mois</b> (suite arithmétique). Combien a-t-il après <b>${n} mois</b> ?`,
    steps: [`Suite arithmétique de raison ${r}.`, `u${n} = ${u0} + ${n} × ${r} = ${un} F.`],
    answer: String(un),
    check: (r2) => Number(r2) === un
  };
});

reg("tleab", "suites", "Suites (épargne, prêts)", () => {
  const u1 = R(2, 5) * 1000, r = R(1, 3) * 500, n = R(5, 8), un = u1 + (n - 1) * r, S = n * (u1 + un) / 2;
  return {
    q: `Épargne : 1er mois ${u1} F, puis ${r} F de plus chaque mois. Total épargné sur <b>${n} mois</b> ?`,
    steps: [`Dernier mois : u${n} = ${u1} + ${n - 1} × ${r} = ${un} F.`, `Total : n × (1er + dernier)/2 = ${n} × (${u1} + ${un})/2 = ${S} F.`],
    answer: String(S),
    check: (r2) => Number(r2) === S
  };
});

reg("tleab", "statistiques", "Statistiques", () => {
  const vals = Array.from({ length: 7 }, () => R(5, 18)).sort((a, b) => a - b);
  return {
    q: `Voici une série triée : <b>${vals.join(" ; ")}</b>. Quelle est la <b>médiane</b> ?`,
    steps: [`7 valeurs (impair) : la médiane est la 4e valeur.`, `Médiane = ${vals[3]}.`],
    answer: String(vals[3]),
    check: (r) => Number(r) === vals[3]
  };
});

reg("tleab", "statistiques", "Statistiques", () => {
  const v1 = R(2, 5), e1 = R(2, 6), v2 = R(6, 9), e2 = R(2, 6);
  const m = Math.round((v1 * e1 + v2 * e2) / (e1 + e2) * 10) / 10;
  return {
    q: `Moyenne pondérée : valeur ${v1} (effectif ${e1}), valeur ${v2} (effectif ${e2}).`,
    steps: [`${v1}×${e1} + ${v2}×${e2} = ${v1 * e1 + v2 * e2}.`, `Effectif total : ${e1 + e2}.`, `Moyenne = ${m}.`],
    answer: String(m),
    check: (r) => numIn(r) === m
  };
});

reg("tleab", "probabilites", "Probabilités", () => {
  const total = pick([8, 10, 12]), rouges = R(2, total - 2), f = frac(rouges, total);
  return {
    q: `Une urne contient ${total} jetons dont ${rouges} rouges. Probabilité de tirer un rouge ? (fraction simplifiée)`,
    steps: [`Favorables : ${rouges}. Possibles : ${total}.`, `P = ${rouges}/${total} = ${f[0]}/${f[1]}.`],
    answer: `${f[0]}/${f[1]}`,
    check: (r) => { const m = String(r).match(/(\d+)\s*\/\s*(\d+)/); return m && +m[1] * f[1] === f[0] * +m[2]; }
  };
});

reg("tleab", "equations", "Équations et inéquations", () => {
  const a = R(2, 9), b = R(-15, 15), x = R(-8, 8), c = a * x + b;
  return {
    q: `Résoudre : <b>${a}x ${b < 0 ? "− " + (-b) : "+ " + b} = ${c}</b>`,
    steps: [`${a}x = ${c - b}.`, `x = ${x}.`],
    answer: `x = ${x}`,
    check: (r) => numIn(r) === x
  };
});

reg("tleab", "equations", "Équations et inéquations", () => {
  const a = R(3, 8), b = R(-10, 10), x = R(-6, 6), c = R(1, 3), d = (a - c) * x + b;
  return {
    q: `Résoudre : <b>${a}x ${b < 0 ? "− " + (-b) : "+ " + b} = ${c}x ${d < 0 ? "− " + (-d) : "+ " + d}</b>`,
    steps: [`On regroupe : ${a - c}x = ${d - b}.`, `x = ${x}.`],
    answer: `x = ${x}`,
    check: (r) => numIn(r) === x
  };
});

/* ==================== Terminale C · D (scientifique) ==================== */

reg("tlecd", "limites", "Limites", () => {
  const a = R(1, 4), x0 = R(1, 4), b = R(-8, 8), m = b + a * x0, c = -m * x0;
  return {
    q: `Calculer : <b>lim (x→${x0}) (${polyStr([[a, "x²"], [b, "x"], [c, ""]])}) / (x − ${x0})</b>`,
    steps: [
      `En x = ${x0}, numérateur et dénominateur s'annulent : forme 0/0 → on factorise.`,
      `On factorise le numérateur par (x − ${x0}) : ${polyStr([[a, "x²"], [b, "x"], [c, ""]])} = (x − ${x0})(${a}x ${m < 0 ? "− " + (-m) : "+ " + m}).`,
      `On simplifie puis on remplace x par ${x0} : ${a} × ${x0} ${m < 0 ? "− " + (-m) : "+ " + m} = ${a * x0 + m}.`
    ],
    answer: String(a * x0 + m),
    check: (r) => numIn(r) === a * x0 + m
  };
});

reg("tlecd", "limites", "Limites", () => {
  const a = R(2, 6), b = R(-9, 9);
  return {
    q: `Calculer : <b>lim (x→+∞) (${polyStr([[a, "x³"], [b, "x"], [1, ""]])}) / (${a}x³)</b>`,
    steps: [`On factorise par x³ : (${a}x³ + ${b}x + 1)/(${a}x³) = (${a} + ${b}/x² + 1/x³)/${a}.`, `Quand x→+∞, ${b}/x² → 0 et 1/x³ → 0.`, `Limite = ${a}/${a} = 1.`],
    answer: "1",
    check: (r) => numIn(r) === 1
  };
});

reg("tlecd", "derivees", "Dérivées et étude de fonctions", () => {
  const a = R(1, 4), b = R(-5, 5), c = R(-9, 9), d = R(-9, 9);
  return {
    q: `Dériver : <b>f(x) = ${polyStr([[a, "x³"], [b, "x²"], [c, "x"], [d, ""]])}</b>`,
    steps: [`f'(x) = ${polyStr([[3 * a, "x²"], [2 * b, "x"], [c, ""]])}.`],
    answer: polyStr([[3 * a, "x^2"], [2 * b, "x"], [c, ""]]),
    check: (r) => String(r).replace(/\s/g, "").replace(/[−–]/g, "-") === polyStr([[3 * a, "x^2"], [2 * b, "x"], [c, ""]]).replace(/\s/g, "").replace(/[−–]/g, "-")
  };
});

reg("tlecd", "derivees", "Dérivées et étude de fonctions", () => {
  const a = R(2, 5), b = R(-8, 8), k = R(1, 5), v = 2 * a * k + b;
  return {
    q: `Soit f(x) = ${polyStr([[a, "x²"], [b, "x"], [1, ""]])}. Calculer <b>f'(${k})</b> (nombre dérivé)`,
    steps: [`f'(x) = ${polyStr([[2 * a, "x"], [b, ""]])}.`, `f'(${k}) = ${v}.`],
    answer: String(v),
    check: (r) => Number(r) === v
  };
});

reg("tlecd", "exponentielle", "Exponentielle", () => {
  const a = R(1, 3), b = R(-4, 6), k = a * R(1, 4) + b, x = (k - b) / a;
  return {
    q: `Résoudre : <b>e^(${a < 1 ? "" : a}x ${b < 0 ? "− " + (-b) : "+ " + b}) = e^${k}</b>`,
    steps: [`La fonction exp est strictement croissante donc injective : ${a}x ${b < 0 ? "− " + (-b) : "+ " + b} = ${k}.`, `${a}x = ${k - b}, donc x = ${x}.`],
    answer: `x = ${x}`,
    check: (r) => numIn(r) === x
  };
});

reg("tlecd", "exponentielle", "Exponentielle", () => {
  const k = pick([2, 3, 5, 8, 10]), v = Math.round(Math.log(k) * 1000) / 1000;
  return {
    q: `Résoudre : <b>e^x = ${k}</b> (donner x = ln(${k}) arrondi à 0,001)`,
    steps: [`La solution est x = ln(${k}).`, `ln(${k}) ≈ ${v}.`],
    answer: `ln(${k}) ≈ ${v}`,
    check: (r) => Math.abs(numIn(r) - v) < 0.01
  };
});

reg("tlecd", "logarithme", "Logarithme népérien", () => {
  const k = pick([1, 2, 3, 4]), v = Math.round(Math.exp(k) * 100) / 100;
  return {
    q: `Résoudre : <b>ln(x) = ${k}</b> (arrondi à 0,01)`,
    steps: [`ln est la réciproque de exp : x = e^${k}.`, `x ≈ ${v}.`],
    answer: `x ≈ ${v}`,
    check: (r) => Math.abs(numIn(r) - v) < 0.01
  };
});

reg("tlecd", "logarithme", "Logarithme népérien", () => {
  const a = R(2, 6), b = R(2, 6), p = a * b;
  return {
    q: `Résoudre : <b>ln(x) + ln(${a}) = ln(${p})</b>`,
    steps: [`ln(x) = ln(${p}) − ln(${a}).`, `Règle : ln a − ln b = ln(a/b), donc ln(x) = ln(${p}/${a}).`, `x = ${p}/${a} = ${b}.`],
    answer: `x = ${b}`,
    check: (r) => numIn(r) === b
  };
});

reg("tlecd", "integrales", "Primitives et intégrales", () => {
  const a = R(2, 6), n = pick([2, 3, 4]), b = R(-8, 8);
  return {
    q: `Donner une primitive de : <b>f(x) = ${polyStr([[a, "x^" + n], [b, "x"]])}</b>`,
    steps: [`Règle : une primitive de x^n est x^(n+1)/(n+1).`, `F(x) = ${a}x^${n + 1}/${n + 1} ${b < 0 ? "− " + (-b) + "x²/2" : "+ " + b + "x²/2"}.`],
    answer: `${a * (n + 1 === 2 ? 1 : 1)}x^${n + 1}/${n + 1} ${b < 0 ? "− " : "+ "}${Math.abs(b)}x²/2`,
    check: (r) => String(r).includes("x^" + (n + 1)) && String(r).includes("/" + (n + 1))
  };
});

reg("tlecd", "integrales", "Primitives et intégrales", () => {
  const a = R(2, 5), b = R(-6, 9), k = R(1, 4), v = a * k * k / 2 + b * k;
  return {
    q: `Calculer : <b>∫₀^${k} (${polyStr([[a, "x"], [b, ""]])}) dx</b>`,
    steps: [`Une primitive : F(x) = ${a}/2 x² ${b < 0 ? "− " + (-b) : "+ " + b}x.`, `F(${k}) − F(0) = ${a / 2}×${k * k} ${b < 0 ? "− " + (-b * k) : "+ " + b * k} = ${v}.`],
    answer: String(v),
    check: (r) => numIn(r) === v
  };
});

reg("tlecd", "complexes", "Nombres complexes", () => {
  const a = R(-6, 6), b = R(-6, 6), c = R(-6, 6), d = R(-6, 6);
  return {
    q: `Calculer : <b>(${a} ${b < 0 ? "− " : "+ "}${Math.abs(b)}i) + (${c} ${d < 0 ? "− " : "+ "}${Math.abs(d)}i)</b> (forme algébrique)`,
    steps: [`Partie réelle : ${a} + ${c} = ${a + c}.`, `Partie imaginaire : ${b} + ${d} = ${b + d}.`],
    answer: `${a + c} ${b + d < 0 ? "− " : "+ "}${Math.abs(b + d)}i`,
    check: (r) => String(r).includes(String(a + c)) && String(r).includes(String(b + d))
  };
});

reg("tlecd", "complexes", "Nombres complexes", () => {
  const [a, b, m] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]);
  return {
    q: `Calculer le <b>module</b> de z = ${a} ${b < 0 ? "−" : "+"} ${Math.abs(b)}i`,
    steps: [`|z| = √(a² + b²) = √(${a * a} + ${b * b}) = √${a * a + b * b}.`, `|z| = ${m}.`],
    answer: String(m),
    check: (r) => Number(r) === m
  };
});

reg("tlecd", "suites", "Suites numériques", () => {
  const u0 = R(-4, 8), r = R(-7, 9), n = R(5, 12), un = u0 + n * r;
  return {
    q: `Suite arithmétique : u₀ = ${u0}, r = ${r}. Calculer <b>u${n}</b>`,
    steps: [`u${n} = u₀ + n×r = ${u0} + ${n}×${r} = ${un}.`],
    answer: String(un),
    check: (r2) => Number(r2) === un
  };
});

/* ==================== Terminale E · F (technique) ==================== */

reg("tleef", "suites", "Suites (gestion, production)", () => {
  const u1 = R(2, 6) * 100, r = R(1, 4) * 50, n = R(4, 8), un = u1 + (n - 1) * r;
  return {
    q: `Une production mensuelle commence à ${u1} unités et augmente de <b>${r} unités par mois</b>. Production du <b>${n}e mois</b> ?`,
    steps: [`Suite arithmétique de raison ${r}.`, `u${n} = ${u1} + ${n - 1} × ${r} = ${un}.`],
    answer: String(un),
    check: (r2) => Number(r2) === un
  };
});

reg("tleef", "derivees", "Dérivées", () => {
  const a = R(2, 5), b = R(-8, 8), c = R(-9, 9), k = R(1, 5), v = 2 * a * k + b;
  return {
    q: `Soit f(x) = ${polyStr([[a, "x²"], [b, "x"], [c, ""]])}. Calculer <b>f'(${k})</b>`,
    steps: [`f'(x) = ${polyStr([[2 * a, "x"], [b, ""]])}.`, `f'(${k}) = ${v}.`],
    answer: String(v),
    check: (r) => Number(r) === v
  };
});

reg("tleef", "derivees", "Dérivées", () => {
  const a = R(1, 3), b = R(-6, 6), c = R(-9, 9);
  return {
    q: `Dériver : <b>f(x) = ${polyStr([[a, "x³"], [b, "x²"], [c, "x"], [1, ""]])}</b>`,
    steps: [`f'(x) = ${polyStr([[3 * a, "x²"], [2 * b, "x"], [c, ""]])}.`],
    answer: polyStr([[3 * a, "x^2"], [2 * b, "x"], [c, ""]]),
    check: (r) => String(r).replace(/\s/g, "").replace(/[−–]/g, "-") === polyStr([[3 * a, "x^2"], [2 * b, "x"], [c, ""]]).replace(/\s/g, "").replace(/[−–]/g, "-")
  };
});

reg("tleef", "probabilites", "Probabilités", () => {
  const total = pick([10, 20, 25]), bonnes = R(4, total - 4), f = frac(bonnes, total);
  return {
    q: `Un lot de ${total} pièces contient ${bonnes} pièces conformes. Probabilité de tirer une pièce conforme ? (fraction simplifiée)`,
    steps: [`Favorables : ${bonnes}. Possibles : ${total}.`, `P = ${f[0]}/${f[1]}.`],
    answer: `${f[0]}/${f[1]}`,
    check: (r) => { const m = String(r).match(/(\d+)\s*\/\s*(\d+)/); return m && +m[1] * f[1] === f[0] * +m[2]; }
  };
});

reg("tleef", "stats-interets", "Statistiques et intérêts", () => {
  const C = R(2, 8) * 1000, t = R(2, 5) * 5, n = R(2, 4), i = C * t / 100 * n;
  return {
    q: `Intérêts simples : capital <b>${C} F</b> à <b>${t} %</b> pendant <b>${n} ans</b>. Intérêts ?`,
    steps: [`Par an : ${C} × ${t}/100 = ${C * t / 100} F.`, `Total : ${i} F.`],
    answer: String(i),
    check: (r) => Number(r) === i
  };
});

reg("tleef", "stats-interets", "Statistiques et intérêts", () => {
  const v1 = R(2, 5), e1 = R(2, 6), v2 = R(6, 9), e2 = R(2, 6);
  const m = Math.round((v1 * e1 + v2 * e2) / (e1 + e2) * 10) / 10;
  return {
    q: `Moyenne pondérée : valeur ${v1} (effectif ${e1}), valeur ${v2} (effectif ${e2}).`,
    steps: [`${v1}×${e1} + ${v2}×${e2} = ${v1 * e1 + v2 * e2}.`, `Total : ${e1 + e2}.`, `Moyenne = ${m}.`],
    answer: String(m),
    check: (r) => numIn(r) === m
  };
});

reg("tleef", "equations", "Équations", () => {
  const a = R(3, 9), b = R(-14, 14), x = R(-7, 7), c = a * x + b;
  return {
    q: `Résoudre : <b>${a}x ${b < 0 ? "− " + (-b) : "+ " + b} = ${c}</b>`,
    steps: [`${a}x = ${c - b}.`, `x = ${x}.`],
    answer: `x = ${x}`,
    check: (r) => numIn(r) === x
  };
});

/* ==================== Filières techniques : Électricité ==================== */

reg("tec-elec", "loi-ohm", "Loi d'Ohm", () => {
  const i = pick([0.5, 1, 1.5, 2, 2.5, 3, 4]), r = R(4, 40), u = r * i;
  return {
    q: `Un récepteur de résistance <b>${r} Ω</b> est traversé par un courant de <b>${i} A</b>. Calculer la tension <b>U</b> à ses bornes.`,
    steps: [`Loi d'Ohm : U = R × I.`, `U = ${r} × ${i} = ${u} V.`],
    answer: `${u}`,
    check: (r2) => numIn(r2) === u
  };
});

reg("tec-elec", "loi-ohm", "Loi d'Ohm", () => {
  const r = pick([10, 12, 20, 24, 25, 40, 50]), i = pick([0.5, 1, 2, 3, 4]), u = r * i;
  return {
    q: `Sous une tension de <b>${u} V</b>, un dipôle de résistance <b>${r} Ω</b> est parcouru par un courant d'intensité <b>I</b>. Calculer <b>I</b>.`,
    steps: [`Loi d'Ohm : U = R × I donc I = U / R.`, `I = ${u} / ${r} = ${i} A.`],
    answer: `${i}`,
    check: (r2) => numIn(r2) === i
  };
});

reg("tec-elec", "puissance", "Puissance et énergie électrique", () => {
  const i = pick([2, 3, 4, 5]), u = pick([12, 24, 220]), p = u * i;
  return {
    q: `Un appareil fonctionne sous <b>${u} V</b> et est traversé par <b>${i} A</b>. Calculer sa puissance <b>P</b>.`,
    steps: [`Formule : P = U × I.`, `P = ${u} × ${i} = ${p} W.`],
    answer: `${p}`,
    check: (r2) => numIn(r2) === p
  };
});

reg("tec-elec", "puissance", "Puissance et énergie électrique", () => {
  const p = pick([60, 100, 200, 500, 1000]), h = R(2, 8), prix = pick([120, 150, 180]);
  const wh = p * h, kwh = wh / 1000, cout = kwh * prix;
  return {
    q: `Un appareil de <b>${p} W</b> fonctionne pendant <b>${h} heures</b>. Prix du facteur : <b>${prix} F/kWh</b>. Calculer le <b>coût</b> de cette utilisation.`,
    steps: [
      `Énergie : W = P × t = ${p} × ${h} = ${wh} Wh = ${kwh} kWh.`,
      `Coût : ${kwh} × ${prix} = ${cout} F.`
    ],
    answer: `${cout}`,
    check: (r2) => numIn(r2) === cout
  };
});

reg("tec-elec", "resistances", "Résistances en série et en parallèle", () => {
  const r1 = R(10, 60), r2 = R(10, 60), rs = r1 + r2;
  return {
    q: `Deux résistances <b>R₁ = ${r1} Ω</b> et <b>R₂ = ${r2} Ω</b> sont montées <b>en série</b>. Résistance équivalente ?`,
    steps: [`En série : R_eq = R₁ + R₂.`, `R_eq = ${r1} + ${r2} = ${rs} Ω.`],
    answer: `${rs}`,
    check: (r2) => numIn(r2) === rs
  };
});

reg("tec-elec", "resistances", "Résistances en série et en parallèle", () => {
  const [r1, r2, rp] = pick([[6, 3, 2], [12, 4, 3], [6, 12, 4], [20, 5, 4], [15, 10, 6], [30, 20, 12]]);
  return {
    q: `Deux résistances <b>R₁ = ${r1} Ω</b> et <b>R₂ = ${r2} Ω</b> sont montées <b>en parallèle</b>. Résistance équivalente ?`,
    steps: [
      `En parallèle : 1/R_eq = 1/R₁ + 1/R₂, soit R_eq = (R₁ × R₂) / (R₁ + R₂).`,
      `R_eq = (${r1} × ${r2}) / (${r1} + ${r2}) = ${r1 * r2} / ${r1 + r2} = ${rp} Ω.`
    ],
    answer: `${rp}`,
    check: (r2) => numIn(r2) === rp
  };
});

/* ==================== Filières techniques : Mécanique ==================== */

reg("tec-meca", "vitesse", "Vitesse moyenne", () => {
  const t = pick([2, 3, 4, 5]), v = R(30, 90), d = v * t;
  return {
    q: `Un véhicule parcourt <b>${d} km</b> en <b>${t} heures</b>. Calculer sa vitesse moyenne en km/h.`,
    steps: [`Formule : v = d / t.`, `v = ${d} / ${t} = ${v} km/h.`],
    answer: `${v}`,
    check: (r2) => numIn(r2) === v
  };
});

reg("tec-meca", "vitesse", "Vitesse moyenne", () => {
  const v = pick([5, 10, 15, 20, 25, 30]), kmh = v * 3.6;
  return {
    q: `Convertir en km/h la vitesse <b>${v} m/s</b>.`,
    steps: [`Rappel : 1 m/s = 3,6 km/h.`, `${v} m/s = ${v} × 3,6 = ${kmh} km/h.`],
    answer: `${kmh}`,
    check: (r2) => numIn(r2) === kmh
  };
});

reg("tec-meca", "couple", "Couple et puissance mécanique", () => {
  const f = R(20, 90) * 5, r = pick([0.2, 0.25, 0.3, 0.5]), c = Math.round(f * r * 100) / 100;
  return {
    q: `Une force de <b>${f} N</b> est appliquée perpendiculairement à une clé, à <b>${r} m</b> de l'axe. Calculer le <b>moment</b> (couple).`,
    steps: [`Formule : C = F × r.`, `C = ${f} × ${r} = ${c} N·m.`],
    answer: `${c}`,
    check: (r2) => numIn(r2) === c
  };
});

reg("tec-meca", "couple", "Couple et puissance mécanique", () => {
  const f = pick([100, 200, 250, 400, 500]), v = pick([2, 4, 5, 8, 10]), p = f * v;
  return {
    q: `Une force de <b>${f} N</b> déplace une pièce à la vitesse constante de <b>${v} m/s</b>. Calculer la <b>puissance</b> développée.`,
    steps: [`Formule : P = F × v.`, `P = ${f} × ${v} = ${p} W = ${p / 1000} kW.`],
    answer: `${p}`,
    check: (r2) => numIn(r2) === p
  };
});

reg("tec-meca", "engrenages", "Transmission et engrenages", () => {
  const [z1, z2, ratio] = pick([[10, 40, 4], [12, 36, 3], [15, 45, 3], [10, 50, 5], [20, 40, 2]]);
  const n1 = pick([600, 900, 1200, 1500]), n2 = n1 / ratio;
  return {
    q: `Un moteur tourne à <b>${n1} tr/min</b>. Son pignon de <b>${z1} dents</b> entraîne une roue de <b>${z2} dents</b>. Vitesse de rotation de la roue ?`,
    steps: [
      `Rapport de transmission : n₂/n₁ = Z₁/Z₂ = ${z1}/${z2} = 1/${ratio}.`,
      `n₂ = ${n1} / ${ratio} = ${n2} tr/min.`
    ],
    answer: `${n2}`,
    check: (r2) => numIn(r2) === n2
  };
});

reg("tec-meca", "masse-volume", "Masse, volume, densité", () => {
  const [mat, rho] = pick([["acier", 7800], ["aluminium", 2700], ["fer", 7900], ["cuivre", 8900]]), v = R(2, 9) * 100, m = rho * v / 1000;
  return {
    q: `Calculer la masse d'une pièce en <b>${mat}</b> (masse volumique ${rho} kg/m³) de volume <b>${v} L</b> (soit ${v / 1000} m³).`,
    steps: [`Formule : m = ρ × V.`, `m = ${rho} × ${v / 1000} = ${m} kg.`],
    answer: `${m}`,
    check: (r2) => numIn(r2) === m
  };
});

/* ==================== Filières techniques : Bâtiment (BTP) ==================== */

reg("tec-btp", "surfaces", "Surfaces (dalles, murs)", () => {
  const L = R(3, 12), l = R(2, 8), s = L * l;
  return {
    q: `Une dalle rectangulaire mesure <b>${L} m</b> sur <b>${l} m</b>. Calculer sa surface.`,
    steps: [`Formule : S = L × l.`, `S = ${L} × ${l} = ${s} m².`],
    answer: `${s}`,
    check: (r2) => numIn(r2) === s
  };
});

reg("tec-btp", "surfaces", "Surfaces (dalles, murs)", () => {
  const L = R(4, 10), H = R(3, 6), s = L * H - 2 * 0.9;
  return {
    q: `Un mur de <b>${L} m</b> sur <b>${H} m</b> comporte une porte de <b>1,8 m²</b>. Surface à peindre (mur moins porte) ?`,
    steps: [`Surface du mur : ${L} × ${H} = ${L * H} m².`, `On retire la porte : ${L * H} − 1,8 = ${s} m².`],
    answer: `${s}`,
    check: (r2) => Math.abs(numIn(r2) - s) < 0.01
  };
});

reg("tec-btp", "volumes-beton", "Volumes et dosage du béton", () => {
  const L = R(3, 8), l = R(2, 5), e = pick([10, 15, 20]), vol = L * l * e / 100;
  return {
    q: `Une dalle fait <b>${L} m × ${l} m</b>, épaisseur <b>${e} cm</b>. Calculer le <b>volume de béton</b> nécessaire (en m³).`,
    steps: [`Épaisseur en mètres : ${e} cm = ${e / 100} m.`, `V = L × l × e = ${L} × ${l} × ${e / 100} = ${vol} m³.`],
    answer: `${vol}`,
    check: (r2) => Math.abs(numIn(r2) - vol) < 0.001
  };
});

reg("tec-btp", "volumes-beton", "Volumes et dosage du béton", () => {
  const L = R(2, 6), l = R(2, 4), e = pick([10, 15, 20]), vol = L * l * e / 100, sacs = Math.ceil(vol * 350 / 50);
  return {
    q: `Pour la dalle ${L} m × ${l} m × ${e} cm (volume ${vol} m³), le dosage est de <b>350 kg de ciment par m³</b>. Combien de <b>sacs de 50 kg</b> faut-il ?`,
    steps: [`Ciment nécessaire : ${vol} × 350 = ${Math.round(vol * 350 * 100) / 100} kg.`, `Nombre de sacs : ${Math.round(vol * 350 * 100) / 100} ÷ 50 → arrondi à l'unité supérieure = ${sacs} sacs.`],
    answer: `${sacs}`,
    check: (r2) => numIn(r2) === sacs
  };
});

reg("tec-btp", "pentes", "Pentes et niveaux", () => {
  const h = R(2, 9), d = pick([10, 20, 25, 40, 50]), p = h / d * 100;
  return {
    q: `Une canalisation descend de <b>${h} m</b> sur une longueur de <b>${d} m</b>. Calculer la <b>pente en %</b>.`,
    steps: [`Formule : pente (%) = hauteur / longueur × 100.`, `pente = ${h} / ${d} × 100 = ${p} %.`],
    answer: `${p}`,
    check: (r2) => numIn(r2) === p
  };
});

reg("tec-btp", "pentes", "Pentes et niveaux", () => {
  const p = pick([2, 5, 10, 15]), d = pick([20, 40, 50, 60]), h = p * d / 100;
  return {
    q: `Une route a une pente de <b>${p} %</b> sur une longueur de <b>${d} m</b>. Quelle est la <b>dénivelée</b> (hauteur) ?`,
    steps: [`pente = hauteur / longueur × 100, donc hauteur = pente × longueur / 100.`, `h = ${p} × ${d} / 100 = ${h} m.`],
    answer: `${h}`,
    check: (r2) => numIn(r2) === h
  };
});

/* ==================== Filière : Froid & Climatisation ==================== */

reg("tec-froid", "puissance-froid", "Puissance frigorifique (BTU)", () => {
  const btu = pick([9000, 12000, 18000, 24000]), w = Math.round(btu / 3.412);
  return {
    q: `Un climatiseur affiche une puissance de <b>${btu} BTU</b>. Convertir en <b>watts</b> (1 W ≈ 3,412 BTU).`,
    steps: [`Rappel : P(W) = P(BTU) ÷ 3,412.`, `P = ${btu} ÷ 3,412 ≈ ${w} W.`],
    answer: `${w}`,
    check: (r) => { const n = numIn(r); return !isNaN(n) && Math.abs(n - w) <= 1; }
  };
});

reg("tec-froid", "puissance-froid", "Puissance frigorifique (BTU)", () => {
  const p = pick([750, 1000, 1500]), h = R(4, 10), prix = pick([120, 150, 180]);
  const kwh = p * h / 1000, cout = Math.round(kwh * prix);
  return {
    q: `Un climatiseur de <b>${p} W</b> fonctionne <b>${h} heures</b> dans la journée. Prix du courant : <b>${prix} F/kWh</b>. Coût de cette journée ?`,
    steps: [`Énergie : ${p} × ${h} = ${p * h} Wh = ${kwh} kWh.`, `Coût : ${kwh} × ${prix} ≈ ${cout} F.`],
    answer: `${cout}`,
    check: (r) => { const n = numIn(r); return !isNaN(n) && Math.abs(n - cout) <= 1; }
  };
});

reg("tec-froid", "temperatures", "Températures (°C / °F)", () => {
  const c = pick([-10, 0, 10, 20, 25, 30, 40]), f = c * 1.8 + 32;
  return {
    q: `Convertir <b>${c} °C</b> en degrés Fahrenheit.`,
    steps: [`Formule : F = C × 1,8 + 32.`, `F = ${c} × 1,8 + 32 = ${f} °F.`],
    answer: `${f}`,
    check: (r) => numIn(r) === f
  };
});

reg("tec-froid", "temperatures", "Températures (°C / °F)", () => {
  const f = pick([32, 50, 68, 86, 104, 122]), c = (f - 32) / 1.8;
  return {
    q: `Convertir <b>${f} °F</b> en degrés Celsius.`,
    steps: [`Formule : C = (F − 32) ÷ 1,8.`, `C = (${f} − 32) ÷ 1,8 = ${c} °C.`],
    answer: `${c}`,
    check: (r) => numIn(r) === c
  };
});

/* ==================== Filière : Soudure ==================== */

reg("tec-soudure", "decoupe", "Découpe et chutes", () => {
  const L = pick([600, 300]), piece = pick([25, 40, 50]), pas = piece + 0.5;
  const n = Math.floor(L / pas), chute = Math.round((L - n * pas) * 10) / 10;
  return {
    q: `Une barre de fer mesure <b>${L} cm</b>. On découpe des pièces de <b>${piece} cm</b> ; chaque trait de scie enlève <b>0,5 cm</b>. Combien de pièces complètes peut-on obtenir ?`,
    steps: [
      `Longueur par pièce avec le trait : ${piece} + 0,5 = ${pas} cm.`,
      `Nombre : ${L} ÷ ${pas} ≈ ${(L / pas).toFixed(2)} → ${n} pièces complètes.`,
      `Utilisé : ${n} × ${pas} = ${n * pas} cm. Chute : ${L} − ${n * pas} = ${chute} cm.`
    ],
    answer: `${n}`,
    check: (r) => numIn(r) === n
  };
});

reg("tec-soudure", "masse-metal", "Masse du métal", () => {
  const kgm = pick([1.5, 2, 2.5, 3, 4]), L = R(3, 9), m = kgm * L;
  return {
    q: `Un fer à béton pèse <b>${kgm} kg par mètre</b>. Quelle est la masse d'une barre de <b>${L} m</b> ?`,
    steps: [`Formule : masse = poids par mètre × longueur.`, `m = ${kgm} × ${L} = ${m} kg.`],
    answer: `${m}`,
    check: (r) => numIn(r) === m
  };
});

reg("tec-soudure", "couts", "Coût d'une commande", () => {
  const h = R(3, 8), taux = pick([1500, 2000, 2500]), kg = R(2, 9) * 5, prixKg = pick([400, 500, 600]);
  const mo = h * taux, mat = kg * prixKg, total = mo + mat;
  return {
    q: `Devis soudure : <b>${h} heures</b> de travail à <b>${taux} F/h</b>, plus <b>${kg} kg</b> de métal à <b>${prixKg} F/kg</b>. Montant total ?`,
    steps: [`Main d'œuvre : ${h} × ${taux} = ${mo} F.`, `Matière : ${kg} × ${prixKg} = ${mat} F.`, `Total : ${mo} + ${mat} = ${total} F.`],
    answer: `${total}`,
    check: (r) => numIn(r) === total
  };
});

/* ==================== Filière : Couture ==================== */

reg("tec-couture", "tissu", "Métrage de tissu", () => {
  const L = pick([5, 10, 15, 20]), un = pick([1.5, 2, 2.5, 3]);
  const n = Math.floor(L / un), reste = Math.round((L - n * un) * 100) / 100;
  return {
    q: `Vous avez <b>${L} m</b> de tissu. Une tenue demande <b>${un} m</b>. Combien de tenues complètes ? Et quel reste de tissu ?`,
    steps: [
      `Nombre : ${L} ÷ ${un} ≈ ${(L / un).toFixed(2)} → ${n} tenues complètes.`,
      `Tissu utilisé : ${n} × ${un} = ${n * un} m. Reste : ${L} − ${n * un} = ${reste} m.`
    ],
    answer: `${n}`,
    check: (r) => numIn(r) === n
  };
});

reg("tec-couture", "prix-revient", "Prix de revient et vente", () => {
  const tissu = R(2, 6) * 500, fourn = pick([500, 750, 1000]), mo = pick([1000, 1500, 2000, 2500]), marge = pick([20, 25, 30, 50]);
  const revient = tissu + fourn + mo, vente = revient * (1 + marge / 100);
  return {
    q: `Une robe coûte : tissu <b>${tissu} F</b>, fournitures <b>${fourn} F</b>, main d'œuvre <b>${mo} F</b>. Vous ajoutez une marge de <b>${marge} %</b>. Prix de vente ?`,
    steps: [
      `Prix de revient : ${tissu} + ${fourn} + ${mo} = ${revient} F.`,
      `Marge : ${revient} × ${marge}/100 = ${revient * marge / 100} F.`,
      `Prix de vente : ${revient} + ${revient * marge / 100} = ${vente} F.`
    ],
    answer: `${vente}`,
    check: (r) => numIn(r) === vente
  };
});

reg("tec-couture", "tarifs", "Devis client", () => {
  const n = R(3, 8), pu = pick([1500, 2000, 2500, 3000]), remise = pick([0, 5, 10]);
  const brut = n * pu, net = brut * (1 - remise / 100);
  return {
    q: `Une cliente commande <b>${n} pagnes</b> à <b>${pu} F</b> l'unité, avec une remise de <b>${remise} %</b>. Net à payer ?`,
    steps: [`Montant brut : ${n} × ${pu} = ${brut} F.`, remise ? `Remise ${remise} % : ${brut} × ${(1 - remise / 100).toFixed(2)} = ${net} F.` : `Pas de remise : net = ${net} F.`],
    answer: `${net}`,
    check: (r) => numIn(r) === net
  };
});

/* ==================== Filière : Comptabilité ==================== */

reg("tec-compta", "tva", "TVA 18 %", () => {
  const ht = R(2, 20) * 500, tva = ht * 0.18, ttc = ht + tva;
  return {
    q: `Un montant hors taxes est de <b>${ht} F</b>. TVA au taux de <b>18 %</b>. Calculer le montant <b>TTC</b>.`,
    steps: [`TVA = ${ht} × 18/100 = ${tva} F.`, `TTC = HT + TVA = ${ht} + ${tva} = ${ttc} F.`],
    answer: `${ttc}`,
    check: (r) => numIn(r) === ttc
  };
});

reg("tec-compta", "tva", "TVA 18 %", () => {
  const ht = R(2, 20) * 500, ttc = ht * 1.18;
  return {
    q: `Une facture affiche <b>${ttc} F TTC</b> (TVA 18 %). Quel est le montant <b>HT</b> ?`,
    steps: [`TTC = HT × 1,18.`, `HT = ${ttc} ÷ 1,18 = ${ht} F.`],
    answer: `${ht}`,
    check: (r) => numIn(r) === ht
  };
});

reg("tec-compta", "marge", "Marge et remises", () => {
  const pa = R(2, 10) * 500, m = pick([10, 15, 20, 25, 30, 40, 50]), pv = pa * (1 + m / 100);
  return {
    q: `Un article acheté <b>${pa} F</b> est revendu <b>${pv} F</b>. Quel est le <b>taux de marge</b> (%) sur le prix d'achat ?`,
    steps: [`Bénéfice : ${pv} − ${pa} = ${pv - pa} F.`, `Taux de marge = bénéfice ÷ prix d'achat × 100 = ${pv - pa} ÷ ${pa} × 100 = ${m} %.`],
    answer: `${m}`,
    check: (r) => numIn(r) === m
  };
});

reg("tec-compta", "marge", "Marge et remises", () => {
  const pa = R(2, 10) * 500, m = pick([10, 15, 20, 25]), pv = pa * (1 + m / 100);
  return {
    q: `Vous vendez un article <b>${pv} F</b> en réalisant une marge de <b>${m} %</b> sur le prix d'achat. Quel était le <b>prix d'achat</b> ?`,
    steps: [`Prix de vente = PA × (1 + ${m}/100) = PA × ${(1 + m / 100)}.`, `PA = ${pv} ÷ ${(1 + m / 100)} = ${pa} F.`],
    answer: `${pa}`,
    check: (r) => numIn(r) === pa
  };
});

/* registre par classe (ordre affiché) */
const CLASSES = {};
["6e", "5e", "4e", "3e", "2nde", "1ere", "tleab", "tlecd", "tleef", "tec-elec", "tec-meca", "tec-btp", "tec-froid", "tec-soudure", "tec-couture", "tec-compta"].forEach((k) => {
  CLASSES[k] = [...new Set(Object.values(ENGINE).filter((c) => c.classe === k).map((c) => c.chapitre))];
});
