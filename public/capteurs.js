// Accès aux capteurs du téléphone. Rien n'est enregistré ni envoyé : le micro donne un niveau, la caméra une couleur, l'inclinaison un angle.
import { contexte } from './son.js';
export const etat = { micro: false, camera: false, inclinaison: false, son: false }; // autorisé au moins une fois
let flux = {}, analyse, tampon, video, ang = null, vu = 0, essais = {};
const lisse = { b: 0, g: 0, x: 0, y: 1 };
addEventListener('deviceorientation', e => {
  if (e.beta === null) return; vu = performance.now(); etat.inclinaison = true; const B = e.beta * Math.PI / 180, G = e.gamma * Math.PI / 180, k = ang ? .35 : 1;
  lisse.b += (e.beta - lisse.b) * k; lisse.g += (e.gamma - lisse.g) * k; lisse.x += (Math.cos(B) * Math.sin(G) - lisse.x) * k; lisse.y += (Math.sin(B) - lisse.y) * k; ang = lisse;
});
export const angles = () => ang && { avant: ang.b, cote: ang.g, volant: (Math.atan2(ang.x, ang.y) * 180 / Math.PI + 360) % 360 };
// À appeler pendant un toucher : l'iPhone l'exige.
export async function activer(type) {
  if (type === 'inclinaison') { const D = globalThis.DeviceOrientationEvent; if (!D) throw Error('absent'); const refus = D.requestPermission && await D.requestPermission().catch(() => 'denied') !== 'granted'; for (let i = 0; i < 15 && !vu; i++) await new Promise(r => setTimeout(r, 100)); if (!vu) throw Error(refus ? 'refus' : 'absent'); return true; }
  if (flux[type]?.active) return true;
  if (!navigator.mediaDevices?.getUserMedia) throw Error('absent');
  const f = await navigator.mediaDevices.getUserMedia(type === 'micro' ? { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } } : { video: { facingMode: 'environment', width: { ideal: 640 } } });
  flux[type] = f; etat[type] = true;
  if (type === 'micro') { const ac = contexte(); await ac.resume(); analyse = ac.createAnalyser(); analyse.fftSize = 1024; tampon = new Float32Array(1024); ac.createMediaStreamSource(f).connect(analyse); }
  else { video = document.createElement('video'); video.playsInline = true; video.muted = true; video.srcObject = f; await video.play(); }
  return true;
}
// Rouvre un capteur déjà autorisé, sans insister s'il refuse.
export function rouvrir(type, fait) { if (!etat[type] || flux[type]?.active || essais[type]) return; essais[type] = true; activer(type).then(fait, () => { etat[type] = false; fait(); }).finally(() => { essais[type] = false; }); }
export const ouvert = type => type === 'inclinaison' ? !!vu : !!flux[type]?.active;
export function fermer() { for (const k in flux) flux[k].getTracks().forEach(t => t.stop()); flux = {}; analyse = null; }
export function niveau() { if (!analyse) return 0; analyse.getFloatTimeDomainData(tampon); let s = 0; for (const x of tampon) s += x * x; return Math.sqrt(s / tampon.length); }
export const image = () => video?.readyState > 1 ? video : null;
// Couleur moyenne -> indice dans rouge, jaune, vert, bleu, blanc, noir, ou -1 si c'est ambigu.
export function nommer(r, v, b) {
  const M = Math.max(r, v, b), m = Math.min(r, v, b), d = M - m, l = M / 255, s = M ? d / M : 0; if (l < .2) return 5; if (s < .2) return l > .55 ? 4 : -1; if (s < .33 || l < .25) return -1;
  let h = M === r ? (v - b) / d % 6 : M === v ? (b - r) / d + 2 : (r - v) / d + 4; h = (h * 60 + 360) % 360;
  return h <= 14 || h >= 338 ? 0 : h >= 42 && h <= 68 ? 1 : h >= 82 && h <= 172 ? 2 : h >= 190 && h <= 255 ? 3 : -1;
}
