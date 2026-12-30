// Ambiance et bruitages fabriqués par le code, et voix de MIRA par la synthèse vocale du navigateur.
let ac, sortie, nappe, blanc, tension = 0, volume = 1; let prefs = { son: true, voix: true };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem('perihelie-son') || '{}') }; } catch { /* stockage bloqué */ }
export const preferences = () => ({ ...prefs });
export function regler(k, v) { prefs[k] = v; try { localStorage.setItem('perihelie-son', JSON.stringify(prefs)); } catch { /* idem */ } if (ac) sortie.gain.setTargetAtTime(prefs.son ? .8 * volume : 0, ac.currentTime, .1); if (!v && k === 'voix') globalThis.speechSynthesis?.cancel(); }
export function reveiller() {
  try { if (!ac) { ac = new AudioContext(); sortie = ac.createGain(); sortie.gain.value = prefs.son ? .8 * volume : 0; sortie.connect(ac.destination); blanc = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = blanc.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } ac.resume(); } catch { /* pas de son ici */ }
}
addEventListener('pointerdown', reveiller); addEventListener('keydown', reveiller);
const note = (f, t, d, { type = 'triangle', v = .15, f2 = f } = {}) => { const a = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(f2, a + d); g.gain.setValueAtTime(.0001, a); g.gain.linearRampToValueAtTime(v, a + .012); g.gain.exponentialRampToValueAtTime(.0001, a + d); o.connect(g).connect(sortie); o.start(a); o.stop(a + d + .05); };
const souffle = (t, d, f, f2, v) => { const a = ac.currentTime + t, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = blanc; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f, a); b.frequency.exponentialRampToValueAtTime(f2, a + d); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.0001, a + d); s.connect(b).connect(g).connect(sortie); s.start(a); s.stop(a + d); };
const SONS = {
  clic: () => note(620, 0, .05, { type: 'square', v: .04 }), debut: () => { note(110, 0, 1.4, { type: 'sawtooth', v: .1, f2: 220 }); souffle(0, 1.2, 200, 2400, .2); },
  resolu: () => [392, 494, 587, 784].forEach((f, i) => note(f, i * .11, .7, { v: .16 })), etape: () => [440, 660].forEach((f, i) => note(f, i * .12, .5)),
  faux: () => { note(150, 0, .5, { type: 'sawtooth', v: .16, f2: 90 }); note(143, 0, .5, { type: 'sawtooth', v: .12, f2: 80 }); }, casse: () => { souffle(0, .4, 1800, 120, .6); note(90, 0, .4, { type: 'square', v: .14, f2: 40 }); },
  bruit: () => {}, choc: () => { souffle(0, .5, 900, 80, .7); note(80, 0, .4, { type: 'square', v: .14, f2: 35 }); }, aide: () => note(880, 0, .3, { type: 'sine', v: .1, f2: 990 }), alarme: () => [0, .5, 1].forEach(t => note(720, t, .35, { type: 'square', v: .07, f2: 480 })),
  echec: () => { souffle(0, 4, 3000, 60, .9); note(60, 0, 4, { type: 'sawtooth', v: .25, f2: 28 }); }, fin: () => [262, 330, 392, 523, 659].forEach((f, i) => note(f, i * .28, 2.6, { type: 'sine', v: .13 })),
};
export const contexte = () => { reveiller(); return ac; };
const GAMME = [262, 311, 392, 494, 622];
export const jouerNote = i => { if (ac?.state === 'running') { note(GAMME[i], 0, .5, { type: 'triangle', v: .5 }); note(GAMME[i] * 2, 0, .3, { type: 'sine', v: .12 }); } };
export const tic = ok => { if (ac?.state === 'running') ok ? note(210, 0, .11, { type: 'triangle', v: .7, f2: 95 }) : note(1500, 0, .03, { type: 'square', v: .16, f2: 1100 }); };
// Baisse ou coupe la télé pendant les énigmes sonores (0 : silence complet).
export function doser(v) { if (v === volume) return; volume = v; if (ac) sortie.gain.setTargetAtTime(prefs.son ? .8 * v : 0, ac.currentTime, .1); if (!v) globalThis.speechSynthesis?.cancel(); }
export const son = k => { if (ac?.state === 'running' && prefs.son) try { SONS[k]?.(); } catch { /* sans gravité */ } };
// Nappe grave : elle s'ouvre et bat plus vite quand le temps manque (x de 0 à 1).
export function ambiance(x) {
  tension = x; if (ac?.state !== 'running') return;
  if (!nappe) { const g = ac.createGain(), f = ac.createBiquadFilter(), l = ac.createOscillator(), lg = ac.createGain(); f.type = 'lowpass'; g.gain.value = .11; lg.gain.value = .04; l.connect(lg).connect(g.gain); l.start(); const os = [55, 55.4, 82.4, 110.7].map((h, i) => { const o = ac.createOscillator(); o.type = i % 2 ? 'triangle' : 'sawtooth'; o.frequency.value = h; o.connect(f); o.start(); return o; }); f.connect(g).connect(sortie); nappe = { f, l, os }; }
  const t = ac.currentTime; nappe.f.frequency.setTargetAtTime(150 + 550 * x * x, t, 3); nappe.l.frequency.setTargetAtTime(.12 + 1.6 * x ** 3, t, 3); nappe.os[2].frequency.setTargetAtTime(x > .75 ? 77.8 : 82.4, t, 4);
}
export function dire(texte, grave) {
  const s = globalThis.speechSynthesis; if (!s || !volume || !prefs.voix || ac?.state !== 'running') return; const v = s.getVoices().filter(x => x.lang?.startsWith('fr')); if (!v.length) return;
  s.cancel(); const u = new SpeechSynthesisUtterance(texte); u.voice = v.find(x => /female|femme|am[ée]lie|audrey|google|denise/i.test(x.name)) || v[0]; u.lang = 'fr-FR'; u.rate = grave ? .88 : .98; u.pitch = grave ? .7 : 1.05; s.speak(u);
}
globalThis.speechSynthesis?.getVoices();
