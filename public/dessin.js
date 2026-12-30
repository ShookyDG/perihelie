// Dessins partagés entre la télé et les téléphones.
export const REACTIFS = ['ambre', 'cobalt', 'jade', 'rubis', 'nacre', 'onyx', 'safran'];
export const COULEURS = [['#d98324', '#0d3038'], ['#2766a8', '#fff'], ['#4f9d69', '#0d3038'], ['#a8233a', '#fff'], ['#f7f3ea', '#0d3038'], ['#1d1b22', '#fff'], ['#ffd23f', '#0d3038']];
export const tube = x => x < 0 ? '<span class="tube vide"></span>' : `<span class="tube" style="background:${COULEURS[x][0]};color:${COULEURS[x][1]}">${REACTIFS[x]}</span>`;
// Plan 8 x 8 ; v et h : parois verticales et horizontales éventuelles.
export function plan({ points, v, h, pris = 0, trace, robot, choc }) {
  const C = 10, o = []; for (let i = 0; i <= 8; i++) o.push(`<path d="M${i * C} 0V80M0 ${i * C}H80" stroke="#9fb5ae" stroke-width=".3"/>`);
  for (let i = 0; i < 8; i++) o.push(`<text x="${i * C + 5}" y="-2">${'ABCDEFGH'[i]}</text><text x="-4" y="${i * C + 6.6}">${i + 1}</text>`);
  points.forEach(([x, y], i) => { const fait = i && i <= pris; o.push(`<g opacity="${fait ? .3 : 1}">${i % 4 ? `<circle cx="${x * C + 5}" cy="${y * C + 5}" r="3.4" fill="#ffc648" stroke="#0d3038" stroke-width=".5"/>` : `<rect x="${x * C + 1.5}" y="${y * C + 1.5}" width="7" height="7" fill="#14505a"/>`}<text x="${x * C + 5}" y="${y * C + 6.7}" ${i % 4 ? '' : 'style="fill:#fff"'}>${i ? i === 4 ? 'S' : i : 'D'}</text></g>`); });
  if (trace?.length > 1) o.push(`<path d="M${trace.map(([x, y]) => `${x * C + 5} ${y * C + 5}`).join('L')}" fill="none" stroke="#cf3f1f" stroke-width=".9" stroke-dasharray="1.6 1" opacity=".7"/>`);
  if (robot) o.push(`<rect x="${robot[0] * C + 2.6}" y="${robot[1] * C + 2.6}" width="4.8" height="4.8" rx="1.2" fill="#cf3f1f" stroke="#fff" stroke-width=".7"/>`);
  v?.forEach((l, y) => l.forEach((m, x) => m && o.push(`<path d="M${(x + 1) * C} ${y * C}v${C}" stroke="#0d3038" stroke-width="1.7" stroke-linecap="round"/>`)));
  h?.forEach((l, y) => l.forEach((m, x) => m && o.push(`<path d="M${x * C} ${(y + 1) * C}h${C}" stroke="#0d3038" stroke-width="1.7" stroke-linecap="round"/>`)));
  if (choc) { const [x, y, d] = choc, dx = { g: 0, d: 10, h: 5, b: 5 }[d], dy = { g: 5, d: 5, h: 0, b: 10 }[d]; o.push(`<circle cx="${x * C + dx}" cy="${y * C + dy}" r="3" fill="none" stroke="#cf3f1f" stroke-width="1.2"/>`); }
  return `<svg class="planche" viewBox="-8 -8 90 90" role="img" aria-label="Plan des conduits" style="font:700 5px Texte;text-anchor:middle;fill:#0d3038">${o.join('')}<rect width="80" height="80" fill="none" stroke="#0d3038" stroke-width="1.7"/></svg>`;
}
// Symboles du sas : étoile, lune, goutte, éclair, cube, anneau.
const FORMES = ['<path d="M12 2l3 7 7.5.6-5.7 5 1.8 7.4L12 18l-6.6 4 1.8-7.4-5.7-5L9 9z"/>', '<path d="M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z"/>', '<path d="M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z"/>', '<path d="M14 1L4 14h7l-2 9 11-14h-7z"/>', '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10" fill="none" stroke="#dfe7de" stroke-width="1.5"/>', '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="4.5"/>'];
const NOMS_P = ['étoile', 'lune', 'goutte', 'éclair', 'cube', 'anneau'];
export const picto = i => `<svg class="picto" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label="${NOMS_P[i]}">${FORMES[i]}</svg>`;
export const egalite = ([t, l, n]) => `${l.map(picto).join(`<span>${{ s: '+', p: '×', d: '−' }[t]}</span>`)}<span>=</span><b>${n}</b>`;
