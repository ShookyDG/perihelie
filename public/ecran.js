import '/eveil.js';
import { $, esc, codeURL, connecter } from '/commun.js';
import { creerSoleil } from '/soleil.js';
import { son, doser, ambiance, dire, preferences, regler, reveiller } from '/son.js';
import { caler, reste, mmss } from '/horloge.js';
import qrcode from '/qrcode.mjs';
import * as Sonde from '/sonde.js';
import { plan, tube, picto } from '/dessin.js';
const code = codeURL(), lien = `${location.origin}/jouer?c=${code}`; if (code.length !== 4) location.replace('/');
const q = qrcode(0, 'M'); q.addData(lien); q.make();
const soleil = creerSoleil($('#ciel')), scene = $('#scene'); let g = null, dit = '', dernier = null, minute = null;

const pas = (n, k) => `<div class="pas-tv">${Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'fait' : ''}"></i>`).join('')}</div>`;
const TEINTES = [['rouge', '#c62828'], ['jaune', '#ffd23f'], ['vert', '#3c8d53'], ['bleu', '#2766a8'], ['blanc', '#fff'], ['noir', '#111']];
const VUES = {
  givre: d => `<div class="plaque pan"><p>Code du sas</p><div class="serrure">${d.o.map(i => `<div>${picto(i)}</div>`).join('')}</div></div>`,
  melodie: d => `<div class="plaque pan"><p>Mélodie ${d.m + 1} sur 3</p><div class="notes">${Array.from({ length: d.sur }, (_, i) => `<i class="${i < d.n ? 'fait' : ''}"></i>`).join('')}</div></div>`,
  silence: d => `<div class="cles">${d.pret[0] && d.pret[1] ? 'Chut.' : 'Taisez-vous'}</div>${pas(6, d.k)}`,
  couleurs: d => `<div class="plaque pan"><div class="serrure">${[0, 1, 2, 3, 4, 5].map(i => `<div style="${d.l[i] === undefined ? '' : `background:${TEINTES[d.l[i]][1]}`}"><b>${d.l[i] === undefined ? i + 1 : ''}</b></div>`).join('')}</div></div>`,
  coffre: d => `<div class="plaque pan cond"><svg viewBox="-50 -50 100 100" class="molette-tv" aria-hidden="true"><circle r="48" fill="#0d3038"/><g id="molette" transform="rotate(${-cran * 9})">${Array.from({ length: 40 }, (_, i) => `<path d="M0 -46V${i % 5 ? -42 : -38}" transform="rotate(${i * 9})" stroke="#dfe7de" stroke-width="${i % 5 ? .7 : 1.5}"/>`).join('')}<circle r="30" fill="#c6d3c9"/><path d="M-20 0H20M0 -20V20" stroke="#0d3038" stroke-width="6" stroke-linecap="round"/></g></svg><div><div class="bat" id="cran">${cran}</div><p>Verrous ouverts : ${d.n} sur 6</p></div></div>`,
  sonde: d => `<canvas id="debris" width="1280" height="720"></canvas>`,
  sceau: d => `<div class="cles">${d.k ? '<span id="chaine"></span>' : 'Six accords'}</div>${pas(d.total, d.k)}`,
  energie: d => `<div class="plaque pan"><div class="bus">${['rouge', 'blanche', 'bleue'].map((l, i) => `<div style="--c:var(--${l})"><p>Ligne ${l}</p><div class="kw">${d.cibles[i]} kW</div><ul>${Object.keys(d.p).filter(n => d.p[n] === i).map(n => `<li>${n}</li>`).join('')}</ul></div>`).join('')}</div></div>`,
  capsules: d => `<div class="plaque pan"><div class="caps">${[0, 1, 2, 3, 4].map(i => `<div class="cap"><div class="n">${i + 1}</div><svg viewBox="0 0 60 120" aria-hidden="true"><rect x="3" y="3" width="54" height="114" rx="27" fill="#0d3038"/><rect x="10" y="10" width="40" height="100" rx="20" fill="${i === 3 ? '#081e24' : '#8fc3c4'}"/>${i === 3 ? '<path d="M50 30v60q0 20-20 20l28 8q2-1 2-4V26z" fill="#c6d3c9" stroke="#0d3038" stroke-width="2"/>' : '<circle cx="30" cy="36" r="10" fill="#14505a"/><path d="M16 96V66q0-14 14-14t14 14v30z" fill="#14505a"/><path d="M16 22q6-8 14-8" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>'}</svg><b>${d.n[i] < 0 ? '' : d.noms[d.n[i]]}</b><span>${d.f[i] < 0 ? '' : d.metiers[d.f[i]]}</span></div>`).join('')}</div></div>`,
  conduits: d => `<div class="plaque pan cond">${plan({ points: d.points, pris: d.pris, trace: d.trace, robot: d.pos, choc: d.choc })}<div><p>Batterie</p><div class="bat">${d.bat}</div><p>${d.pris < 3 ? `Prochain fusible : ${d.pris + 1}` : 'Rejoignez la sortie S'}</p></div></div>`,
  transmission: d => d.chiffre ? `<div class="plaque pan"><p>Message reçu</p><div class="chiffre">${d.chiffre}</div></div>` : `<div class="plaque pan onde"><svg viewBox="0 -1050 1000 2100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H1000" stroke="#2f6670" vector-effect="non-scaling-stroke"/>${trait(d.but, '#ffc648', 7)}${trait(d.o, '#ffffff', 3)}</svg><p class="legende"><span><i style="background:#ffc648;outline:1px solid #0d3038"></i>Signal reçu</span><span><i style="background:#fff;outline:1px solid #0d3038"></i>Votre onde</span></p></div>`,
  air: d => `<div class="plaque pan air">${d.essais.map((t, i) => `<div class="rang"><small>${i + 1}</small>${t.map(tube).join('')}</div>`).join('')}<div class="rang cours"><small>${d.essais.length + 1}</small>${d.t.map(tube).join('')}</div><p>Essai ${d.essais.length + 1} sur ${d.max}</p></div>`,
  reacteur: d => `<div class="plaque pan"><div class="barres"><div class="graduation">${[0, 3, 6, 9].map(n => `<span style="bottom:${n / 9 * 100}%">${n}</span>`).join('')}</div>${d.b.map((v, i) => `<div class="barre ${v === d.but[i] ? 'ok' : ''}"><div class="val" style="height:${v / 9 * 100}%"></div><div class="rep" style="bottom:${d.but[i] / 9 * 100}%"></div></div>`).join('')}</div><div class="barres" style="height:auto"><div class="graduation"></div>${d.b.map((v, i) => `<div class="sous">Barre ${i + 1}<br>${v} / ${d.but[i]}</div>`).join('')}</div><p>${d.der ? `Dernière vanne : ${d.der}. ` : ''}Appuis : ${d.n}</p></div>`,
  etoiles: d => { const e = Object.fromEntries(d.etoiles.map(x => [x[0], x])); return `<svg class="ciel" viewBox="0 0 150 100" role="img" aria-label="Carte du ciel numérotée">${d.d.map(([a, b], i) => { if (!a) return ''; const p = e[a], z = e[b], x1 = p[1] * 1.5, x2 = z[1] * 1.5, dx = x2 - x1, dy = z[2] - p[2], k = 200 / Math.hypot(dx, dy); return `<line x1="${x1 - dx * k}" y1="${p[2] - dy * k}" x2="${x1 + dx * k}" y2="${p[2] + dy * k}" stroke="${i ? '#7fd0e8' : '#ffc648'}" stroke-width=".35"/>`; }).join('')}<circle cx="${e[d.piege][1] * 1.5}" cy="${e[d.piege][2]}" r="3" fill="none" stroke="#ff7a50" stroke-width=".4" stroke-dasharray="1 .6"/>${d.etoiles.map(([n, x, y, m]) => `<circle cx="${x * 1.5}" cy="${y}" r="${[0, .45, .85, 1.45][m]}" fill="#fff"/><text x="${x * 1.5 + [0, .9, 1.3, 1.9][m]}" y="${y - .7}">${n}</text>`).join('')}</svg>`; },
  journal: d => d.cles ? `<div class="cles">${d.ensemble ? 'Tenez bon' : 'Tournez les deux clés ensemble'}</div>` : `<div class="cles">Entrées désignées : ${d.n} sur 3</div>`,
};
const trait = (p, c, w) => `<path d="M${p.map((y, i) => `${(i / 240 * 1000).toFixed(1)} ${-y}`).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;

function dessiner() {
  const jeu = g.phase === 'enigme', nom = i => esc(g.joueurs[i]?.nom ?? '');
  $('#haut').hidden = !jeu; $('#mira').hidden = !jeu; $('#voile').hidden = !g.pause; let parole = '';
  if (g.phase === 'salon') scene.innerHTML = `<div class="salon"><div class="qr">${q.createSvgTag({ scalable: true, margin: 0 })}</div><div><h1>Périhélie</h1><p>Scannez ce code avec vos deux téléphones, ou allez sur <b>${esc(location.host)}</b> et entrez</p><div class="gros">${code}</div><ul>${[0, 1].map(i => `<li><b>${['Poste Machines', 'Poste Archives'][i]}</b> : ${nom(i) || 'en attente'}</li>`).join('')}</ul><p>Prenez du papier et un crayon, et montez le son des téléphones. Ne vous montrez jamais vos téléphones.</p></div></div>`;
  else if (g.phase === 'recit') { scene.innerHTML = `<div class="recit">${g.recit.map(t => `<p>${t}</p>`).join('')}<p class="suite">${g.pret.some(Boolean) ? `On attend ${nom(g.pret[0] ? 1 : 0)}` : 'Le temps est arrêté. Appuyez sur « Prêt » sur vos téléphones.'}</p></div>`; parole = g.recit.join(' '); }
  else if (g.phase === 'choix') { scene.innerHTML = `<div class="recit">${g.recit.map(t => `<p>${t}</p>`).join('')}<p class="suite">${g.vote.some(Boolean) ? `On attend ${nom(g.vote[0] ? 1 : 0)}` : 'Le temps est arrêté. Répondez en secret sur vos téléphones.'}</p></div>`; parole = g.recit.join(' '); }
  else if (g.phase === 'fin' || g.phase === 'echec') { const s = g.stats, ok = g.phase === 'fin'; scene.innerHTML = `<div class="fin"><h1>${g.fin[0]}</h1><p>${g.fin[1]}</p><p><b>${ok ? `Sortis avec ${mmss(g.reste)} au compteur${g.prolonge ? ', après prolongation' : ''}.` : 'Le temps est écoulé.'}</b> Aides : ${s.aides}. Erreurs : ${s.faux}. Énigmes passées : ${s.passees}.</p>${ok ? `<ul class="temps">${s.temps.map(([t, x]) => `<li><span>${t}</span><b>${mmss(x)}</b></li>`).join('')}</ul>` : '<p>Vous pouvez continuer 15 minutes de plus depuis un téléphone.</p>'}</div>`; parole = g.fin[1]; }
  else { $('#lieu').textContent = `${g.lieu}, étape ${g.n + 1} sur ${g.total}`; $('#titre').textContent = g.titre; $('#parole').textContent = g.mira; parole = g.mira; const v = VUES[g.id](g.d); if (g.id !== 'sonde' || !$('#debris')) scene.innerHTML = v; }
  if (parole !== dit) { dit = parole; if (parole) dire(parole, g.n >= 6); }
}
let cran = 0, S = Sonde.nouvelle(), pousse = [0, 0], recuA = [0, 0], temps = 0, avantS = 0, attend = 0, chaine = 0;
function voler(t) {
  requestAnimationFrame(voler); const dt = Math.min(.05, (t - avantS) / 1000); avantS = t; const cv = $('#debris'); if (!g || !cv || g.id !== 'sonde' || g.phase !== 'enigme') return;
  if (!g.pause) {
    temps += dt; const [ix, iy] = pousse.map((v, i) => t - recuA[i] < 2500 ? v : 0); const r = t > attend ? Sonde.avancer(S, ix, iy, dt, temps, g.d.pris, g.d.lent) : null;
    if (r === 'choc') { env({ t: 'jeu', a: 'choc' }); S = Sonde.nouvelle(); attend = t + 900; } if (r === 'balise') { env({ t: 'jeu', a: 'balise', n: g.d.pris }); attend = t + 250; }
  }
  const x = cv.getContext('2d'), rond = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }; x.setTransform(8, 0, 0, 8, 0, 0); x.fillStyle = '#0a1c2c'; x.fillRect(0, 0, 160, 90);
  x.fillStyle = '#14505a'; x.fillRect(0, 36, 14, 18); x.fillStyle = '#c6d3c9'; for (const [a, b, w, h] of Sonde.MURS) x.fillRect(a, b, w, h);
  Sonde.BALISES.forEach(([a, b], i) => { x.globalAlpha = i < g.d.pris ? .25 : i === g.d.pris ? 1 : .55; x.strokeStyle = '#ffc648'; x.lineWidth = i === g.d.pris ? 1 : .5; x.beginPath(); x.arc(a, b, i === g.d.pris ? 4.4 + Math.sin(t / 200) * .5 : 4, 0, 7); x.stroke(); x.fillStyle = '#ffc648'; x.font = '700 4.5px Texte'; x.textAlign = 'center'; x.fillText(i + 1, a, b + 1.6); x.globalAlpha = 1; });
  for (const [a, b, r] of Sonde.rochers(temps, g.d.lent)) { rond(a, b, r, '#8a5a45'); rond(a - r * .3, b - r * .25, r * .28, '#6b4334'); rond(a + r * .35, b + r * .3, r * .2, '#6b4334'); }
  rond(S.x, S.y, Sonde.RAYON, '#fff'); rond(S.x, S.y, Sonde.RAYON * .55, '#cf3f1f'); x.strokeStyle = '#ffc648'; x.lineWidth = .8; x.beginPath(); x.moveTo(S.x, S.y); x.lineTo(S.x + S.vx * .3, S.y + S.vy * .3); x.stroke();
}
requestAnimationFrame(voler);
function direct(d) { if (d.r !== undefined) { pousse[d.r] = d.v; recuA[d.r] = performance.now(); } else { cran = d.v; $('#molette')?.setAttribute('transform', `rotate(${-cran * 9})`); if ($('#cran')) $('#cran').textContent = cran; } }
const env = connecter(code, {
  etat: o => { $('#msg').hidden = o; $('#msg').textContent = 'Connexion perdue, on réessaie…'; },
  recu: m => {
    if (m.t === 'absente') { scene.innerHTML = '<div class="recit"><h1>Partie introuvable</h1><a href="/">Ouvrir une nouvelle partie</a></div>'; return; }
    if (m.t === 'direct') return direct(m.d);
    if (m.t !== 'etat') return; if (m.g.id === 'sonde' && g?.id !== 'sonde') S = Sonde.nouvelle(); g = m.g; caler(g); doser(g.muet ? 0 : g.phase === 'enigme' && ['melodie', 'coffre'].includes(g.id) ? .2 : 1); if (g.id === 'sceau' && g.d) chaine = performance.now() + g.d.r; dessiner();
    if (dernier !== null && g.evt.n !== dernier) { son(g.evt.k); if (['faux', 'casse', 'bruit', 'choc'].includes(g.evt.k)) { document.body.classList.remove('secoue'); void document.body.offsetWidth; document.body.classList.add('secoue'); } } dernier = g.evt.n;
  },
});
setInterval(() => {
  if (!g) return; const r = reste(), x = g.phase === 'salon' ? .1 : Math.min(1, Math.max(0, 1 - r / g.duree)); soleil(g.phase === 'fin' ? 0 : x); if ($('#chaine')) $('#chaine').textContent = Math.max(0, Math.ceil((chaine - performance.now()) / 1000)) + ' s'; $('#chrono').textContent = mmss(r); $('#chrono').classList.toggle('court', r < 600000);
  if (g.phase !== 'salon') ambiance(x); const mn = Math.ceil(r / 60000); if (minute !== null && mn < minute && [10, 5, 2, 1].includes(mn) && g.marche) son('alarme'); minute = mn;
}, 250);
const majBoutons = () => document.querySelectorAll('[data-p]').forEach(b => b.textContent = `${b.dataset.p === 'son' ? 'Son' : 'Voix'} : ${preferences()[b.dataset.p] ? 'oui' : 'non'}`);
document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { reveiller(); regler(b.dataset.p, !preferences()[b.dataset.p]); majBoutons(); }); majBoutons();
$('#plein').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
