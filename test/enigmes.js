// Vérifie que chaque énigme a une solution unique, puis joue une partie entière. ATTENTION, contient des solutions.
import assert from 'node:assert/strict';
import * as Q from '../src/enigmes.js';
import * as K from '../src/enigmes-tel.js';
import * as S from '../public/sonde.js';
import { nouvellePartie, nouveauJoueur, agir, vue, delai, etapeAuto, REGLAGES } from '../src/jeu.js';
const perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));

{ const N = Object.keys(Q.APPAREILS), ok = []; for (let k = 0; k < 3 ** 9; k++) { const p = {}, s = [0, 0, 0]; let x = k; for (const n of N) { p[n] = x % 3; s[x % 3] += Q.APPAREILS[n]; x = Math.floor(x / 3); } if (s.every((v, i) => v === Q.CIBLES[i]) && Q.reglesEnergie.every(f => f(p))) ok.push(p); }
  assert.equal(ok.length, 1); for (const n of N) assert.equal(ok[0][n], Q.BRANCHEMENT[n]); console.log('Énergie : solution unique'); }
{ const P = perm([1, 2, 3, 4, 5]), ok = []; for (const n of P) for (const f of P) for (const h of P) if (Q.testsCapsules.every(t => t(n, f, h))) ok.push([n, f, h]);
  assert.equal(ok.length, 1); assert.deepEqual(ok[0].slice(0, 2), [[1, 2, 3, 4, 5], [1, 2, 3, 4, 5]]); ok[0][2].forEach((c, i) => assert.equal(Q.HEURE_CAPSULE[c - 1], i)); console.log('Capsules : solution unique'); }
{ let min = 99, max = 0; for (let i = 0; i < 300; i++) { const e = Q.creerConduits(); min = Math.min(min, e.max); max = Math.max(max, e.max); } console.log(`Conduits : 300 plans tous faisables, batterie de ${min} à ${max}`); }
assert.equal(Q.vigenere(Q.vigenere(Q.CLAIR, Q.CLE, 1), Q.CLE, -1), Q.CLAIR); console.log('Signal :', Q.vigenere(Q.CLAIR, Q.CLE, 1));
{ const F = (function f(p) { return p.length === 5 ? [p] : [0, 1, 2, 3, 4, 5, 6].filter(x => !p.includes(x)).flatMap(x => f([...p, x])); })([]); let s = 0, rate = 0; const n = 400; for (let i = 0; i < n; i++) { const but = F[Math.floor(Math.random() * F.length)]; let l = F, k = 0, t; do { t = l[Math.floor(Math.random() * l.length)]; const r = Q.noter(but, t).join(); l = l.filter(x => Q.noter(x, t).join() === r); k++; } while (t.join() !== but.join()); s += k; if (k > 8) rate++; } console.log(`Air : un joueur logique trouve en ${(s / n).toFixed(1)} essais, échec ${(100 * rate / n).toFixed(1)} %`); }
let suiteR; { const f = (b, r, l) => { if (r.every(x => !x)) return l; for (let i = 0; i < 6; i++) if (r[i]) { const c = b.map((x, k) => x + Q.EFFETS[i][k]); if (c.every(x => x >= 0 && x <= 9)) { const z = f(c, r.map((x, k) => k === i ? x - 1 : x), [...l, i]); if (z) return z; } } return null; };
  suiteR = f(Q.DEPART, Q.APPUIS, []); assert(suiteR); const fin = suiteR.reduce((b, i) => b.map((x, k) => x + Q.EFFETS[i][k]), Q.DEPART); assert.deepEqual(fin, Q.ARRIVEE); console.log('Réacteur : faisable en', suiteR.length, 'appuis'); }
{ const c = Q.CIEL; for (const [, x, y] of c.etoiles) assert(x > 1 && x < 99 && y > 2 && y < 98, `étoile hors cadre ${x},${y}`); assert.equal(new Set(Object.values(c.n)).size, 5); let d = 99; c.etoiles.forEach((a, i) => c.etoiles.slice(i + 1).forEach(b => { d = Math.min(d, Math.hypot(a[1] - b[1], (a[2] - b[2]) / 1.5)); })); assert(d > 2.5, 'étoiles trop proches ' + d);
  const p = n => c.etoiles[c.n[n] - 1], [a, b, e, f] = ['le Héron', 'le Harpon', 'la Lyre brisée', "l'Enclume"].map(p), s = (o, q, r) => Math.sign((q[1] - o[1]) * (r[2] - o[2]) - (q[2] - o[2]) * (r[1] - o[1])); assert(s(a, b, e) !== s(a, b, f) && s(e, f, a) !== s(e, f, b), 'droites sans croisement'); console.log('Étoiles :', c.etoiles.length, 'étoiles, écart minimal', d.toFixed(1)); }

for (const q of K.SYSTEMES) assert.equal(K.resoudre(q).length, 1); for (const q of K.INDICES_T) assert.equal(K.ordres(q).length, 1); console.log('Givre et couleurs : solutions uniques');
// Sonde : on cherche un trajet possible avec une marge de 0,8 autour de la coque et des virages toutes les 0,25 s.
for (const lent of [false, true]) { const dt = .25, pas = S.VITESSE * .75 * dt; let T = 0, front = new Map([['8,45', [...S.DEPART]]]), n = 0; const lib = (x, y, t) => [0, .57, -.57].every(a => [0, .57, -.57].every(b => !S.touche(x + a, y + b, t, lent)));
  while (n < S.BALISES.length) { const suiv = new Map(); T += dt; for (const [x, y] of front.values()) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [.7, -.7], [-.7, .7], [-.7, -.7]]) { const X = x + a * pas, Y = y + b * pas; if (lib((x + X) / 2, (y + Y) / 2, T - dt / 2) && lib(X, Y, T)) suiv.set(Math.round(X) + ',' + Math.round(Y), [X, Y]); } front = suiv; assert(front.size, 'sonde bloquée'); const b = S.BALISES[n], ok = [...front.values()].find(p => Math.hypot(p[0] - b[0], p[1] - b[1]) < 4.2); if (ok) { n++; front = new Map([['0', ok]]); } assert(T < 200, 'balise inaccessible ' + n); } console.log(`Sonde${lent ? ' ralentie' : ''} : faisable en ${T} s`); }

// Partie complète
const g = nouvellePartie(); g.duree = g.reste = 90 * 60000; let t = 1e12; const dit = (r, m) => { t += 1000; const x = agir(g, r, m, t); assert(typeof x !== 'string', x); for (const k of [-1, 0, 1]) JSON.stringify(vue(g, k, t)); return x; }, jeu = (r, a, o) => dit(r, { t: 'jeu', a, ...o }), go = () => { dit(0, { t: 'pret' }); assert.equal(g.phase, 'recit'); dit(1, { t: 'pret' }); assert.equal(g.phase, 'enigme'); };
nouveauJoueur(g, { jeton: 'a', nom: 'A' }); assert.equal(typeof agir(g, 0, { t: 'pret' }, t), 'string'); nouveauJoueur(g, { jeton: 'b', nom: 'B' }); dit(0, { t: 'pret' });
go(); for (const r of [0, 1]) for (const [n] of vue(g, r, t).d.miens) jeu(r, 'brancher', { x: n, l: 0 }); let av = delai(g, t); jeu(0, 'valider'); assert.equal(av - delai(g, t), REGLAGES.faux + 1000); for (const r of [0, 1]) for (const [n] of vue(g, r, t).d.miens) jeu(r, 'brancher', { x: n, l: Q.BRANCHEMENT[n] });
dit(0, { t: 'pause' }); av = vue(g, 0, t).reste; t += 9e6; assert.equal(vue(g, 0, t).reste, av); dit(1, { t: 'pause' }); jeu(0, 'valider');
go(); { const v = K.resoudre(K.SYSTEMES[g.e.s])[0]; jeu(0, 'code', { v: g.e.o.map(i => v[i]).join('') }); }
go(); for (const r of [0, 1]) for (let c = 0; c < 5; c++) jeu(r, 'poser', { c, x: c }); jeu(1, 'valider');
go(); { const D = { g: [-1, 0], d: [1, 0], h: [0, -1], b: [0, 1] }; while (g.phase === 'enigme') { const e = g.e, but = Q.POINTS[e.pris + 1], r = Q.distance(e, e.pos, but), [k] = Object.entries(D).find(([, d]) => !Q.mur(e, ...e.pos, d) && Q.distance(e, [e.pos[0] + d[0], e.pos[1] + d[1]], but) === r - 1); jeu('hb'.includes(k) ? 1 : 0, 'aller', { d: k }); } }
go(); while (g.phase === 'enigme') { const e = g.e, r = 1 - e.m % 2; for (const x of [...e.airs[e.m]]) jeu(r, 'touche', { i: e.t[e.m].indexOf(x) }); }
go(); for (const [k, v] of Object.entries(g.e.but)) jeu(['f1', 'a1'].includes(k) ? 0 : 1, 'regler', { k, v }); assert(g.e.texte); jeu(0, 'mot', { v: 'héliotrope ' });
go(); jeu(0, 'micro'); jeu(1, 'micro'); av = delai(g, t); jeu(0, 'bruit'); assert.equal(av - delai(g, t), REGLAGES.bruit + 1000); while (g.phase === 'enigme') jeu(1 - g.e.k % 2, 'mot', { i: g.e.b[g.e.k] });
go(); g.e.but.forEach((x, i) => jeu(i % 2, 'tube', { i, x })); jeu(0, 'tester');
go(); for (const c of K.ordres(K.INDICES_T[g.e.s])[0]) jeu(g.e.l.length % 2, 'scan', { c });
go(); for (const i of suiteR) jeu(i % 2, 'vanne', { i });
go(); assert.equal(agir(g, 0, { t: 'jeu', a: 'cran', v: g.e.c[0] }, t).relais.tel.ok, true); for (let i = 0; i < 6; i++) jeu(i < 3 ? 0 : 1, 'bloquer', { v: g.e.c[i] });
go(); jeu(0, 'droite', { x: Q.CIEL.n['le Héron'], y: Q.CIEL.n['le Harpon'] }); jeu(1, 'droite', { x: Q.CIEL.n["l'Enclume"], y: Q.CIEL.n['la Lyre brisée'] }); jeu(1, 'valider');
go(); assert.equal(agir(g, -1, { t: 'pause' }, t), true); for (let n = 0; n < 6; n++) jeu(-1, 'balise', { n });
go(); while (g.phase === 'enigme') { const l = g.e.l[g.e.k]; jeu(0, 'doigts', { l: l[0] }); jeu(1, 'doigts', { l: l[1] }); }
go(); for (const i of Q.FAUSSES) jeu(Q.JOURNAL[0].some(x => x[0] === i) ? 0 : 1, 'cocher', { i }); jeu(0, 'valider'); assert(g.e.cles); while (g.phase === 'enigme') { jeu(0, 'tenir'); if (g.phase === 'enigme') { t -= 1000; jeu(1, 'tenir'); } }
assert.equal(g.phase, 'choix'); dit(0, { t: 'choisir', v: 'emmener' }); assert.equal(vue(g, 1, t).vote, null); dit(1, { t: 'choisir', v: 'emmener' }); assert.equal(g.phase, 'fin'); assert.equal(g.stats.temps.length, 15);
// Temps écoulé, prolongation, et les trois aides partout
dit(0, { t: 'rejouer' }); dit(0, { t: 'pret' }); go(); t += g.duree; etapeAuto(g, t); assert.equal(g.phase, 'echec'); dit(0, { t: 'prolonger' }); assert.equal(g.phase, 'enigme'); g.reste = 9e7;
for (let i = 0; i < 15; i++) { for (let a = 0; a < 3; a++) { dit(0, { t: 'aide', n: a }); if (a < 2) assert(g.textes[a].length > 10); } if (i < 14) go(); } assert.equal(g.phase, 'choix');
console.log('Partie complète, échec, prolongation et aides : tout passe');
