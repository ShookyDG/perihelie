// Empêche l'écran de s'éteindre tant que le jeu est ouvert.
// 1) l'API Wake Lock, reprise à chaque retour sur la page ; 2) à défaut, une minuscule vidéo muette qui tourne en boucle.
let verrou = null, demande = false, video = null;
export const etatEveil = () => verrou && !verrou.released ? 'verrou' : video && !video.paused ? 'video' : 'aucun';
async function garder() {
  if (document.hidden || demande || etatEveil() !== 'aucun') return; demande = true;
  try { if (!navigator.wakeLock) throw 0; verrou = await navigator.wakeLock.request('screen'); video?.pause(); } catch { await secours(); }
  demande = false;
}
async function secours() {
  try {
    if (!video) { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); let n = 0; x.fillRect(0, 0, 16, 16); setInterval(() => { x.fillStyle = n++ % 2 ? '#000' : '#010101'; x.fillRect(0, 0, 16, 16); }, 1000); video = document.createElement('video'); video.muted = true; video.loop = true; video.playsInline = true; video.setAttribute('aria-hidden', 'true'); video.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none'; video.srcObject = c.captureStream(2); document.body.append(video); }
    await video.play();
  } catch { /* on réessaiera au prochain toucher */ }
}
document.addEventListener('visibilitychange', garder); for (const e of ['pointerdown', 'keydown', 'fullscreenchange']) addEventListener(e, garder); setInterval(garder, 15000); garder();
