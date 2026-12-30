import { DurableObject } from 'cloudflare:workers';
import { nouvellePartie, nouveauJoueur, agir, etapeAuto, delai, vue, VERSION } from './jeu.js';

const LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const OUBLI = 24 * 3600 * 1000; // une partie inactive est effacée après 24 h

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/partie' && req.method === 'POST') {
      for (let essai = 0; essai < 10; essai++) {
        const code = [...crypto.getRandomValues(new Uint8Array(4))].map(n => LETTRES[n % LETTRES.length]).join('');
        if (await env.SALLE.get(env.SALLE.idFromName(code)).creer()) return Response.json({ code });
      }
      return new Response('Réessaie dans un instant', { status: 503 });
    }
    const m = url.pathname.match(/^\/ws\/([A-Z]{4})$/);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket attendu', { status: 426 });
      return env.SALLE.get(env.SALLE.idFromName(m[1])).fetch(req);
    }
    return new Response('Page introuvable', { status: 404 });
  },
};

// Une « Salle » = une partie. Elle garde l'état et relie tous les écrans.
export class Salle extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => { const g = await ctx.storage.get('g'); if (g?.v === VERSION) this.g = g; });
  }
  async creer() { if (this.g) return false; this.g = nouvellePartie(); await this.sauver(); return true; }
  async sauver() { await this.ctx.storage.put('g', this.g); await this.ctx.storage.setAlarm(Date.now() + (delai(this.g) ?? OUBLI)); }
  qui(ws) { const j = ws.deserializeAttachment()?.j; return j ? this.g.joueurs.findIndex(p => p.jeton === j) : -1; }
  diffuser() { for (const ws of this.ctx.getWebSockets()) try { ws.send(JSON.stringify({ t: 'etat', g: vue(this.g, this.qui(ws)) })); } catch { /* écran parti */ } }
  // Message immédiat entre écrans, sans sauvegarde : inclinaison, crans du coffre.
  relayer({ a, tel, tv }) { for (const ws of this.ctx.getWebSockets()) { const k = this.qui(ws), d = k < 0 ? tv : k === a ? tel : null; if (d) try { ws.send(JSON.stringify({ t: 'direct', d })); } catch { /* écran parti */ } } }
  async fetch() {
    const { 0: client, 1: serveur } = new WebSocketPair();
    this.ctx.acceptWebSocket(serveur);
    if (!this.g) { serveur.send(JSON.stringify({ t: 'absente' })); serveur.close(1000, 'absente'); }
    else serveur.send(JSON.stringify({ t: 'etat', g: vue(this.g, -1) }));
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, brut) {
    if (!this.g || typeof brut !== 'string' || brut.length > 1000) return;
    let m; try { m = JSON.parse(brut); } catch { return; }
    if (!m || typeof m !== 'object') return;
    const erreur = t => ws.send(JSON.stringify({ t: 'erreur', m: t }));
    if (m.t === 'rejoindre') {
      const jeton = String(m.jeton || '');
      if (jeton.length < 16 || jeton.length > 64) return erreur('Identifiant invalide');
      let k = this.g.joueurs.findIndex(p => p.jeton === jeton);
      if (k < 0) {
        if (!m.nom) return ws.send(JSON.stringify({ t: 'inconnu' }));
        const nom = String(m.nom).trim().slice(0, 12) || 'Équipier', libre = this.g.joueurs.findIndex(p => !p.on);
        if (this.g.joueurs.length < 2) k = nouveauJoueur(this.g, { jeton, nom });
        else if (libre >= 0) { k = libre; Object.assign(this.g.joueurs[k], { jeton, nom }); } // reprend la place d'un téléphone déconnecté
        else return erreur("L'équipage est complet : deux téléphones sont déjà connectés");
      }
      Object.assign(this.g.joueurs[k], { on: true });
      ws.serializeAttachment({ j: jeton });
    } else {
      const k = this.qui(ws);
      const e = agir(this.g, k, m); if (e === true) return; if (e?.relais) return this.relayer(e.relais); if (e) return erreur(e);
    }
    await this.sauver(); this.diffuser();
  }
  async webSocketClose(ws) { await this.depart(ws); }
  async webSocketError(ws) { await this.depart(ws); }
  async depart(ws) {
    if (!this.g) return; const k = this.qui(ws); if (k < 0) return;
    if (this.ctx.getWebSockets().some(w => w !== ws && w.readyState === 1 && this.qui(w) === k)) return;
    this.g.joueurs[k].on = false; await this.sauver(); this.diffuser();
  }
  async alarm() {
    if (!this.g) return;
    if (delai(this.g) !== null) { if (delai(this.g) <= 50) etapeAuto(this.g); await this.sauver(); this.diffuser(); }
    else if (!this.ctx.getWebSockets().length) { await this.ctx.storage.deleteAll(); this.g = undefined; }
    else await this.sauver();
  }
}
