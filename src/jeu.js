// Déroulement de la partie : salon, récits, énigmes, chronomètre, aides, choix final.
import { ENIGMES, PLAIDOYER, FINS, ECHEC } from './enigmes.js';
export const VERSION = 2;
const MIN = 60000;
export const REGLAGES = { duree: 60 * MIN, durees: [60, 75, 90], faux: 1 * MIN, casse: 15000, bruit: 20000, choc: 5000, aides: [1 * MIN, 2 * MIN], passer: 6 * MIN, prolonger: 15 * MIN };

export const nouvellePartie = () => ({ v: VERSION, phase: 'salon', joueurs: [], pret: [false, false], n: 0, e: null, duree: REGLAGES.duree, reste: REGLAGES.duree, depuis: null, pause: false, aide: 0, textes: [], carnet: [], evt: { n: 0, k: '' }, stats: { faux: 0, aides: 0, passees: 0, temps: [] }, votes: [null, null], fin: null, prolonge: false });
export function nouveauJoueur(g, { jeton, nom }) { g.joueurs.push({ jeton, nom, on: true }); return g.joueurs.length - 1; }
export const restant = (g, t = Date.now()) => Math.max(0, g.reste - (g.depuis ? t - g.depuis : 0));
const arreter = (g, t) => { g.reste = restant(g, t); g.depuis = null; };
const marcher = (g, t) => { g.depuis ??= t; };
const retirer = (g, ms, t) => { g.reste -= ms; if (restant(g, t) <= 0) echouer(g, t); };
const evt = (g, k) => { g.evt = { n: g.evt.n + 1, k }; };
export const delai = (g, t = Date.now()) => g.depuis ? restant(g, t) : null;
export function etapeAuto(g, t = Date.now()) { if (g.depuis && restant(g, t) <= 50) echouer(g, t); }
function echouer(g, t) { arreter(g, t); g.reste = 0; g.phase = 'echec'; g.pause = false; evt(g, 'echec'); }
function recit(g) { g.phase = 'recit'; g.pret = [false, false]; g.e = null; }
function commencer(g, t) { g.phase = 'enigme'; g.e = ENIGMES[g.n].creer(); g.aide = 0; g.textes = []; g.debut = restant(g, t); marcher(g, t); evt(g, 'debut'); }
function suite(g, t) {
  arreter(g, t); g.stats.temps.push(Math.max(0, g.debut - g.reste)); g.carnet.push(ENIGMES[g.n].carnet); g.n++; evt(g, 'resolu');
  if (g.n < ENIGMES.length) recit(g); else { g.phase = 'choix'; g.e = null; }
}
// Renvoie un texte d'erreur, true s'il n'y a rien à diffuser, ou rien.
export function agir(g, r, m, t = Date.now()) {
  if (r > 1 || (r < 0 && !(m.t === 'jeu' && g.phase === 'enigme' && ENIGMES[g.n].tele))) return true; // la télé ne parle que dans les énigmes prévues pour
  if (m.t === 'pret') {
    if (g.phase === 'salon') { if (g.joueurs.length < 2) return 'Il faut deux téléphones connectés'; return recit(g); }
    if (g.phase === 'recit') { g.pret[r] = true; if (g.pret[0] && g.pret[1]) commencer(g, t); return; }
    return true;
  }
  if (m.t === 'duree' && g.phase === 'salon') { if (!REGLAGES.durees.includes(m.v)) return 'Durée inconnue'; g.duree = g.reste = m.v * MIN; return; }
  if (m.t === 'echanger' && g.phase === 'salon') { g.joueurs.reverse(); return; }
  if (m.t === 'choisir' && g.phase === 'choix') {
    if (!['effacer', 'emmener'].includes(m.v)) return 'Choix inconnu'; g.votes[r] = m.v;
    if (g.votes[0] && g.votes[1]) { g.fin = g.votes[0] === g.votes[1] ? g.votes[0] : 'partages'; g.phase = 'fin'; evt(g, 'fin'); } return;
  }
  if (m.t === 'prolonger' && g.phase === 'echec') { g.reste = REGLAGES.prolonger; g.debut += REGLAGES.prolonger; g.prolonge = true; g.phase = 'enigme'; marcher(g, t); evt(g, 'debut'); return; }
  if (m.t === 'rejouer' && (g.phase === 'fin' || g.phase === 'echec')) { const j = g.joueurs, n = g.evt.n; const duree = g.duree; Object.assign(g, nouvellePartie(), { joueurs: j, duree, reste: duree }); g.evt.n = n + 1; return; }
  if (g.phase !== 'enigme') return true;
  if (g.depuis && restant(g, t) <= 0) { echouer(g, t); return; }
  if (m.t === 'pause') { g.pause = !g.pause; if (g.pause) arreter(g, t); else marcher(g, t); return; }
  if (g.pause) return r < 0 ? true : 'La partie est en pause';
  const E = ENIGMES[g.n];
  if (m.t === 'aide') {
    if (m.n !== g.aide) return true; // l'autre joueur vient de la demander
    if (g.aide >= 2) { g.stats.passees++; retirer(g, REGLAGES.passer, t); if (g.phase === 'enigme') suite(g, t); return; }
    g.textes.push(E.aides[g.aide] ?? E.aideCalculee(g.e, g.aide)); retirer(g, REGLAGES.aides[g.aide], t); g.aide++; g.stats.aides++; if (g.phase === 'enigme') evt(g, 'aide'); return;
  }
  if (m.t !== 'jeu') return true;
  const x = E.agir(g.e, r, m, t);
  if (x === 'resolu') return suite(g, t);
  if (x === 'etape') return evt(g, 'etape');
  if (x === 'faux' || x === 'casse' || x === 'bruit' || x === 'choc') { if (x === 'faux') g.stats.faux++; evt(g, x); return retirer(g, REGLAGES[x], t); }
  return x;
}
// Ce que voit un écran : r = -1 pour la télé, 0 ou 1 pour un téléphone. Les solutions ne partent jamais du serveur.
export function vue(g, r, t = Date.now()) {
  const E = ENIGMES[g.n], v = { phase: g.phase, moi: r, joueurs: g.joueurs.map(p => ({ nom: p.nom, on: p.on })), reste: restant(g, t), duree: g.duree, marche: !!g.depuis, pause: g.pause, n: g.n, total: ENIGMES.length, pret: g.pret, evt: g.evt, prolonge: g.prolonge };
  if (E && ['recit', 'enigme', 'echec'].includes(g.phase)) Object.assign(v, { id: E.id, titre: E.titre, lieu: E.lieu });
  if (E?.muet && g.phase === 'enigme') v.muet = true;
  if (g.phase === 'recit') v.recit = E.recit;
  if (g.phase === 'enigme') {
    v.mira = (g.e.texte || g.e.cles) ? E.miraEtape : E.mira;
    if (r < 0) v.d = E.tv(g.e, t); else Object.assign(v, { d: E.role(g.e, r, t), consigne: g.e.texte || g.e.cles ? E.consigneEtape : E.consigne, aide: g.aide, textes: g.textes, prix: [...REGLAGES.aides, REGLAGES.passer].map(x => x / MIN) });
  }
  if (r >= 0) v.carnet = g.carnet;
  if (g.phase === 'choix') { v.recit = PLAIDOYER; v.vote = r < 0 ? g.votes.map(Boolean) : g.votes[r]; }
  if (g.phase === 'fin') v.fin = FINS[g.fin];
  if (g.phase === 'echec') v.fin = ECHEC;
  if (g.phase === 'fin' || g.phase === 'echec') v.stats = { ...g.stats, temps: g.stats.temps.map((x, i) => [ENIGMES[i].titre, x]) };
  return v;
}
