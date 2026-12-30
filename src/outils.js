export const entier = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
export const alea = n => Math.floor(Math.random() * n);
export const melange = t => { const l = [...t]; for (let i = l.length - 1; i > 0; i--) { const j = alea(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
