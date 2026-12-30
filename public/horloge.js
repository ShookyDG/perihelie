// Chronomètre affiché, calé sur le temps envoyé par le serveur.
let base = 0, recu = 0, marche = false;
export const caler = g => { base = g.reste; recu = performance.now(); marche = g.marche; };
export const reste = () => Math.max(0, base - (marche ? performance.now() - recu : 0));
export const mmss = ms => { const s = Math.ceil(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
