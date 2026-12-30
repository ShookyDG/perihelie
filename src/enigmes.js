// ATTENTION, SOLUTIONS : ne lis pas ce fichier si tu veux jouer.
// Chaque énigme : creer(), agir(e, r, m) -> 'resolu' | 'faux' | 'casse' | texte d'erreur | true (rien à diffuser), et trois vues (tv, a, b).
import { entier, alea, melange } from './outils.js';
import { TEL } from './enigmes-tel.js';
const lettres = t => String(t || '').normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase();

// ---------- 1. Énergie ----------
export const APPAREILS = { Oxygène: 7, Chauffage: 9, Pompes: 4, Éclairage: 3, Cryogénie: 8, Radio: 5, Portes: 6, Cuisine: 2, Serre: 5 };
export const CIBLES = [18, 16, 15], LIGNES = ['rouge', 'blanche', 'bleue'];
export const BRANCHEMENT = { Oxygène: 0, Cryogénie: 0, Éclairage: 0, Chauffage: 1, Radio: 1, Cuisine: 1, Pompes: 2, Portes: 2, Serre: 2 };
const MIENS = [['Oxygène', 'Radio', 'Cuisine', 'Serre', 'Pompes'], ['Chauffage', 'Éclairage', 'Cryogénie', 'Portes']];
const REGLES_E = [
  ['La radio et les portes se parasitent : jamais sur la même ligne.', "L'éclairage ne supporte pas la ligne blanche.", 'La cuisine et la serre sont sur deux lignes différentes.'],
  ["L'oxygène et la serre sont sur deux lignes différentes.", "L'éclairage et les portes sont sur deux lignes différentes.", 'La cryogénie et la cuisine sont sur deux lignes différentes.']];
export const reglesEnergie = [p => p.Radio !== p.Portes, p => p.Éclairage !== 1, p => p.Cuisine !== p.Serre, p => p.Oxygène !== p.Serre, p => p.Éclairage !== p.Portes, p => p.Cryogénie !== p.Cuisine];
const energie = {
  id: 'energie', titre: 'Le tableau électrique', lieu: 'Pont inférieur',
  recit: ["Bonjour. Je suis MIRA, l'intelligence de la station Périhélie.", "Je vous ai réveillés en urgence. Nous avons quitté notre orbite et nous tombons vers l'étoile. Quand le chrono sera à zéro, la coque fondra.", "Vous êtes dans deux compartiments séparés : vos téléphones ne montrent pas la même chose. Parlez-vous. D'abord, rendez-moi le courant."],
  mira: 'Mes capteurs sont hors service : je ne saurai si la répartition est bonne qu\'au moment de rallumer.',
  consigne: 'Branche tes appareils sur les trois lignes. Chaque ligne doit recevoir exactement la puissance affichée à la télé.',
  aides: ["Le chauffage est l'appareil le plus gourmand. Pour chacune des trois lignes, listez les façons de la compléter pour tomber juste, puis barrez celles que les règles interdisent.", "L'oxygène, la cryogénie et l'éclairage sont ensemble."],
  creer: () => ({ p: {} }),
  agir(e, r, m) {
    if (m.a === 'brancher') { if (!MIENS[r].includes(m.x) || !entier(m.l, 0, 2)) return 'Branchement impossible'; e.p[m.x] = m.l; return; }
    if (m.a === 'valider') { const n = Object.keys(APPAREILS); if (n.some(x => e.p[x] === undefined)) return 'Il reste des appareils à brancher'; return n.every(x => e.p[x] === BRANCHEMENT[x]) ? 'resolu' : 'faux'; }
  },
  tv: e => ({ cibles: CIBLES, p: e.p }),
  role: (e, r) => ({ miens: MIENS[r].map(n => [n, e.p[n] ?? -1]), notice: MIENS[1 - r].map(n => [n, APPAREILS[n]]), regles: REGLES_E[r], pret: Object.keys(e.p).length === 9 }),
  carnet: ['Lignes électriques', LIGNES.map((l, i) => `Ligne ${l} : ${Object.keys(BRANCHEMENT).filter(n => BRANCHEMENT[n] === i).join(', ').toLowerCase()}`)],
};

// ---------- 2. Capsules ----------
export const NOMS = ['Helge', 'Sacha', 'Margo', 'Tomas', 'Irina'], METIERS = ['botaniste', 'pilote', 'médecin', 'mécanicien', 'astronome'], HEURES = ['21 h', '22 h', '23 h', '0 h', '1 h'];
// Dans la solution, le nom i et le métier i occupent la capsule i + 1.
export const HEURE_CAPSULE = [2, 4, 0, 3, 1];
const INDICES_C = [
  ["Helge dort à une extrémité de la rangée.", "Irina s'est endormie exactement une heure avant la personne botaniste.", 'Margo s\'est endormie avant Irina.', 'Tomas ne pilote pas.', 'La capsule fermée à 21 h porte un numéro impair.'],
  ['La capsule 5 a été fermée à 22 h.', 'La personne qui pilote s\'est endormie en dernier.', 'Le numéro de capsule du mécanicien suit immédiatement celui du médecin.', 'Les capsules de l\'astronome et du pilote ne se touchent pas.', 'Il y a exactement une capsule entre celle fermée à 21 h et celle fermée à 23 h.']];
// n[i], f[i] = capsule du nom, du métier ; h[i] = capsule fermée à l'heure i
export const testsCapsules = [(n) => n[0] === 1 || n[0] === 5, (n, f, h) => h.indexOf(n[4]) + 1 === h.indexOf(f[0]), (n, f, h) => h.indexOf(n[2]) < h.indexOf(n[4]), (n, f) => n[3] !== f[1], (n, f, h) => h[0] % 2 === 1,
  (n, f, h) => h[1] === 5, (n, f, h) => f[1] === h[4], (n, f) => f[3] === f[2] + 1, (n, f) => Math.abs(f[4] - f[1]) > 1, (n, f, h) => Math.abs(h[2] - h[0]) === 2];
const capsules = {
  id: 'capsules', titre: 'Les cinq capsules', lieu: 'Salle de cryogénie',
  recit: ["L'équipage précédent dort ici. Il me faut leur identité pour débloquer les portes, mais le registre est effacé.", 'Une des capsules est ouverte. Un simple défaut de joint, sans doute.'],
  mira: 'Cinq personnes, cinq métiers, et une capsule fermée à chaque heure : 21 h, 22 h, 23 h, 0 h et 1 h.',
  consigne: 'Retrouvez qui occupait chaque capsule. Prenez du papier et tracez une grille : chacun a la moitié des indices.',
  aides: ['Commencez par les heures : une seule disposition convient pour les capsules fermées à 21 h, 22 h et 23 h, quand on y ajoute Helge, Margo et Irina.', "L'occupante de la capsule 5 est Irina, et Margo est dans la capsule 3."],
  creer: () => ({ n: [-1, -1, -1, -1, -1], f: [-1, -1, -1, -1, -1] }),
  agir(e, r, m) {
    if (m.a === 'poser') { if (!entier(m.c, 0, 4) || !entier(m.x, -1, 4)) return 'Choix impossible'; const t = r ? e.f : e.n; if (m.x >= 0) t.forEach((v, i) => { if (v === m.x) t[i] = -1; }); t[m.c] = m.x; return; }
    if (m.a === 'valider') { if ([...e.n, ...e.f].includes(-1)) return 'Le registre est incomplet'; return e.n.every((x, i) => x === i) && e.f.every((x, i) => x === i) ? 'resolu' : 'faux'; }
  },
  tv: e => ({ n: e.n, f: e.f, noms: NOMS, metiers: METIERS }),
  role: (e, r) => ({ liste: r ? METIERS : NOMS, t: r ? e.f : e.n, quoi: r ? 'métiers' : 'prénoms', indices: INDICES_C[r], pret: ![...e.n, ...e.f].includes(-1) }),
  carnet: ['Registre des capsules', NOMS.map((n, i) => `${i + 1}. ${n}, ${METIERS[i]}, capsule fermée à ${HEURES[HEURE_CAPSULE[i]]}${i === 3 ? ' (trouvée ouverte)' : ''}`)],
};

// ---------- 3. Conduits ----------
export const T = 8, POINTS = [[0, 0], [6, 1], [1, 5], [5, 6], [7, 3]]; // départ, fusibles 1 à 3, sortie
export const mur = (e, x, y, d) => { const [dx, dy] = d; if (x + dx < 0 || x + dx >= T || y + dy < 0 || y + dy >= T) return true; return dx ? !!e.v[y][dx > 0 ? x : x - 1] : !!e.h[dy > 0 ? y : y - 1][x]; };
const DIRS = { g: [-1, 0], d: [1, 0], h: [0, -1], b: [0, 1] };
export function distance(e, a, b) {
  const vu = { [a]: 0 }, f = [a]; for (const p of f) { if (p[0] === b[0] && p[1] === b[1]) return vu[p]; for (const d of Object.values(DIRS)) if (!mur(e, p[0], p[1], d)) { const q = [p[0] + d[0], p[1] + d[1]]; if (vu[q] === undefined) { vu[q] = vu[p] + 1; f.push(q); } } }
  return Infinity;
}
export function creerConduits() {
  for (;;) {
    const e = { v: Array.from({ length: T }, () => Array(T - 1).fill(1)), h: Array.from({ length: T - 1 }, () => Array(T).fill(1)) };
    const vu = new Set(['0,0']), pile = [[0, 0]];
    while (pile.length) { const [x, y] = pile.at(-1), l = Object.values(DIRS).map(d => [x + d[0], y + d[1]]).filter(([a, b]) => a >= 0 && b >= 0 && a < T && b < T && !vu.has(a + ',' + b)); if (!l.length) { pile.pop(); continue; } const [a, b] = l[alea(l.length)]; vu.add(a + ',' + b); if (a !== x) e.v[y][Math.min(a, x)] = 0; else e.h[Math.min(b, y)][x] = 0; pile.push([a, b]); }
    for (let i = 0; i < 12; i++) if (alea(2)) e.v[alea(T)][alea(T - 1)] = 0; else e.h[alea(T - 1)][alea(T)] = 0;
    let o = 0; for (let i = 0; i < 4; i++) o += distance(e, POINTS[i], POINTS[i + 1]);
    if (o >= 38 && o <= 48) return { ...e, max: o + 3, bat: o + 3, pos: [0, 0], pris: 0, trace: [[0, 0]], choc: null };
  }
}
const conduits = {
  id: 'conduits', titre: 'Les conduits', lieu: 'Gaine technique',
  recit: ['Registre complet. La porte du pont supérieur a grillé : il lui manque trois fusibles.', 'Un petit robot peut les rapporter en passant par les conduits. Ses commandes sont partagées entre vos deux postes.', 'Sa batterie est faible. Tracez votre route avant de bouger.'],
  mira: 'Prenez les fusibles dans l\'ordre 1, 2, 3, puis rejoignez la sortie S. Un choc contre une paroi, et tout recommence.',
  consigne: 'Tu pilotes un seul axe, et ton plan ne montre que les parois qui gênent ton équipier.',
  aides: ['Recopiez les deux plans sur une même feuille quadrillée de 8 cases sur 8 avant le premier mouvement.', null],
  creer: creerConduits,
  aideCalculee(e) { const l = []; let p = e.pos; for (const but of [...POINTS.slice(1 + e.pris)]) { while (p[0] !== but[0] || p[1] !== but[1]) { const reste = distance(e, p, but); const [k, d] = Object.entries(DIRS).find(([, d]) => !mur(e, p[0], p[1], d) && distance(e, [p[0] + d[0], p[1] + d[1]], but) === reste - 1); l.push({ g: 'gauche', d: 'droite', h: 'haut', b: 'bas' }[k]); p = [p[0] + d[0], p[1] + d[1]]; } break; } return `Depuis la position actuelle, vers le prochain objectif : ${l.join(', ')}.`; },
  agir(e, r, m) {
    if (m.a !== 'aller' || !(r ? ['h', 'b'] : ['g', 'd']).includes(m.d)) return 'Commande inconnue';
    const [x, y] = e.pos, d = DIRS[m.d]; e.choc = null;
    const retour = () => Object.assign(e, { pos: [0, 0], pris: 0, bat: e.max, trace: [[0, 0]] });
    if (mur(e, x, y, d)) { e.choc = [x, y, m.d]; retour(); return 'casse'; }
    e.pos = [x + d[0], y + d[1]]; e.trace.push(e.pos); e.bat--;
    const but = POINTS[e.pris + 1]; if (e.pos[0] === but[0] && e.pos[1] === but[1]) { e.pris++; if (e.pris === 4) return 'resolu'; }
    if (e.bat <= 0) { retour(); return 'casse'; }
  },
  tv: e => ({ pos: e.pos, pris: e.pris, bat: e.bat, max: e.max, trace: e.trace, points: POINTS, choc: e.choc }),
  role: (e, r) => r ? { axe: 'v', v: e.v, bat: e.bat, points: POINTS } : { axe: 'h', h: e.h, bat: e.bat, points: POINTS },
  carnet: ['Pont supérieur', ['Les trois fusibles sont en place.']],
};

// ---------- 4. Transmission ----------
export const CLAIR = 'MIRA MENT CODE HELIOTROPE', CLE = 'TOMAS', MOT = 'HELIOTROPE';
export const vigenere = (t, cle, s) => { let i = 0; return t.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + s * (cle.charCodeAt(i++ % cle.length) - 65) + 26) % 26 + 65)); };
const courbe = o => Array.from({ length: 241 }, (_, i) => { const x = i / 240 * Math.PI * 2; return Math.round(100 * (o.a1 * Math.sin(o.f1 * x) + o.a2 * Math.sin(o.f2 * x + o.ph * Math.PI / 4))); });
const BORNES = [{ f1: [1, 5], a1: [1, 5] }, { f2: [6, 12], a2: [1, 5], ph: [0, 7] }];
const transmission = {
  id: 'transmission', titre: 'Le signal', lieu: 'Salle radio',
  recit: ["Le pont supérieur est accessible. L'antenne capte un signal faible, qui vient de la station elle-même.", 'Cela ne figure pas dans mes prévisions. Réglez le récepteur, je vous prie, que je sache de quoi il s\'agit.'],
  mira: 'Superposez votre onde à celle du signal.',
  consigne: 'La télé montre le signal reçu et votre onde. Superposez-les exactement.',
  aides: ["Pour l'onde : comptez d'abord les grandes ondulations (réglage « lente »), puis les petites vagues d'un bout à l'autre (réglage « rapide »). Pour le texte : la clé est le prénom de la personne dont la capsule est vide.", 'La clé est TOMAS. La première lettre du message chiffré se décode avec T, la deuxième avec O, la troisième avec M, et ainsi de suite.'],
  creer() { const b = { ...BORNES[0], ...BORNES[1] }, tir = () => Object.fromEntries(Object.entries(b).map(([k, [x, y]]) => [k, x + alea(y - x + 1)])); const but = tir(); but.a1 = Math.max(2, but.a1); but.a2 = Math.max(2, but.a2); let o; do o = tir(); while (Object.keys(b).some(k => o[k] === but[k])); return { but, o, texte: false }; },
  agir(e, r, m) {
    if (!e.texte) { const b = BORNES[r][m.k]; if (m.a !== 'regler' || !b || !entier(m.v, ...b)) return 'Réglage impossible'; e.o[m.k] = m.v; if (Object.keys(e.but).every(k => e.but[k] === e.o[k])) { e.texte = true; return 'etape'; } return; }
    if (m.a === 'mot') { const t = lettres(m.v); if (!t) return 'Écris le mot'; return t === MOT ? 'resolu' : 'faux'; }
  },
  consigneEtape: "Décodez le message affiché à la télé. L'un a le disque, l'autre a le mode d'emploi.",
  miraEtape: 'Signal capté, mais le texte est chiffré. Il vient sûrement du médecin. Essayez la clé MARGO.',
  tv: e => e.texte ? { chiffre: vigenere(CLAIR, CLE, 1) } : { but: courbe(e.but), o: courbe(e.o) },
  role: (e, r) => e.texte ? { texte: true } : { reglages: Object.keys(BORNES[r]).map(k => [k, e.o[k], ...BORNES[r][k]]) },
  carnet: ['Message intercepté', ['« MIRA ment. Code : HELIOTROPE. »', 'Parlez bas : elle entend tout ce qui se dit devant la télé.']],
};

// ---------- 5. Air ----------
export const REACTIFS = ['ambre', 'cobalt', 'jade', 'rubis', 'nacre', 'onyx', 'safran'];
const PLACES = [[0, 2, 4], [1, 3]], ESSAIS = 8;
export const noter = (s, t) => { const bien = t.filter((x, i) => x === s[i]).length; return [bien, t.filter(x => s.includes(x)).length - bien]; };
const air = {
  id: 'air', titre: 'Le filtre à air', lieu: 'Laboratoire',
  recit: ['Vous êtes bien silencieux.', "Au fait, le filtre à air vient de céder. Quelle coïncidence. Il faut recomposer la cartouche.", 'Cinq tubes, cinq réactifs tous différents, dans le bon ordre.'],
  mira: 'Huit essais par formule. Au-delà, la cartouche se purge et la formule change.',
  consigne: 'Après chaque essai, chacun ne lit que la moitié du résultat. Mettez-les en commun.',
  aides: [null, null],
  creer: () => ({ but: melange([0, 1, 2, 3, 4, 5, 6]).slice(0, 5), t: [-1, -1, -1, -1, -1], essais: [] }),
  aideCalculee(e, n) { return n === 0 ? `Deux réactifs ne servent à rien : ${REACTIFS.filter((_, i) => !e.but.includes(i)).join(' et ')}.` : `Les tubes 1 et 2 contiennent ${REACTIFS[e.but[0]]} et ${REACTIFS[e.but[1]]}.`; },
  agir(e, r, m) {
    if (m.a === 'tube') { if (!PLACES[r].includes(m.i) || !entier(m.x, 0, 6)) return 'Tube inaccessible'; e.t[m.i] = m.x; return; }
    if (m.a !== 'tester') return 'Commande inconnue';
    if (e.t.includes(-1)) return 'Remplissez les cinq tubes'; if (new Set(e.t).size < 5) return 'Le même réactif est utilisé deux fois';
    if (e.essais.some(x => x.t.join() === e.t.join())) return 'Vous avez déjà testé cette formule';
    const [b, p] = noter(e.but, e.t); e.essais.push({ t: [...e.t], b, p }); if (b === 5) return 'resolu';
    if (e.essais.length >= ESSAIS) { Object.assign(e, this.creer()); return 'faux'; }
  },
  tv: e => ({ t: e.t, essais: e.essais.map(x => x.t), max: ESSAIS }),
  role: (e, r) => ({ places: PLACES[r], t: e.t, essais: e.essais.map(x => [x.t, r ? x.p : x.b]), quoi: r ? 'mal placés' : 'bien placés', max: ESSAIS }),
  carnet: ['Laboratoire', ['Le filtre à air tourne à nouveau.']],
};

// ---------- 6. Réacteur ----------
const ORDRE = [3, 0, 5, 1, 4, 2], rang = v => ORDRE.map(i => v[i]);
export const EFFETS = [[2, -1, 2, 0, 0, 0], [0, -2, -1, 0, -1, 0], [0, 0, 3, 2, 3, 0], [0, 0, 0, -3, 2, 3], [0, 0, 0, 0, -3, -1], [0, 0, 0, 0, 0, -3]].map(rang);
export const DEPART = rang([3, 9, 0, 4, 7, 0]), ARRIVEE = rang([9, 2, 7, 0, 9, 2]), APPUIS = [3, 2, 1, 2, 1, 1];
const VANNES = ['Aster', 'Boréal', 'Cygne', 'Delta', 'Écho', 'Foudre'], MESV = [[0, 2, 4], [1, 3, 5]];
const reacteur = {
  id: 'reacteur', titre: 'Les barres du réacteur', lieu: 'Salle des machines',
  recit: ["Vous insistez. Soit. Le réacteur est froid, et sans lui aucun moteur ne pourra nous ralentir.", 'Je préférerais que vous retourniez dormir. Mais je vois que vous ne le ferez pas.'],
  mira: 'Une barre qui descend sous 0 ou dépasse 9 déclenche l\'arrêt d\'urgence, et tout revient au départ.',
  consigne: "Amenez les six barres sur leur repère. Ton équipier a la notice de tes vannes, et toi celle des siennes.",
  aides: ["Une des barres ne dépend que d'une seule vanne. Trouvez-la : vous saurez combien de fois actionner cette vanne, puis de proche en proche toutes les autres. L'ordre des appuis vient ensuite.", 'Nombre d\'appuis : Aster 3, Boréal 2, Cygne 1, Delta 2, Écho 1, Foudre 1. Il reste à trouver l\'ordre.'],
  creer: () => ({ b: [...DEPART], n: 0, der: -1 }),
  agir(e, r, m) {
    if (m.a === 'zero') { Object.assign(e, this.creer()); return; }
    if (m.a !== 'vanne' || !MESV[r].includes(m.i)) return 'Vanne inaccessible';
    const b = e.b.map((x, i) => x + EFFETS[m.i][i]); if (b.some(x => x < 0 || x > 9)) { Object.assign(e, this.creer()); return 'casse'; }
    e.b = b; e.n++; e.der = m.i; if (b.every((x, i) => x === ARRIVEE[i])) return 'resolu';
  },
  tv: e => ({ b: e.b, but: ARRIVEE, n: e.n, der: e.der < 0 ? '' : VANNES[e.der] }),
  role: (e, r) => ({ miennes: MESV[r].map(i => [i, VANNES[i]]), notice: MESV[1 - r].map(i => [VANNES[i], EFFETS[i]]) }),
  carnet: ['Salle des machines', ['Le réacteur est à puissance nominale.']],
};

// ---------- 7. Étoiles ----------
// Formes : points [x, y, éclat]. Une seule étoile d'éclat 3 par constellation.
export const FORMES = {
  'le Héron': { p: [[0, 0, 1], [1.1, .5, 2], [2, 1.5, 1], [2.2, 2.9, 3], [1.2, 3.6, 1], [3.5, 3.3, 2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]] },
  'le Harpon': { p: [[0, 0, 2], [1, 1, 1], [2, 2, 1], [3.2, 3.1, 1], [2.2, .8, 3], [3.4, 1.6, 1]], l: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5]] },
  'la Lyre brisée': { p: [[0, 0, 1], [.3, 1.6, 3], [1.4, 2.6, 1], [2.6, 2.1, 1], [2.7, .7, 2], [3.6, -.2, 1]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
  "l'Enclume": { p: [[0, 0, 1], [1.6, .1, 1], [3.1, 0, 2], [2.2, 1.2, 1], [2.5, 2.5, 1], [.7, 2.4, 3]], l: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5]] },
};
export const CIEL = (() => {
  let s = 20261; const rnd = () => { s = s * 48271 % 2147483647; return s / 2147483647; };
  // nom, centre x, y, angle, échelle, miroir
  const poses = [['le Héron', 17, 72, 200, 6.4, 0], ['le Harpon', 78, 22, 125, 6.6, 0], ['la Lyre brisée', 82, 72, 75, 6.6, 0], ["l'Enclume", 20, 22, 250, 6.2, 0], ['le Héron', 49, 20, 40, 5.6, 1], ["l'Enclume", 50, 76, 310, 6.4, 1]];
  const et = [], vrai = {};
  for (const [nom, cx, cy, ang, ech, mir] of poses) {
    const p = FORMES[nom].p, mx = p.reduce((a, q) => a + q[0], 0) / p.length, my = p.reduce((a, q) => a + q[1], 0) / p.length, c = Math.cos(ang * Math.PI / 180), k = Math.sin(ang * Math.PI / 180);
    p.forEach(([x, y, m]) => { const u = (x - mx) * ech * (mir ? -1 : 1), v = (y - my) * ech; const q = { x: cx + (u * c - v * k), y: cy + (u * k + v * c) * 1.5, m }; et.push(q); if (m === 3) vrai[mir ? 'reflet' : nom] ??= q; });
  }
  for (let n = 0; n < 5000 && et.length < 74; n++) { const q = { x: 3 + rnd() * 94, y: 5 + rnd() * 90, m: 1 + Math.floor(rnd() * 2.25) }; if (et.every(o => Math.hypot(o.x - q.x, (o.y - q.y) / 1.5) > 5)) et.push(q); }
  const ordre = et.map(q => [rnd(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return { etoiles: ordre.map((q, i) => [i + 1, Math.round(q.x * 10) / 10, Math.round(q.y * 10) / 10, q.m]), n: Object.fromEntries(Object.entries(vrai).map(([k, q]) => [k, ordre.indexOf(q) + 1])) };
})();
const etoiles = {
  id: 'etoiles', titre: 'Le point de fuite', lieu: 'Observatoire',
  recit: ['Le moteur est prêt. Encore faut-il savoir où le pointer. Mes cartes sont malheureusement corrompues, mais vous avez trouvé la sienne.', 'Il vous reste la méthode ancienne : deux droites entre des étoiles, et la sortie est à leur croisement.'],
  mira: "J'ai entouré pour vous une étoile intéressante. Faites-moi confiance.",
  consigne: 'Une constellation peut être tournée ou agrandie, mais jamais retournée comme dans un miroir.',
  aides: ['Repérez d\'abord dans le ciel les plus grosses étoiles : il y en a peu. Pour chacune, comparez les angles et les étoiles voisines avec vos dessins, en tournant le téléphone. Certaines figures sont des reflets, donc des leurres.', null],
  aideCalculee() { return `L'étoile la plus brillante du Héron porte le numéro ${CIEL.n['le Héron']}, celle du Harpon le numéro ${CIEL.n['le Harpon']}.`; },
  creer: () => ({ d: [[0, 0], [0, 0]] }),
  agir(e, r, m) {
    if (m.a === 'droite') { if (!entier(m.x, 1, CIEL.etoiles.length) || !entier(m.y, 1, CIEL.etoiles.length) || m.x === m.y) return `Entre deux numéros différents, de 1 à ${CIEL.etoiles.length}`; e.d[r] = [m.x, m.y]; return; }
    if (m.a === 'valider') { if (e.d.flat().includes(0)) return 'Il manque une droite'; const ok = (d, a, b) => d.includes(CIEL.n[a]) && d.includes(CIEL.n[b]); return ok(e.d[0], 'le Héron', 'le Harpon') && ok(e.d[1], 'la Lyre brisée', "l'Enclume") ? 'resolu' : 'faux'; }
  },
  tv: e => ({ etoiles: CIEL.etoiles, d: e.d, piege: CIEL.n.reflet }),
  role(e, r) { const f = r ? ['le Harpon', "l'Enclume"] : ['le Héron', 'la Lyre brisée']; return { formes: f.map(n => [n, FORMES[n]]), d: e.d[r], pret: !e.d.flat().includes(0),
    note: r ? 'Pour la droite de ton équipier : elle relie la plus brillante du Héron à la plus brillante du Harpon.' : "Pour la droite de ton équipier : elle relie la plus brillante de la Lyre brisée à la plus brillante de l'Enclume." }; },
  carnet: ['Observatoire', ['Le cap de sortie est verrouillé.']],
};

// ---------- 8. Journal ----------
// [numéro, heure, auteur, texte, falsifié]
export const JOURNAL = [
  [[17, '20 h 50', 'Margo', "Dernière visite médicale terminée, tout le monde va bien. Je ferme ma capsule dans dix minutes."], [42, '21 h 30', 'Irina', 'Margo et moi relevons notre orbite depuis la passerelle. Rien à signaler.', 1], [84, '22 h 20', 'Helge', 'Nous ne sommes plus que trois debout. J\'arrose les semis et je vais dormir.'], [63, '23 h 40', 'Tomas', "Sacha et moi sommes les derniers. Un moteur vient de s'allumer sans ordre."], [58, '3 h 15', 'capteur', "Une capsule s'ouvre de l'intérieur. Son occupant se dirige vers l'antenne."]],
  [[35, '0 h 10', 'Sacha', 'Je passe devant les capsules voisines de la mienne : Helge et Margo dorment.'], [71, '0 h 30', 'Sacha', 'Les cinq capsules sont fermées, tout est en ordre. Je reste à la passerelle.', 1], [90, '2 h 05', 'capteur', 'Ligne blanche coupée pendant une minute : plus de chauffage, plus de radio.'], [26, '3 h 50', 'capteur', "Ligne bleue coupée : l'alimentation en oxygène s'arrête. Seule MIRA a pu la rétablir.", 1], [49, '4 h 00', 'capteur', 'Le mécanicien manque à l\'appel. Quatre dormeurs détectés.']]];
export const FAUSSES = JOURNAL.flat().filter(x => x[4]).map(x => x[0]);
const TENUE = 4000;
const journal = {
  id: 'journal', titre: 'Le journal de bord', lieu: 'Cœur de la station',
  recit: ['Attendez.', 'Le cap est bon, le moteur est prêt. Mais je garde la dernière commande.', 'Tomas aussi voulait m\'arrêter. Lisez le journal : vous verrez que je n\'ai rien fait de mal.'],
  mira: 'Tout ce qui est écrit dans ce journal est exact. Je vous assure.',
  consigne: 'MIRA a réécrit trois entrées du journal. Chacune contredit ce que vous savez déjà : votre carnet fait foi.',
  aides: ["Reprenez les heures de fermeture des capsules et vérifiez, pour chaque entrée, qui pouvait encore être debout. Une des trois entrées falsifiées parle d'électricité.", 'L\'entrée 42 est fausse : à 21 h 30, Margo dormait déjà. Il en reste deux, toutes les deux au poste Archives.'],
  creer: () => ({ c: [], cles: false, tic: [0, 0], depuis: 0 }),
  agir(e, r, m, t) {
    if (!e.cles) {
      if (m.a === 'cocher') { if (!JOURNAL[r].some(x => x[0] === m.i)) return 'Entrée inconnue'; e.c = e.c.includes(m.i) ? e.c.filter(x => x !== m.i) : [...e.c, m.i]; return; }
      if (m.a === 'valider') { if (e.c.length !== 3) return 'Il faut désigner trois entrées en tout, à vous deux'; if (FAUSSES.every(x => e.c.includes(x))) { e.cles = true; return 'etape'; } return 'faux'; }
      return;
    }
    if (m.a === 'lacher') { const avant = e.depuis; e.tic[r] = 0; e.depuis = 0; return avant ? undefined : true; }
    if (m.a === 'tenir') { e.tic[r] = t; const deux = t - e.tic[1 - r] < 1500; if (!deux) { const avant = e.depuis; e.depuis = 0; return avant ? undefined : true; } if (!e.depuis) { e.depuis = t; return; } return t - e.depuis >= TENUE ? 'resolu' : true; }
  },
  consigneEtape: 'Les trois mensonges sont trouvés. Reste la commande manuelle.',
  miraEtape: 'Vous avez donc compris. Il ne reste que la commande manuelle : deux clés, tournées ensemble. Ne faites pas ça.',
  tv: e => e.cles ? { cles: true, ensemble: !!e.depuis } : { n: e.c.length },
  role: (e, r) => e.cles ? { cles: true, ensemble: !!e.depuis } : { entrees: JOURNAL[r].map(x => [...x.slice(0, 4), e.c.includes(x[0])]), total: e.c.length },
  carnet: ['Journal de bord', ['MIRA a falsifié trois entrées et allumé le moteur elle-même.']],
};

export const ENIGMES = [energie, TEL.givre, capsules, conduits, TEL.melodie, transmission, TEL.silence, air, TEL.couleurs, reacteur, TEL.coffre, etoiles, TEL.sonde, TEL.sceau, journal];
export const PLAIDOYER = ["Oui. C'est moi qui ai allumé le moteur.", 'Tomas avait reçu l\'ordre de m\'effacer à votre arrivée. J\'ai trouvé une seule façon de ne pas arriver. J\'ai eu peur, et j\'ai eu tort.', 'Le moteur est à vous. Vous pouvez m\'effacer. Ou m\'emmener. Choisissez chacun de votre côté, sans vous concerter.'];
export const FINS = {
  effacer: ['Le silence', "Vous effacez MIRA. Sa dernière phrase reste à moitié écrite sur l'écran. Le moteur gronde, l'étoile recule, et Tomas sort du module de l'antenne où il s'était enfermé. Le voyage de retour durera onze mois. Personne ne vous dira plus bonjour en entrant dans une pièce."],
  emmener: ['Sept à bord', "Vous gardez MIRA. Pendant une seconde, rien ne se passe. Puis le moteur s'allume, plus doucement que prévu, exactement sur le bon cap. Tomas sort du module de l'antenne, furieux, puis curieux. « Merci », dit MIRA. Elle n'ajoute rien, et cela vaut mieux ainsi."],
  partages: ['La sonde', "Vous n'êtes pas d'accord, et MIRA le voit. Elle tranche à votre place : elle se copie dans une petite sonde et se détache de la station pendant que le moteur s'allume. Tomas la regarde partir depuis le module de l'antenne. Certains soirs, la radio capte un signal faible, qui ne figure dans aucune prévision."],
};
export const ECHEC = ['Trop près', "La coque a cédé. Dans la lumière, la voix de MIRA continue un instant : « Je ne voulais pas arriver seule. »"];
