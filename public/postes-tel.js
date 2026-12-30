// Les postes qui se jouent avec les capteurs du téléphone.
import { $, esc } from './commun.js';
import { son, jouerNote, tic } from './son.js';
import * as C from './capteurs.js';
import { picto, egalite } from './dessin.js';
const TEINTES = [['rouge', '#c62828', '#fff'], ['jaune', '#ffd23f', '#0d3038'], ['vert', '#3c8d53', '#fff'], ['bleu', '#2766a8', '#fff'], ['blanc', '#fff', '#0d3038'], ['noir', '#111', '#fff']];
const NOMS = { micro: 'le micro', camera: 'la caméra', inclinaison: "le capteur d'inclinaison" };
let g, env, redessiner, sans = {}, mem = {}, doigts = new Map(), avant = 0;
export function brancher(o) { env = o.env; redessiner = o.redessiner; requestAnimationFrame(boucle); }
export function changer() { C.fermer(); mem = {}; doigts.clear(); }
const jeu = (a, o) => env({ t: 'jeu', a, ...o });
export const suivre = v => { g = v; };

// Page d'activation, avec une sortie de secours : un capteur refusé ne bloque jamais la partie.
function avec(type, corps, secours) {
  if (sans[type]) return secours; if (C.ouvert(type)) return corps; C.rouvrir(type, redessiner);
  return `<div class="plaque"><h2>Cette énigme utilise ${NOMS[type]}</h2><p>Rien n'est enregistré ni envoyé.</p><button class="fort" data-activer="${type}">Activer ${NOMS[type]}</button><button data-sans="${type}">Continuer sans</button></div>`;
}
const vitre = d => `<div class="vitre"><ul>${d.eg.map(e => `<li>${egalite(e)}</li>`).join('')}</ul><canvas id="givre" aria-label="Vitre couverte de givre"></canvas></div><div class="jauge" aria-hidden="true"><i id="chaleur"></i></div><p id="conseil"></p><form class="plaque" data-f="code"><label><b>Code du sas</b><input name="v" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" required></label><button class="fort">Ouvrir le sas</button></form>`;
const viseur = d => `<div class="plaque">${sans.camera ? '<p>Sans caméra : choisis la couleur, puis touche un objet de cette couleur pour de vrai.</p>' : '<div class="viseur"><canvas id="oeil" width="320" height="240"></canvas><b id="teinte">…</b></div>'}${sans.camera ? `<div class="reactifs">${TEINTES.map(([n, f, t], i) => `<button data-scan="${i}" style="background:${f};color:${t}" ${d.tour ? '' : 'disabled'}>${n}</button>`).join('')}</div>` : `<button class="fort" data-scan="vue" ${d.tour ? '' : 'disabled'}>Scanner la couleur n° ${d.n + 1}</button>`}${d.tour ? '' : `<p>C'est à ton équipier de scanner la couleur n° ${d.n + 1}.</p>`}</div>`;
export const POSTES_TEL = {
  givre: d => avec('micro', vitre(d), vitre(d)),
  melodie: d => d.air ? `<div class="plaque"><h2>Mélodie ${d.m + 1} sur 3</h2><p>Chante-la à ton équipier. Tu peux la réécouter autant que tu veux.</p><button class="fort geant" data-ecouter>Écouter la mélodie</button></div>` : `<div class="plaque"><h2>Mélodie ${d.m + 1} sur 3</h2><p>Rejoue les ${d.sur} notes. Au moindre faux pas, il faut recommencer.</p><div class="touches">${d.t.map((_, i) => `<button data-touche="${i}" aria-label="Touche ${i + 1}"></button>`).join('')}</div><p>Notes jouées : <b>${d.n} sur ${d.sur}</b></p><button data-vider>Effacer et reprendre</button></div>`,
  silence: d => d.attente !== undefined ? (d.attente ? '<p>On attend ton équipier.</p>' : avec('micro', '<div class="plaque"><p>Pose les bavardages. Dès que vous êtes prêts tous les deux, plus un bruit.</p><button class="fort" data-micro>Je me tais</button></div>', '<div class="plaque"><p>Sans micro, on compte sur ton honnêteté : pas un mot.</p><button class="fort" data-micro>Je me tais</button></div>'))
    : `<div class="jauge bruit" aria-hidden="true"><i id="bruit"></i></div>` + (d.mime ? `<div class="plaque"><p>Mime ce mot, sans un bruit :</p><div class="mot">${esc(d.mime)}</div></div>` : `<div class="plaque"><p>Que mime ton équipier ?</p><div class="deux">${d.mots.map((m, i) => `<button data-mot="${i}">${esc(m)}</button>`).join('')}</div></div>`),
  couleurs: d => `<div class="plaque notice"><h2>Tes indices</h2><ul>${d.indices.map(x => `<li>${x}</li>`).join('')}</ul></div>${avec('camera', viseur(d), viseur(d))}`,
  coffre: d => d.tourne ? avec('inclinaison', molette(false), molette(true)) : `<div class="plaque"><h2>Écoute la serrure</h2><p>Colle le téléphone à ton oreille. Chaque cran fait un petit clic. Le bon fait un bruit plus sourd.</p><div class="oreille" id="oreille"></div><p>Guide ton équipier : « plus lentement », « reviens », « stop ».</p></div>`,
  sonde: d => `<div class="plaque"><h2>${d.axe === 'h' ? 'Tu pousses à gauche et à droite' : 'Tu pousses en haut et en bas'}</h2>${avec('inclinaison', `<div class="niveau ${d.axe}"><i id="bulle"></i></div><p>${d.axe === 'h' ? 'Penche le téléphone sur les côtés.' : 'Bascule le haut du téléphone vers l\'avant ou vers toi.'}</p><button data-plat>Cette position est mon point neutre</button>`, `<div class="croix ${d.axe === 'v' ? 'v' : ''}">${(d.axe === 'h' ? ['← Gauche', 'Droite →'] : ['↑ Haut', '↓ Bas']).map((t, i) => `<button data-pousse="${i ? 1 : -1}">${t}</button>`).join('')}</div>`)}</div>`,
  sceau: () => `<p id="chaine"></p><div class="touches8" id="t8">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<div data-p="${i}"></div>`).join('')}</div><div class="plaque notice"><div class="schema"><div id="schema">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<i data-s="${i}"></i>`).join('')}</div><p><b>Schéma pour ton équipier</b><br>Il est retourné, tête en bas.</p></div></div><button data-bascule>${mem.bascule ? 'Revenir aux doigts maintenus' : 'Mon écran ne prend pas plusieurs doigts'}</button>`,
};
const molette = s => `<div class="plaque"><div class="molette"><svg viewBox="-50 -50 100 100" aria-hidden="true"><g id="molette">${Array.from({ length: 40 }, (_, i) => `<path d="M0 -46V${i % 5 ? -41 : -37}" transform="rotate(${i * 9})" stroke="#0d3038" stroke-width="${i % 5 ? .8 : 1.8}"/>`).join('')}<circle r="33" fill="#14505a"/><path d="M0 -31V-24" stroke="#dfe7de" stroke-width="4" stroke-linecap="round"/></g></svg><b id="numero">0</b></div>${s ? '<input type="range" id="glisse" min="0" max="39" value="0" aria-label="Molette">' : "<p>Tiens le téléphone debout et tourne-le comme un volant. Verrouille la rotation de l'écran si l'image pivote.</p>"}<button class="fort geant" data-bloquer>Bloquer ici</button></div>`;

export function apres() { // compléments posés sans reconstruire la page, pour ne pas perdre les doigts posés
  if (g.phase !== 'enigme' || g.id !== 'sceau' || !$('#schema')) return; const d = g.d;
  document.querySelectorAll('#schema i').forEach(e => e.classList.toggle('plein', d.schema.includes(+e.dataset.s))); mem.fin = d.k ? performance.now() + d.r : 0; mem.k = d.k; peindre();
}
const peindre = () => { const l = tenus(); document.querySelectorAll('#t8 div').forEach(e => e.classList.toggle('plein', l.includes(+e.dataset.p))); };
const tenus = () => mem.bascule ? [...(mem.fixes || [])] : [...new Set(doigts.values())];
const envoyerDoigts = () => { peindre(); jeu('doigts', { l: tenus() }); };
const gravures = {};
function texture(w, h) { const k = w + 'x' + h; if (gravures[k]) return gravures[k]; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#d6e8ee'; x.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const a = Math.random() * w, b = Math.random() * h, r = 8 + Math.random() * 40, t = Math.random() * 7; x.strokeStyle = `rgba(255,255,255,${.25 + Math.random() * .6})`; x.lineWidth = .6 + Math.random() * 1.6; x.beginPath(); for (let j = 0; j < 3; j++) { const u = t + j * Math.PI / 3; x.moveTo(a - Math.cos(u) * r, b - Math.sin(u) * r); x.lineTo(a + Math.cos(u) * r, b + Math.sin(u) * r); } x.stroke(); } return gravures[k] = c; }
function geler(dt) {
  const cv = $('#givre'); if (!cv) return; const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; const x = cv.getContext('2d'), T = texture(w, h);
  if (cv.width !== w || cv.height !== h || !cv.dataset.ok) { cv.width = w; cv.height = h; cv.dataset.ok = 1; x.drawImage(T, 0, 0); }
  const n = C.niveau(); mem.fond = Math.min((mem.fond ?? .02) * 1.002 + .00001, Math.max(n, .004)); const souffle = sans.micro ? !!mem.pointe : n > Math.max(.05, mem.fond * 4);
  mem.chaud = Math.max(0, Math.min(1, (mem.chaud || 0) + (souffle ? dt / (sans.micro ? 2.5 : 1.1) : -dt / 5)));
  mem.gel = (mem.gel || 0) + dt; if (mem.gel > .15) { mem.gel = 0; x.globalAlpha = mem.chaud > .3 ? .02 : .06; x.drawImage(T, 0, 0); x.globalAlpha = 1; }
  $('#chaleur').style.width = mem.chaud * 100 + '%'; $('#conseil').textContent = mem.chaud > .3 ? 'Le givre est mou, essuie !' : sans.micro ? 'Garde le doigt appuyé pour réchauffer la vitre.' : 'Souffle sur le bas du téléphone.';
}
let surveille = 0, fort = 0;
export const treve = () => { surveille = performance.now() + 2500; mem.amb = undefined; };
function ecouter(dt) {
  const e = $('#bruit'); if (!e || sans.micro) return; const n = C.niveau(), t = performance.now(); if (t < surveille - 1000) { e.style.width = '0'; return; }
  if (t < surveille || mem.amb === undefined) { mem.amb = Math.max(.004, (mem.amb ?? n) * .9 + n * .1); return; }
  const seuil = Math.max(.035, Math.min(.12, mem.amb * 4)); e.style.width = Math.min(100, n / seuil * 80) + '%'; fort = n > seuil ? fort + dt : Math.max(0, fort - dt); if (fort > .25) { fort = 0; treve(); surveille += 1500; jeu('bruit'); }
}
function viser() { const cv = $('#oeil'), v = C.image(); if (!cv || !v) return; const x = cv.getContext('2d', { willReadFrequently: true }), r = Math.max(320 / v.videoWidth, 240 / v.videoHeight), w = v.videoWidth * r, h = v.videoHeight * r; x.drawImage(v, (320 - w) / 2, (240 - h) / 2, w, h); const p = x.getImageData(140, 100, 40, 40).data, s = [0, 0, 0]; for (let i = 0; i < p.length; i += 4) { s[0] += p[i]; s[1] += p[i + 1]; s[2] += p[i + 2]; } mem.vue = C.nommer(...s.map(a => a / 1600)); x.strokeStyle = '#ffc648'; x.lineWidth = 4; x.strokeRect(138, 98, 44, 44); $('#teinte').textContent = mem.vue < 0 ? 'Couleur incertaine' : `Je vois : ${TEINTES[mem.vue][0]}`; }
function tourner(t) {
  const n = $('#numero'); if (!n) return; let a; if (sans.inclinaison) a = +$('#glisse').value * 9; else { const s = C.angles(); if (!s) return; a = s.volant; }
  let c = Math.round(a / 9) % 40; if (mem.cran !== undefined && c !== mem.cran) { const e = Math.abs(((a - mem.cran * 9 + 540) % 360) - 180); if (e < 5.5) c = mem.cran; } // évite de trembler entre deux crans
  $('#molette').setAttribute('transform', `rotate(${-a})`); n.textContent = c; if (c !== mem.cran && t - (mem.env || 0) > 60) { mem.cran = c; mem.env = t; jeu('cran', { v: c }); }
}
function pencher(t) {
  let v = 0; if (sans.inclinaison) v = mem.pousse || 0; else { const b = $('#bulle'), s = C.angles(); if (!b || !s) return; mem.neutre ??= { avant: s.avant, cote: 0 }; const x = g.d.axe === 'h' ? s.cote / 28 : (s.avant - mem.neutre.avant) / 22; v = Math.abs(x) < .12 ? 0 : Math.max(-1, Math.min(1, x)); b.style.setProperty('--v', v); }
  v = Math.round(v * 20) / 20; if (t - (mem.env || 0) > (v === mem.v ? 900 : 70)) { mem.v = v; mem.env = t; jeu('pousser', { v }); }
}
function boucle(t) {
  requestAnimationFrame(boucle); const dt = Math.min(.1, (t - avant) / 1000); avant = t; if (!g || g.phase !== 'enigme' || g.pause) return;
  if (g.id === 'givre') geler(dt); else if (g.id === 'silence') ecouter(dt); else if (g.id === 'couleurs') viser(); else if (g.id === 'coffre') tourner(t); else if (g.id === 'sonde') pencher(t);
  else if (g.id === 'sceau' && $('#chaine')) { const r = mem.fin ? Math.max(0, mem.fin - t) : 0; $('#chaine').innerHTML = `<b>Accord ${(mem.k || 0) + 1} sur 6.</b> ${mem.fin ? `Reste ${Math.ceil(r / 1000)} s` : 'Le compte à rebours démarre au premier accord réussi.'}`; if (mem.fin && !r) { mem.fin = 0; envoyerDoigts(); } }
}
export function direct(d) { if (g?.id !== 'coffre') return; tic(d.ok); const o = $('#oreille'); if (o) { o.classList.remove('bat'); void o.offsetWidth; o.classList.add('bat'); } }

// ---------- Touchers ----------
const app = $('#app');
app.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.activer) { b.disabled = true; try { await C.activer(d.activer); } catch { b.disabled = false; b.textContent = 'Réessayer'; b.insertAdjacentHTML('beforebegin', `<p role="alert"><b>Le téléphone a refusé.</b> Autorise l'accès dans les réglages du navigateur, ou continue sans.</p>`); return; } redessiner(); }
  else if (d.sans) { sans[d.sans] = true; redessiner(); }
  else if (d.micro !== undefined) { treve(); jeu('micro'); }
  else if (d.mot) jeu('mot', { i: +d.mot });
  else if (d.scan) { son('clic'); jeu('scan', { c: d.scan === 'vue' ? mem.vue ?? -1 : +d.scan }); }
  else if (d.ecouter !== undefined) { b.disabled = true; g.d.air.forEach((n, i) => setTimeout(() => jouerNote(n), 150 + i * 520)); setTimeout(() => { b.disabled = false; }, 300 + g.d.air.length * 520); }
  else if (d.vider !== undefined) jeu('vider');
  else if (d.bloquer !== undefined) jeu('bloquer', { v: mem.cran ?? 0 });
  else if (d.plat !== undefined) { const s = C.angles(); if (s) mem.neutre = s; }
  else if (d.bascule !== undefined) { mem.bascule = !mem.bascule; mem.fixes = new Set(); doigts.clear(); b.textContent = mem.bascule ? 'Revenir aux doigts maintenus' : 'Mon écran ne prend pas plusieurs doigts'; envoyerDoigts(); }
});
app.addEventListener('pointerdown', e => {
  const t = e.target.closest('[data-touche]'), p = e.target.closest('[data-p]'), q = e.target.closest('[data-pousse]');
  if (t) { jouerNote(g.d.t[+t.dataset.touche]); jeu('touche', { i: +t.dataset.touche }); }
  if (p) { e.preventDefault(); if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId); const i = +p.dataset.p; if (mem.bascule) { mem.fixes.has(i) ? mem.fixes.delete(i) : mem.fixes.add(i); } else doigts.set(e.pointerId, i); envoyerDoigts(); }
  if (q) mem.pousse = +q.dataset.pousse;
  if (e.target.id === 'givre') { mem.pointe = [e.offsetX, e.offsetY]; try { e.target.setPointerCapture(e.pointerId); } catch { /* sans gravité */ } }
});
app.addEventListener('pointermove', e => { if (e.target.id !== 'givre' || !mem.pointe) return; const [a, b] = mem.pointe; mem.pointe = [e.offsetX, e.offsetY]; if (!(mem.chaud > .3)) return; const x = e.target.getContext('2d'); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 46; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b); x.lineTo(...mem.pointe); x.stroke(); x.globalCompositeOperation = 'source-over'; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { mem.pointe = null; mem.pousse = 0; if (doigts.delete(e.pointerId) && g?.id === 'sceau') envoyerDoigts(); });
app.addEventListener('contextmenu', e => { if (e.target.closest('#t8, #givre, [data-touche]')) e.preventDefault(); });

// ---------- Vérification du matériel, avant de commencer ----------
export let bilan = null;
export async function verifier() {
  const essai = async t => { try { await C.activer(t); return true; } catch { return false; } }; const i = essai('inclinaison'); // en premier : l'iPhone n'accepte que juste après le toucher
  [0, 2, 4].forEach((n, k) => setTimeout(() => jouerNote(n), k * 250)); const r = { inclinaison: await i, micro: await essai('micro'), camera: await essai('camera') }; C.fermer(); for (const k in r) sans[k] = false; bilan = r; redessiner();
}
