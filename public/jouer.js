import '/eveil.js';
import { $, esc, codeURL, connecter } from '/commun.js';
import { son } from '/son.js';
import { caler, reste, mmss } from '/horloge.js';
import { POSTES_TEL, brancher, changer, suivre, apres, treve, direct, verifier, bilan } from '/postes-tel.js';
import { REACTIFS, COULEURS, plan, tube } from '/dessin.js';
const code = codeURL(), app = $('#app'); if (code.length !== 4) location.replace('/');
const lire = k => { try { return localStorage.getItem(k); } catch { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch { /* stockage bloqué */ } };
let jeton = lire('jeton'); if (!jeton) { jeton = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); ecrire('jeton', jeton); }
let g = null, onglet = 'poste', attente, html = '', locaux = {}, dernier = null, tient = null, inscrit = false;
const alerte = (t, garde) => { const e = $('#msg'); e.textContent = t; e.hidden = false; clearTimeout(attente); if (!garde) attente = setTimeout(() => e.hidden = true, 3000); };
const env = connecter(code, {
  ouvert: () => env({ t: 'rejoindre', jeton }), etat: o => { if (o) $('#msg').hidden = true; else alerte('Connexion perdue, on réessaie…', true); },
  recu: m => {
    if (m.t === 'erreur') return alerte(m.m);
    if (m.t === 'absente') { app.innerHTML = '<h1>Partie introuvable</h1><p>Vérifie le code sur la télé.</p><a href="/">Entrer un autre code</a>'; return; }
    if (m.t === 'direct') return direct(m.d);
    if (m.t === 'inconnu') return inscription();
    if (m.g.moi < 0) return; inscrit = true; const avant = g; g = m.g; suivre(g); caler(g);
    if (avant?.id !== g.id || avant?.phase !== g.phase) { if (g.phase === 'enigme' && avant?.phase !== 'echec') locaux = {}; onglet = 'poste'; lacher(); changer(); scrollTo(0, 0); }
    if (dernier !== null && dernier !== g.evt.n) { const k = g.evt.k; treve(); if (!g.muet) navigator.vibrate?.(k === 'faux' || k === 'casse' ? [80, 60, 80] : 40); if (k === 'faux') alerte("Ce n'est pas ça. Une minute de moins."); if (k === 'choc') alerte('Choc ! Cinq secondes de moins.'); if (k === 'bruit') alerte('MIRA vous a entendus. Vingt secondes de moins.'); if (k === 'casse') alerte(g.id === 'silence' ? 'Mauvais mot. Quinze secondes de moins.' : 'Raté, on recommence. Quinze secondes de moins.'); } dernier = g.evt.n;
    dessiner();
  },
});
brancher({ env, redessiner: () => g && dessiner() });
const jeu = (a, o) => { son('clic'); env({ t: 'jeu', a, ...o }); };
function inscription() {
  if (inscrit || $('#nom')) return;
  app.innerHTML = '<h1>Périhélie</h1><form class="plaque" id="i"><label for="nom"><b>Ton prénom</b></label><input id="nom" maxlength="12" autocomplete="off" required><button class="fort">Monter à bord</button></form>';
  $('#i').onsubmit = e => { e.preventDefault(); const nom = $('#nom').value.trim(); if (nom) env({ t: 'rejoindre', jeton, nom }); };
}
const valider = (t, ok = true) => `<button class="fort" data-a="valider" ${ok ? '' : 'disabled'}>${t}</button>`;
const POSTES = { ...POSTES_TEL,
  energie: d => `<div class="plaque"><h2>Tes appareils</h2>${d.miens.map(([n, l]) => `<div class="ligne"><b>${n}</b>${['Rouge', 'Blanche', 'Bleue'].map((c, i) => `<button class="l${i} ${l === i ? 'actif' : ''}" data-a="brancher" data-x="${n}" data-l="${i}" aria-pressed="${l === i}">${c}</button>`).join('')}</div>`).join('')}${valider('Rallumer', d.pret)}</div>
    <div class="plaque notice"><h2>Notice</h2><p>Puissance des appareils de ton équipier :</p><table>${d.notice.map(([n, w]) => `<tr><td>${n}</td><td>${w} kW</td></tr>`).join('')}</table><ul>${d.regles.map(r => `<li>${r}</li>`).join('')}</ul></div>`,
  capsules: d => `<div class="plaque notice"><h2>Tes indices</h2><ul>${d.indices.map(r => `<li>${r}</li>`).join('')}</ul></div><div class="plaque"><h2>Registre : les ${d.quoi}</h2>${d.t.map((x, c) => `<label class="champ"><b>Capsule ${c + 1}</b><select data-s="poser" data-c="${c}"><option value="-1">Inconnu</option>${d.liste.map((n, i) => `<option value="${i}" ${i === x ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`).join('')}${valider('Valider le registre', d.pret)}</div>`,
  conduits: d => `<div class="plaque">${plan({ points: d.points, v: d.v, h: d.h })}<p class="doux">Traits épais : parois ${d.axe === 'h' ? 'horizontales, qui arrêtent les mouvements vers le haut ou le bas' : 'verticales, qui arrêtent les mouvements vers la gauche ou la droite'}.</p><div class="croix ${d.axe === 'v' ? 'v' : ''}">${(d.axe === 'h' ? [['g', '← Gauche'], ['d', 'Droite →']] : [['h', '↑ Haut'], ['b', '↓ Bas']]).map(([k, t]) => `<button data-a="aller" data-d="${k}">${t}</button>`).join('')}</div><p>Batterie : <b>${d.bat}</b> cases</p></div>`,
  transmission: d => d.texte ? dechiffrer() : `<div class="plaque">${d.reglages.map(([k, v, a, b]) => `<div class="pas"><button data-a="regler" data-k="${k}" data-v="${k === 'ph' ? (v + 7) % 8 : v - 1}" ${v <= a && k !== 'ph' ? 'disabled' : ''} aria-label="Diminuer">−</button><div>${{ f1: 'Onde lente, ondulations', a1: 'Onde lente, hauteur', f2: 'Onde rapide, ondulations', a2: 'Onde rapide, hauteur', ph: 'Onde rapide, décalage' }[k]}<b>${v}</b></div><button data-a="regler" data-k="${k}" data-v="${k === 'ph' ? (v + 1) % 8 : v + 1}" ${v >= b && k !== 'ph' ? 'disabled' : ''} aria-label="Augmenter">+</button></div>`).join('')}</div>`,
  air: d => `<div class="plaque">${d.places.map(i => `<div><b>Tube ${i + 1}</b><div class="reactifs">${REACTIFS.map((n, x) => `<button data-a="tube" data-i="${i}" data-x="${x}" class="${d.t[i] === x ? 'actif' : ''}" aria-pressed="${d.t[i] === x}" style="background:${COULEURS[x][0]};color:${COULEURS[x][1]}">${n}</button>`).join('')}</div></div>`).join('')}<button class="fort" data-a="tester" ${d.t.includes(-1) ? 'disabled' : ''}>Lancer l'essai</button></div>
    <div class="plaque notice"><h2>Réactifs ${d.quoi}</h2>${d.essais.length ? d.essais.map(([t, n]) => `<div class="essai">${t.map(tube).join('')}<b>${n}</b></div>`).join('') : `<p>Après chaque essai, tu liras ici combien de réactifs sont ${d.quoi === 'bien placés' ? 'les bons, dans le bon tube' : 'les bons, mais dans le mauvais tube'}.</p>`}<p class="doux">Essai ${d.essais.length + 1} sur ${d.max}.</p></div>`,
  reacteur: d => `<div class="plaque vannes"><h2>Tes vannes</h2>${d.miennes.map(([i, n]) => `<button data-a="vanne" data-i="${i}">${n}</button>`).join('')}<button class="discret" data-a="zero">Remettre les barres au départ</button></div><div class="plaque notice"><h2>Notice des autres vannes</h2><table class="effets"><tr><th>Barre</th>${[1, 2, 3, 4, 5, 6].map(i => `<th>${i}</th>`).join('')}</tr>${d.notice.map(([n, e]) => `<tr><td>${n}</td>${e.map(x => `<td>${x > 0 ? '+' + x : x ? '−' + -x : ''}</td>`).join('')}</tr>`).join('')}</table></div>`,
  etoiles: d => `<div class="plaque notice"><p>${d.note}</p></div><form class="plaque" data-f="droite"><h2>Ta droite</h2><div class="deux"><label>Étoile n°<input name="x" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" required value="${d.d[0] || ''}"></label><label>Étoile n°<input name="y" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" required value="${d.d[1] || ''}"></label></div><button>Tracer à la télé</button>${valider('Verrouiller le cap', d.pret)}</form><div class="plaque">${d.formes.map(([n, f]) => forme(n, f)).join('')}</div>`,
  journal: d => d.cles ? `<button class="cle ${tient ? 'tenue' : ''}" id="cle">${d.ensemble ? 'Tenez bon' : 'Maintiens la clé'}</button><p>Maintenez les deux clés en même temps pendant quatre secondes.</p>` : `<div class="plaque"><p>Touche une entrée pour la désigner comme fausse. À vous deux : <b>${d.total} sur 3</b>.</p>${d.entrees.map(([i, h, a, t, c]) => `<button class="entree ${c ? 'actif' : ''}" data-a="cocher" data-i="${i}" aria-pressed="${c}"><b>N° ${i}, ${h}, ${a}</b>${t}</button>`).join('')}${valider('Dénoncer ces trois entrées', d.total === 3)}</div>`,
};
function forme(n, f) {
  const xs = f.p.map(p => p[0]), ys = f.p.map(p => p[1]), x0 = Math.min(...xs) - .5, y0 = Math.min(...ys) - .5, w = Math.max(...xs) - x0 + .5, h = Math.max(...ys) - y0 + .5;
  return `<div class="forme"><svg viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="Dessin de la constellation">${f.l.map(([a, b]) => `<path d="M${f.p[a][0]} ${f.p[a][1]}L${f.p[b][0]} ${f.p[b][1]}" stroke="#4d7f93" stroke-width=".04"/>`).join('')}${f.p.map(([x, y, m]) => `<circle cx="${x}" cy="${y}" r="${[0, .07, .12, .2][m]}" fill="#fff"/>`).join('')}</svg><b>${n[0].toUpperCase() + n.slice(1)}</b></div>`;
}
function dechiffrer() {
  const k = locaux.k ?? 0, A = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  return (g.moi ? `<div class="plaque notice"><h2>Note glissée derrière l'écran</h2><p>« Si vous lisez ceci, je ne dors plus. Chaque lettre de mon message se décode avec une lettre de mon prénom.</p><p>Mon prénom se répète d'un bout à l'autre du message, sans compter les espaces : première lettre avec la première, deuxième avec la deuxième, et on recommence au bout.</p><p>Ton équipier a le disque. N'écoutez pas les conseils de MIRA. »</p></div>` : `<div class="plaque"><h2>Disque de décodage</h2><p>Lettre de la clé :</p><div class="cles-disque">${A.map((c, i) => `<button data-k="${i}" class="${i === k ? 'actif' : ''}">${c}</button>`).join('')}</div><p>En petit, la lettre reçue. En grand, la vraie lettre.</p><div class="disque">${A.map((c, i) => `<div>${c}<b>${A[(i - k + 26) % 26]}</b></div>`).join('')}</div></div>`)
    + `<form class="plaque" data-f="mot"><label><b>Le code donné par le message</b><input name="v" maxlength="24" autocomplete="off" autocapitalize="characters" required value="${esc(locaux.mot || '')}"></label><button class="fort">Envoyer le code</button></form>`;
}
const pretBtn = () => g.pret[g.moi] ? `<p>On attend ${esc(g.joueurs[1 - g.moi].nom)}.</p>` : '<button class="fort" data-t="pret">Prêt</button>';
const carnet = () => `<div class="plaque"><h2>Carnet</h2>${g.carnet?.length ? g.carnet.map(([t, l]) => `<div><b>${t}</b><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('') : '<p>Ce que vous découvrez se note ici tout seul.</p>'}</div><div class="plaque"><label><b>Tes notes</b><textarea id="notes">${esc(lire('notes-' + code) || '')}</textarea></label></div>`;
function aide() {
  const n = g.aide, p = g.prix[n], sur = locaux.sur === n;
  return `<div class="plaque"><h2>Aide</h2>${g.textes.map((t, i) => `<p><b>Aide ${i + 1}.</b> ${t}</p>`).join('')}<p>${n < 2 ? `${n ? 'La deuxième aide donne une partie de la solution' : 'La première aide donne une piste'}. Elle coûte ${p} minute${p > 1 ? 's' : ''}.` : `Vous pouvez passer cette énigme pour ${p} minutes.`}</p><button class="${sur ? 'fort' : ''}" data-aide="${n}">${sur ? 'Confirmer' : n < 2 ? 'Demander une aide' : "Passer l'énigme"}</button></div><div class="plaque"><h2>Pause</h2><p>Le temps s'arrête et les postes se verrouillent.</p><button data-t="pause">Mettre en pause</button></div>`;
}
function page() {
  const nom = i => esc(g.joueurs[i]?.nom ?? '');
  if (g.phase === 'salon') return `<h1>Bienvenue, ${nom(g.moi)}</h1><div class="plaque"><p>Tu tiens le poste <b>${['Machines', 'Archives'][g.moi]}</b>. ${g.joueurs[1] ? `${nom(1 - g.moi)} tient l'autre.` : 'Il manque ton équipier : il doit scanner le code de la télé.'}</p><ul class="notice" style="padding:10px;border-radius:6px"><li>Il y a ${g.total} énigmes. Vous avez ${g.duree / 60000} minutes.</li><li>Vos téléphones montrent des choses différentes. Décrivez, ne montrez pas.</li><li>Prenez du papier et un crayon, c'est indispensable.</li><li>Une mauvaise réponse coûte une minute. Une aide aussi.</li></ul>${g.joueurs[1] ? '<button data-t="echanger">Échanger les postes</button>' : ''}</div><div class="plaque"><h2>Ton téléphone</h2><p>Certaines énigmes utilisent le micro, la caméra, l'inclinaison et le son. Rien n'est enregistré.</p>${bilan ? `<ul>${[['inclinaison', 'Inclinaison'], ['micro', 'Micro'], ['camera', 'Caméra']].map(([k, n]) => `<li>${n} : <b>${bilan[k] ? 'prêt' : 'refusé, une solution de secours existe'}</b></li>`).join('')}<li>Son : as-tu entendu trois notes ? Sinon, monte le volume et coupe le mode silencieux.</li></ul>` : ''}<button class="${bilan ? '' : 'fort'}" data-verifier>${bilan ? 'Vérifier à nouveau' : 'Vérifier mon téléphone'}</button></div><div class="plaque"><h2>Temps de jeu</h2><div class="trois">${[60, 75, 90].map(d => `<button data-duree="${d}" class="${g.duree === d * 60000 ? 'actif' : ''}" aria-pressed="${g.duree === d * 60000}">${d} min</button>`).join('')}</div><button class="fort" data-t="pret" ${g.joueurs[1] ? '' : 'disabled'}>Commencer</button></div>`;
  if (g.phase === 'recit') return `<h2>Écoutez MIRA</h2><p>Le temps est arrêté pendant qu'elle parle, sur la télé.</p>${pretBtn()}${g.carnet.length ? carnet() : ''}`;
  if (g.phase === 'choix') return g.vote ? `<h2>Ton choix est fait</h2><p>On attend ${nom(1 - g.moi)}.</p>` : `<h2>Que faites-vous de MIRA ?</h2><p>Ne dis rien à ton équipier. Votre réponse à tous les deux décide de la fin.</p>${['effacer', 'emmener'].map(v => `<button class="${locaux.vote === v ? 'fort' : ''}" data-vote="${v}">${locaux.vote === v ? 'Confirmer : ' : ''}${v === 'effacer' ? 'Effacer MIRA' : 'Emmener MIRA'}</button>`).join('')}`;
  if (g.phase === 'fin') return `<h1>${g.fin[0]}</h1><p>La suite est sur la télé.</p><button class="fort" data-t="rejouer">Nouvelle partie</button>`;
  if (g.phase === 'echec') return `<h1>${g.fin[0]}</h1><p>Le temps est écoulé, mais vous pouvez finir l'histoire.</p><button class="fort" data-t="prolonger">Continuer 15 minutes</button><button data-t="rejouer">Tout recommencer</button>`;
  if (g.pause) return '<h1>Pause</h1><p>Le temps est arrêté.</p><button class="fort" data-t="pause">Reprendre</button>';
  return onglet === 'carnet' ? carnet() : onglet === 'aide' ? aide() : `<p>${g.consigne}</p>${POSTES[g.id](g.d)}`;
}
function dessiner() {
  const jeuEnCours = g.phase === 'enigme'; $('#haut').hidden = !jeuEnCours; $('#onglets').hidden = !jeuEnCours || g.pause; document.querySelectorAll('[data-o]').forEach(b => b.classList.toggle('actif', b.dataset.o === onglet));
  $('#titre').textContent = g.titre || ''; $('#poste').textContent = `Poste ${['Machines', 'Archives'][g.moi]}`;
  const cle = $('#cle'); if (cle && jeuEnCours && !g.pause && g.d.cles && onglet === 'poste') { cle.textContent = g.d.ensemble ? 'Tenez bon' : 'Maintiens la clé'; return; } // ne pas remplacer le bouton sous le doigt
  const h = page(); if (h === html) return apres();
  // On garde la saisie en cours : l'autre téléphone peut provoquer une mise à jour à tout moment.
  const a = document.activeElement, garde = app.contains(a) && a.name && a.tagName === 'INPUT' ? { n: a.name, p: a.selectionStart } : null, saisies = [...app.querySelectorAll('form[data-f] input')].filter(x => x.value !== x.defaultValue).map(x => [x.name, x.value]), notes = a?.id === 'notes';
  if (notes && html && onglet === 'carnet') return; // on ne coupe pas la prise de notes
  html = h; app.innerHTML = h; setTimeout(apres); for (const [n, v] of saisies) { const e = app.querySelector(`form[data-f] input[name="${n}"]`); if (e) e.value = v; }
  if (garde) { const e = app.querySelector(`input[name="${garde.n}"]`); if (e) { e.focus(); try { e.setSelectionRange(garde.p, garde.p); } catch { /* sans gravité */ } } }
}
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.verifier !== undefined) { b.disabled = true; return verifier(); } if (d.duree) return env({ t: 'duree', v: +d.duree });
  if (d.t) { son('clic'); return env({ t: d.t }); }
  if (d.aide) { const n = +d.aide; if (locaux.sur === n) { locaux.sur = null; return env({ t: 'aide', n }); } locaux.sur = n; return dessiner(); }
  if (d.vote) { if (locaux.vote === d.vote) return env({ t: 'choisir', v: d.vote }); locaux.vote = d.vote; return dessiner(); }
  if (d.a) { e.preventDefault(); return jeu(d.a, { x: isNaN(d.x) ? d.x : +d.x, l: +d.l, i: +d.i, v: +d.v, k: d.k, d: d.d }); }
  if (d.k !== undefined) { locaux.k = +d.k; son('clic'); return dessiner(); }
});
app.addEventListener('change', e => { const d = e.target.dataset; if (d.s) jeu(d.s, { c: +d.c, x: +e.target.value }); });
app.addEventListener('input', e => { if (e.target.id === 'notes') ecrire('notes-' + code, e.target.value); });
app.addEventListener('submit', e => { const f = e.target.dataset.f; if (!f) return; e.preventDefault(); const o = Object.fromEntries(new FormData(e.target)); if (f === 'code') return jeu('code', { v: o.v }); if (f === 'mot') { locaux.mot = o.v; jeu('mot', { v: o.v }); } else jeu('droite', { x: +o.x, y: +o.y }); });
const tic = () => env({ t: 'jeu', a: 'tenir' });
function lacher() { if (!tient) return; clearInterval(tient); tient = null; env({ t: 'jeu', a: 'lacher' }); $('#cle')?.classList.remove('tenue'); }
app.addEventListener('pointerdown', e => { if (e.target.id !== 'cle' || tient) return; e.preventDefault(); tient = setInterval(tic, 400); tic(); e.target.classList.add('tenue'); });
for (const x of ['pointerup', 'pointercancel', 'blur']) addEventListener(x, lacher);
app.addEventListener('contextmenu', e => { if (e.target.id === 'cle') e.preventDefault(); });
$('#onglets').onclick = e => { const o = e.target.dataset.o; if (!o) return; document.activeElement?.blur(); onglet = o; dessiner(); scrollTo(0, 0); };
setInterval(() => { if (g) $('#chrono').textContent = mmss(reste()); }, 250);
