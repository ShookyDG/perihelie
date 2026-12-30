// ATTENTION, SOLUTIONS : ne lis pas ce fichier si tu veux jouer.
// Les énigmes qui passent par les capteurs des téléphones : micro, son, écran tactile, caméra, inclinaison.
import { entier, alea, melange } from './outils.js';
import { BALISES } from '../public/sonde.js';

// ---------- Givre : souffler dans le micro, essuyer du doigt ----------
export const PICTOS = ['étoile', 'lune', 'goutte', 'éclair', 'cube', 'anneau'];
// s : somme, p : produit, d : différence. Les trois premières égalités vont au premier téléphone.
export const SYSTEMES = [
  [['s', [1, 1, 3], 19], ['d', [5, 3], 4], ['d', [2, 0], 3], ['s', [1, 3, 2], 16], ['s', [3, 0, 4], 6], ['p', [4, 0], 2]],
  [['s', [5, 5, 2], 11], ['p', [0, 2], 63], ['s', [1, 2, 0], 21], ['s', [1, 3, 4], 15], ['s', [5, 5, 0], 13], ['s', [1, 2, 4], 18]],
  [['p', [4, 3], 6], ['s', [3, 0, 5], 13], ['s', [4, 3, 0], 10], ['s', [5, 4, 0], 14], ['s', [1, 2, 5], 19], ['s', [1, 5, 4], 13]],
  [['s', [0, 4, 2], 13], ['s', [4, 2, 3], 18], ['s', [0, 1, 2], 16], ['p', [3, 0], 6], ['d', [4, 0], 4], ['s', [1, 5, 2], 18]],
  [['d', [3, 5], 7], ['s', [3, 5, 0], 16], ['s', [5, 4, 3], 18], ['p', [2, 5], 6], ['d', [3, 0], 1], ['s', [3, 3, 1], 19]]];
export const calcul = ([t, l], v) => t === 's' ? l.reduce((a, i) => a + v[i], 0) : t === 'p' ? v[l[0]] * v[l[1]] : v[l[0]] - v[l[1]];
export function resoudre(S) {
  const sol = [], v = Array(6).fill(0), f = i => { if (S.some(q => q[1].every(k => k < i) && calcul(q, v) !== q[2])) return; if (i === 6) { sol.push([...v]); return; } for (let x = 1; x < 10; x++) if (!v.slice(0, i).includes(x)) { v[i] = x; f(i + 1); v[i] = 0; } };
  f(0); return sol;
}
const givre = {
  id: 'givre', titre: 'Les vitres givrées', lieu: 'Sas de cryogénie', capteur: 'micro',
  recit: ['Merci. Le courant revient.', 'La salle de cryogénie est derrière ce sas, et ses consignes sont écrites sur vos deux vitres. Le givre les recouvre.', "Vous avez de l'air chaud dans les poumons. Servez-vous-en."],
  mira: 'Chaque symbole vaut un chiffre de 1 à 9, et deux symboles n\'ont jamais la même valeur. Donnez le code dans l\'ordre affiché.',
  consigne: 'Souffle sur le micro pour ramollir le givre, puis essuie-le vite avec le doigt. Il se reforme.',
  aides: [null, null],
  aideCalculee(e, n) { const v = resoudre(SYSTEMES[e.s])[0]; return n ? `Trois valeurs : ${[1, 3, 5].map(i => `${PICTOS[i]} ${v[i]}`).join(', ')}.` : `Le symbole ${PICTOS[0]} vaut ${v[0]}. Combinez les égalités de vos deux vitres qui partagent les mêmes symboles.`; },
  creer: () => ({ s: alea(SYSTEMES.length), o: melange([0, 1, 2, 3, 4, 5]).slice(0, 4) }),
  agir(e, r, m) { if (m.a !== 'code') return true; const c = String(m.v || '').replace(/\D/g, ''); if (c.length !== 4) return 'Le code a quatre chiffres'; const v = resoudre(SYSTEMES[e.s])[0]; return c === e.o.map(i => v[i]).join('') ? 'resolu' : 'faux'; },
  tv: e => ({ o: e.o }), role: (e, r) => ({ eg: SYSTEMES[e.s].slice(r * 3, r * 3 + 3) }),
  carnet: ['Sas de cryogénie', ['Le sas est ouvert.']],
};

// ---------- Mélodie : l'un entend, l'autre rejoue ----------
const LONGUEURS = [5, 6, 7];
const tirerAir = n => { const l = [alea(5)]; while (l.length < n) { const x = alea(5); if (x !== l.at(-1)) l.push(x); } for (let i = 0; i < 5; i++) if (!l.includes(i) && n > 5) l[1 + i % (n - 1)] = i; return l; };
const melodie = {
  id: 'melodie', titre: 'La serrure musicale', lieu: 'Porte du pont supérieur', capteur: 'son',
  recit: ['Les fusibles sont en place. La porte du pont supérieur ne répond qu\'à une mélodie.', "L'équipage la fredonnait en passant. J'avoue que je n'ai jamais compris l'intérêt."],
  mira: 'Trois mélodies, de plus en plus longues. Fredonnez, sifflez, chantez : je ne juge pas.',
  consigne: "L'un écoute la mélodie sur son téléphone et la chante. L'autre la rejoue sur des touches sans aucun nom.",
  aides: [null, null],
  aideCalculee(e, n) { return n ? `Touches à jouer pour cette mélodie : ${e.airs[e.m].map(x => e.t[e.m].indexOf(x) + 1).join(', ')}.` : `Pour cette mélodie, de la note la plus grave à la plus aiguë, les touches sont : ${[0, 1, 2, 3, 4].map(x => e.t[e.m].indexOf(x) + 1).join(', ')}.`; },
  creer: () => ({ m: 0, airs: LONGUEURS.map(tirerAir), t: LONGUEURS.map(() => melange([0, 1, 2, 3, 4])), s: [] }),
  agir(e, r, m) {
    if (r !== 1 - e.m % 2) return true;
    if (m.a === 'vider') { e.s = []; return; }
    if (m.a !== 'touche' || !entier(m.i, 0, 4)) return true;
    e.s.push(e.t[e.m][m.i]); if (e.s.length < e.airs[e.m].length) return;
    const ok = e.s.join() === e.airs[e.m].join(); e.s = []; if (!ok) return 'casse'; if (++e.m === 3) return 'resolu'; return 'etape';
  },
  tv: e => ({ m: e.m, n: e.s.length, sur: e.airs[e.m].length }),
  role: (e, r) => r === e.m % 2 ? { air: e.airs[e.m], m: e.m } : { t: e.t[e.m], n: e.s.length, sur: e.airs[e.m].length, m: e.m },
  carnet: ['Porte du pont supérieur', ['La serrure musicale est ouverte.']],
};

// ---------- Silence : mimer sans déclencher le micro ----------
const MOTS = [['marteau', 'hache', 'tournevis', 'scie', 'perceuse', 'pinceau'], ['piano', 'batterie', 'violon', 'accordéon', 'guitare', 'harpe'], ['nager', 'plonger', 'ramer', 'surfer', 'pêcher', 'skier'], ['robot', 'zombie', 'astronaute', 'danseuse', 'funambule', "chef d'orchestre"], ['lion', 'singe', 'éléphant', 'kangourou', 'crabe', 'serpent'], ['coudre', 'repasser', 'tricoter', 'balayer', 'cuisiner', 'jardiner'], ['rire', 'éternuer', 'bâiller', 'ronfler', 'pleurer', 'avoir le hoquet'], ['jumelles', 'appareil photo', 'microscope', 'lampe de poche', 'télescope', 'loupe']];
const silence = {
  id: 'silence', titre: 'Pas un bruit', lieu: 'Couloir central', capteur: 'micro', muet: true,
  recit: ['Une vieille plaisanterie d\'équipage, rien de plus. Ne perdez pas de temps avec ce message.', "Je vais tout de même écouter ce que vous dites, à présent. Par sécurité."],
  mira: 'Je vous écoute.',
  consigne: 'MIRA écoute par vos deux micros. À partir de maintenant, plus un mot : mimez.',
  aides: ['Les six mots proposés appartiennent toujours à la même famille. Mimez le détail qui distingue le tien des cinq autres, pas la famille.', null],
  aideCalculee: e => `Le mot en cours est « ${MOTS[e.f[e.k]][e.b[e.k]]} ».`,
  creer: () => ({ pret: [false, false], k: 0, f: melange([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 6), b: Array.from({ length: 6 }, () => alea(6)) }),
  agir(e, r, m) {
    if (m.a === 'micro') { if (e.pret[r]) return true; e.pret[r] = true; return; }
    if (!e.pret[0] || !e.pret[1]) return true;
    if (m.a === 'bruit') return 'bruit';
    if (m.a !== 'mot' || r !== 1 - e.k % 2 || !entier(m.i, 0, 5)) return true;
    const ok = m.i === e.b[e.k]; if (!ok) { e.b[e.k] = alea(6); return 'casse'; } if (++e.k === 6) return 'resolu'; return 'etape';
  },
  tv: e => ({ k: e.k, pret: e.pret }),
  role: (e, r) => !e.pret[0] || !e.pret[1] ? { attente: e.pret[r] } : r === e.k % 2 ? { mime: MOTS[e.f[e.k]][e.b[e.k]], k: e.k } : { mots: MOTS[e.f[e.k]], k: e.k },
  carnet: ['Couloir central', ['Vous êtes passés sans que MIRA vous entende.']],
};

// ---------- Couleurs : la caméra comme capteur ----------
export const TEINTES = ['rouge', 'jaune', 'vert', 'bleu', 'blanc', 'noir'];
export const INDICES_T = [
  [['av', 5, 3], ['nv', 0, 5], ['nv', 3, 4], ['e2', 5, 2], ['vo', 4, 2], ['e2', 0, 4]],
  [['vo', 4, 2], ['vo', 2, 1], ['av', 1, 4], ['av', 2, 0], ['vo', 3, 4], ['av', 5, 2]],
  [['av', 3, 1], ['av', 4, 1], ['e2', 0, 3], ['av', 1, 2], ['vo', 0, 5], ['pp', 2, 5]]];
export const testT = ([t, a, b], p) => ({ av: p[a] < p[b], vo: Math.abs(p[a] - p[b]) === 1, nv: Math.abs(p[a] - p[b]) > 1, e2: Math.abs(p[a] - p[b]) === 3, pp: p[a] !== b })[t];
const direT = ([t, a, b]) => { const A = `Le ${TEINTES[a]}`, B = TEINTES[b]; return { av: `${A} vient avant le ${B}.`, vo: `${A} et le ${B} se suivent, dans un sens ou dans l'autre.`, nv: `${A} et le ${B} ne se suivent pas.`, e2: `Il y a exactement deux couleurs entre le ${TEINTES[a]} et le ${B}.`, pp: `${A} n'est pas en ${['première', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'dernière'][b]} position.` }[t]; };
export function ordres(I) { const sol = [], f = l => { if (l.length === 6) { const p = l.reduce((a, c, i) => (a[c] = i, a), []); if (I.every(q => testT(q, p))) sol.push(l); return; } for (let c = 0; c < 6; c++) if (!l.includes(c)) f([...l, c]); }; f([]); return sol; }
const couleurs = {
  id: 'couleurs', titre: 'Le spectromètre', lieu: 'Soute à échantillons', capteur: 'camera',
  recit: ["L'air est respirable. Le spectromètre, lui, réclame six échantillons de couleur, dans un ordre précis.", 'Il n\'y a plus rien en soute. Fouillez donc autour de vous.'],
  mira: 'Je ne vois rien, vos caméras ne passent plus par moi. Il faudra vous débrouiller.',
  consigne: 'Trouvez l\'ordre des six couleurs, puis visez de vrais objets autour de vous. Chacun scanne une couleur sur deux.',
  aides: [null, null],
  aideCalculee(e, n) { const o = ordres(INDICES_T[e.s])[0].map(c => TEINTES[c]); return n ? `L'ordre est : ${o.join(', ')}.` : `La série commence par le ${o[0]} et finit par le ${o[5]}.`; },
  creer: () => ({ s: alea(INDICES_T.length), l: [] }),
  agir(e, r, m) { if (m.a !== 'scan') return true; if (r !== e.l.length % 2) return "C'est au tour de ton équipier"; if (!entier(m.c, 0, 5)) return 'Couleur trop incertaine. Rapproche-toi, avec plus de lumière.'; if (m.c !== ordres(INDICES_T[e.s])[0][e.l.length]) { e.l = []; return 'casse'; } e.l.push(m.c); return e.l.length === 6 ? 'resolu' : 'etape'; },
  tv: e => ({ l: e.l }), role: (e, r) => ({ indices: INDICES_T[e.s].slice(r * 3, r * 3 + 3).map(direT), n: e.l.length, tour: e.l.length % 2 === r }),
  carnet: ['Soute à échantillons', ['Le spectromètre a ses six couleurs.']],
};

// ---------- Coffre : tourner le téléphone comme un volant ----------
const CRANS = 40;
const coffre = {
  id: 'coffre', titre: 'Le coffre du mécanicien', lieu: 'Atelier', capteur: 'inclinaison',
  recit: ['Le réacteur chauffe. Le mécanicien gardait la carte du ciel dans son coffre personnel.', "Il ne m'a jamais donné la combinaison. C'est vexant, quand on y pense."],
  mira: 'Une molette pour l\'un, un stéthoscope pour l\'autre.',
  consigne: 'Celui qui tourne ne sait pas où s\'arrêter. Celui qui écoute entend un cran sourd au bon numéro.',
  aides: [null, null],
  aideCalculee(e, n) { const x = e.c[e.n]; return n ? `Numéros de cette moitié du coffre : ${e.c.slice(e.n < 3 ? 0 : 3, e.n < 3 ? 3 : 6).join(', ')}.` : `Le numéro actuel est entre ${Math.max(0, x - 1 - x % 5)} et ${Math.min(CRANS - 1, x + 6 - x % 5)}. Tournez lentement, cran par cran.`; },
  creer() { const c = []; while (c.length < 6) { const x = alea(CRANS); if (!c.includes(x) && (!c.length || Math.abs(x - c.at(-1)) > 5)) c.push(x); } return { c, n: 0 }; },
  agir(e, r, m) {
    if (r !== (e.n < 3 ? 0 : 1) || !entier(m.v, 0, CRANS - 1)) return true;
    if (m.a === 'cran') return { relais: { a: 1 - r, tv: { v: m.v }, tel: { ok: m.v === e.c[e.n] } } };
    if (m.a === 'bloquer') { if (m.v !== e.c[e.n]) { e.n = e.n < 3 ? 0 : 3; return 'casse'; } return ++e.n === 6 ? 'resolu' : 'etape'; }
    return true;
  },
  tv: e => ({ n: e.n }), role: (e, r) => ({ tourne: r === (e.n < 3 ? 0 : 1), n: e.n }),
  carnet: ['Atelier', ['Le coffre contenait la vieille carte du ciel.']],
};

// ---------- Sonde : piloter en inclinant ----------
const sonde = {
  id: 'sonde', titre: 'Le champ de débris', lieu: 'Baie de lancement', capteur: 'inclinaison', tele: true,
  recit: ['Le cap est verrouillé. Mais des débris vous séparent du cœur de la station.', 'Une sonde peut ouvrir la voie, en activant six balises. Je pourrais la piloter. Vous ne voudrez pas, je suppose.'],
  mira: 'Un choc ramène la sonde au quai. Les balises déjà activées le restent.',
  consigne: 'Incline ton téléphone pour pousser la sonde. Chacun ne contrôle qu\'une direction : regardez la télé.',
  aides: ['Attendez à l\'arrêt, à plat, que les débris passent, puis repartez ensemble en comptant à voix haute. De petites inclinaisons suffisent.', null],
  aideCalculee(e) { e.lent = true; return 'MIRA a relâché son emprise : les débris vont maintenant deux fois moins vite.'; },
  creer: () => ({ pris: 0, lent: false }),
  agir(e, r, m) {
    if (r < 0) { if (m.a === 'choc') return 'choc'; if (m.a === 'balise' && m.n === e.pris) return ++e.pris === BALISES.length ? 'resolu' : 'etape'; return true; }
    if (m.a === 'pousser' && typeof m.v === 'number' && Math.abs(m.v) <= 1) return { relais: { tv: { r, v: m.v } } }; return true;
  },
  tv: e => ({ pris: e.pris, lent: e.lent }), role: (e, r) => ({ axe: r ? 'v' : 'h', pris: e.pris }),
  carnet: ['Baie de lancement', ['Le passage vers le cœur est dégagé.']],
};

// ---------- Sceau : plusieurs doigts en même temps ----------
const DOIGTS = [2, 3, 3, 4, 3, 4];
const motif = n => melange([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, n).sort();
const manches = () => DOIGTS.map(n => [motif(n), motif(n)]);
const sceau = {
  id: 'sceau', titre: 'Le sceau à huit touches', lieu: 'Porte du cœur', capteur: 'tactile',
  recit: ['Vous voilà devant ma porte.', 'Elle se ferme avec les doigts de deux personnes. Six accords, et une seule respiration entre chaque. Personne n\'a jamais réussi du premier coup.'],
  mira: 'Le compte à rebours démarre au premier accord réussi.',
  consigne: 'Pose plusieurs doigts en même temps. Ton équipier voit quelles touches tu dois tenir, mais son schéma est retourné, tête en bas.',
  aides: ["Le schéma est tourné d'un demi-tour : la touche en haut à gauche du schéma est celle en bas à droite du téléphone. Numérotez vos touches à voix haute avant de commencer.", null],
  aideCalculee(e) { e.max = 100000; return 'Vous avez maintenant 100 secondes au lieu de 50.'; },
  creer: () => ({ k: 0, l: manches(), d: [[], []], debut: 0, max: 50000 }),
  agir(e, r, m, t) {
    if (e.k && t - e.debut > e.max) { Object.assign(e, { k: 0, l: manches(), d: [[], []], debut: 0 }); return 'casse'; }
    if (m.a !== 'doigts' || !Array.isArray(m.l) || m.l.length > 8) return true;
    e.d[r] = [...new Set(m.l.filter(x => entier(x, 0, 7)))].sort(); if (![0, 1].every(i => e.d[i].join() === e.l[e.k][i].join())) return true;
    if (!e.k) e.debut = t; if (++e.k === DOIGTS.length) return 'resolu'; return 'etape';
  },
  tv: (e, t) => ({ k: e.k, total: DOIGTS.length, r: e.k ? Math.max(0, e.max - (t - e.debut)) : 0 }),
  role: (e, r, t) => ({ schema: e.l[e.k][1 - r].map(x => 7 - x), k: e.k, r: e.k ? Math.max(0, e.max - (t - e.debut)) : 0 }),
  carnet: ['Porte du cœur', ['Le sceau est brisé.']],
};
export const TEL = { givre, melodie, silence, couleurs, coffre, sonde, sceau };
