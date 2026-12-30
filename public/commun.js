export const $ = s => document.querySelector(s);
export const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const codeURL = () => (new URLSearchParams(location.search).get('c') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

// Connexion qui se rétablit toute seule (téléphone verrouillé, wifi perdu…)
export function connecter(code, { ouvert, recu, etat }) {
  let ws, essai = 0, fini = false, minuteur;
  const aller = () => {
    clearTimeout(minuteur);
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${code}`);
    ws.onopen = () => { essai = 0; etat?.(true); ouvert?.(); };
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'absente') fini = true; recu(m); };
    ws.onclose = () => { if (fini) return; etat?.(false); minuteur = setTimeout(aller, Math.min(5000, 500 * 2 ** essai++)); };
  };
  aller();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ws.readyState > 1 && !fini) { essai = 0; aller(); } });
  return m => ws.readyState === 1 && ws.send(JSON.stringify(m));
}
