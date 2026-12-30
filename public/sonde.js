// Physique de la sonde : la télé la fait avancer, les téléphones l'inclinent. Terrain de 160 sur 90.
export const DEPART = [8, 45], RAYON = 2.6, VITESSE = 26;
export const BALISES = [[34, 14], [30, 78], [80, 45], [112, 12], [108, 80], [148, 45]];
export const MURS = [[48, 0, 4, 34], [48, 48, 4, 42], [94, 0, 4, 20], [94, 34, 4, 26], [94, 74, 4, 16], [126, 18, 4, 54]]; // x, y, largeur, hauteur
// Astéroïdes : centre, amplitude, vitesse, phase, rayon
const ROCHERS = [[22, 45, 0, 26, .9, 0, 4], [40, 40, 0, 30, .7, 2, 3.5], [66, 24, 9, 12, .8, 1, 5], [68, 66, 9, 14, .75, 3, 5], [84, 45, 0, 32, .6, 4, 4], [111, 45, 9, 22, .7, 0, 5], [120, 20, 0, 14, .8, 2, 3.5], [138, 45, 0, 36, .75, 5, 4.5]];
export const rochers = (t, lent) => ROCHERS.map(([x, y, ax, ay, v, p, r]) => { const k = t * v * (lent ? .5 : 1) + p; return [x + ax * Math.cos(k), y + ay * Math.sin(k), r]; });
export const nouvelle = () => ({ x: DEPART[0], y: DEPART[1], vx: 0, vy: 0 });
export const touche = (x, y, t, lent) => x < RAYON || y < RAYON || x > 160 - RAYON || y > 90 - RAYON
  || MURS.some(([a, b, w, h]) => Math.hypot(x - Math.max(a, Math.min(a + w, x)), y - Math.max(b, Math.min(b + h, y))) < RAYON)
  || rochers(t, lent).some(([a, b, r]) => Math.hypot(x - a, y - b) < r + RAYON);
// Avance de dt secondes ; ix et iy vont de -1 à 1. Renvoie 'choc', 'balise' ou rien.
export function avancer(s, ix, iy, dt, t, pris, lent) {
  const k = Math.min(1, dt * 5); s.vx += (ix * VITESSE - s.vx) * k; s.vy += (iy * VITESSE - s.vy) * k; s.x += s.vx * dt; s.y += s.vy * dt;
  if (s.x < RAYON) { s.x = RAYON; } // le quai de départ est protégé
  if (touche(s.x, s.y, t, lent) && Math.hypot(s.x - DEPART[0], s.y - DEPART[1]) > 6) return 'choc';
  const b = BALISES[pris]; if (b && Math.hypot(s.x - b[0], s.y - b[1]) < 5) return 'balise';
}
