// OPSROGER Radio: i simboli militari sulla mappa. Le regole stanno qui e le applica il server; la mappa le mostra.
//   HOST e Comando   mettono un simbolo e lo vedono subito tutti (dati dal satellite)
//   JTAC             segnala: lo vedono solo i JTAC, il Comando e l'HOST, finche' uno di questi ultimi due non conferma
//   tutti gli altri  vedono solo i simboli confermati
const crypto = require('crypto');
const ruoli = require('./ruoli');

const MAX = 300, MAX_ATTESA = 15, VITA_MS = 24 * 3600_000;
const capo = (u) => ['host', 'comando'].includes(ruoli.potere(u));       // anche un vice in carica
const jtac = (u) => ruoli.potere(u) === 'jtac';
const testo = (s, n) => String(s === undefined || s === null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const quota = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1;

// Quello che arriva da fuori: si tiene solo cio' che ha la forma giusta. La posizione e' una frazione della mappa (0..1).
function campi(m, prima) {
  const o = {};
  if (m.x !== undefined || m.y !== undefined || !prima) { if (!quota(m.x) || !quota(m.y)) return null; o.x = +m.x.toFixed(5); o.y = +m.y.toFixed(5); }
  if (m.sidc !== undefined || !prima) { if (typeof m.sidc !== 'string' || !/^\d{20}$/.test(m.sidc)) return null; o.sidc = m.sidc; }
  if (m.std !== undefined || !prima) o.std = m.std === 'APP6' ? 'APP6' : '2525';
  if (m.n !== undefined || !prima) o.n = Math.min(99, Math.max(1, Math.floor(Number(m.n)) || 1));
  if (m.sure !== undefined || !prima) o.sure = m.sure !== false;
  if (m.note !== undefined || !prima) o.note = testo(m.note, 80);
  return o;
}
function mappa(m) {
  if (!m || typeof m !== 'object') return null;
  const w = Math.floor(Number(m.w)), h = Math.floor(Number(m.h));
  if (!(w > 0 && h > 0 && w < 100000 && h < 100000)) return null;
  return { w, h, f: /^[0-9a-f]{16}$/.test(m.f) ? m.f : '', n: testo(m.n, 40) };
}

class Segnali {
  // salva(testo): conserva l'elenco   manda(perChi): chiede al server di mandare a ciascuno cio' che puo' vedere
  // log: per il resoconto   legame: avvisa la missione quando un bersaglio cambia (mosso, sostituito, tolto)
  constructor({ salva, manda, avvisa, log = () => {}, legame = () => {} }) { this.l = new Map(); this.salva = salva; this.manda = manda; this.avvisa = avvisa; this.log = log; this.legame = legame; this.t = null; }
  carica(json) {
    try { for (const s of JSON.parse(json || '[]')) if (s && s.id && mappa(s.map) && campi(s)) this.l.set(s.id, s); } catch { /* elenco illeggibile: si riparte vuoti */ }
    this.pulisci();
  }
  pulisci() { let n = 0; const ora = Date.now(); for (const s of this.l.values()) if (ora - s.seen > VITA_MS) { this.l.delete(s.id); n++; } return n; }
  json() { return JSON.stringify([...this.l.values()]); }
  _salva() { this.sporco = true; if (!this.t) { this.t = setTimeout(() => this.chiudi(), 15_000); if (this.t.unref) this.t.unref(); } }        // al piu' ogni 15 secondi, e sempre alla chiusura
  async chiudi() { clearTimeout(this.t); this.t = null; if (!this.sporco) return; this.sporco = false; try { await this.salva(this.json()); } catch (e) { console.error('signals save failed:', e.message); } }

  vede(u, s) { return s.st === 'ok' || capo(u) || jtac(u); }
  vista(u, s) {                                   // il numero dell'account non esce mai dal server
    const v = { id: s.id, map: s.map, x: s.x, y: s.y, sidc: s.sidc, std: s.std, n: s.n, sure: s.sure, note: s.note, by: s.by, sat: s.sat, at: s.at, seen: s.seen, st: s.st, ok: s.ok, mine: !!u && s.uid === u.id };
    if (s.rep) v.rep = s.rep; return v;
  }
  per(u) { return [...this.l.values()].filter((s) => this.vede(u, s)).map((s) => this.vista(u, s)); }
  _cambia(s) { this._salva(); this.manda(s); }
  _via(s, nuovo) { if (this.l.delete(s.id)) { this._salva(); this.manda(s, true); this.legame(s, nuovo || null); } }
  svuota() { for (const s of [...this.l.values()]) this._via(s); }
  // l'esito di un attacco: '4' distrutto, '3' danneggiato, '' mancato
  colpito(id, stato) { const s = this.l.get(id); if (!s) return; if (stato) s.sidc = s.sidc.slice(0, 6) + stato + s.sidc.slice(7); s.seen = Date.now(); this._cambia(s); }
  attesa() { return [...this.l.values()].filter((s) => s.st === 'wait'); }

  // Torna '' se e' andata, altrimenti il motivo (una parola che l'app traduce)
  fai(u, chi, m) {
    const C = capo(u), J = jtac(u), ora = Date.now();
    if (!C && !J) return 'role';
    if (m.act === 'add') {
      const map = mappa(m.map), c = campi(m); if (!map || !c) return 'bad';
      this.pulisci(); if (this.l.size >= MAX) return 'full';
      if (!C && this.attesa().filter((s) => s.uid === u.id).length >= MAX_ATTESA) return 'many';
      const s = { id: crypto.randomUUID(), map, ...c, by: chi, uid: u.id, sat: C, at: ora, seen: ora, st: C ? 'ok' : 'wait', ok: '' };
      this.l.set(s.id, s); this._cambia(s); this.log(C ? 'sat' : 'rep', u, chi, s); if (!C) this.avvisa({ kind: 'new', s }); return '';
    }
    if (m.act === 'clear') { if (!C) return 'role'; this.svuota(); return ''; }
    const s = this.l.get(String(m.id)); if (!s || !this.vede(u, s)) return 'gone';
    const mio = s.uid === u.id;
    if (m.act === 'ok') {                         // conferma, anche correggendo nello stesso momento
      if (!C) return 'role'; if (s.st !== 'wait') return 'gone';
      const c = campi(m, true); if (!c) return 'bad';
      Object.assign(s, c, { st: 'ok', ok: chi, seen: ora });
      const vecchio = s.rep && this.l.get(s.rep); delete s.rep; if (vecchio) this._via(vecchio, s); this.log('ok', u, chi, s);
      this._cambia(s); this.avvisa({ kind: 'ok', s }); return '';
    }
    if (m.act === 'no') { if (!C) return 'role'; if (s.st !== 'wait') return 'gone'; this._via(s); this.log('no', u, chi, s, { why: testo(m.why, 80) }); this.avvisa({ kind: 'no', s, by: chi, why: testo(m.why, 80) }); return ''; }
    if (m.act === 'edit') {
      const c = campi(m, true); if (!c || !Object.keys(c).length) return 'bad';
      if (C) { const giu = c.sidc && c.sidc[6] === '4' && s.sidc[6] !== '4'; Object.assign(s, c); if (c.x !== undefined || c.sidc) s.seen = ora; this._cambia(s); if (c.x !== undefined) { this.log('move', u, chi, s); this.legame(s, s); } if (giu) this.log('down', u, chi, s); return ''; }
      if (s.st === 'wait') { if (!mio) return 'role'; Object.assign(s, c, { seen: ora }); this._cambia(s); return ''; }
      // Un JTAC non cambia un simbolo confermato: propone una nuova versione, che lo sostituira' se il Comando conferma.
      if (this.attesa().filter((q) => q.uid === u.id).length >= MAX_ATTESA) return 'many';
      if (this.l.size >= MAX) return 'full';
      for (const q of this.attesa()) if (q.rep === s.id && q.uid === u.id) this._via(q);
      const q = { ...s, ...c, id: crypto.randomUUID(), by: chi, uid: u.id, sat: false, at: ora, seen: ora, st: 'wait', ok: '', rep: s.id };
      this.l.set(q.id, q); this._cambia(q); this.log('upd', u, chi, q); this.avvisa({ kind: 'new', s: q }); return '';
    }
    if (m.act === 'seen') {                       // "e' ancora li'": torna fresco. Il JTAC lo propone, il Comando lo decide
      if (!C) return this.fai(u, chi, { act: 'edit', id: s.id, x: s.x, y: s.y }); s.seen = ora; this._cambia(s); return '';
    }
    if (m.act === 'del') { if (!C && !(mio && s.st === 'wait')) return 'role'; this._via(s); this.log('del', u, chi, s); return ''; }
    return 'bad';
  }
}
module.exports = { Segnali, capo, jtac, testo, mappa };
