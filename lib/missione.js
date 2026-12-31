// OPSROGER Radio: la missione. Orologio, vice, richieste di supporto aereo (CAS), rapporti delle squadre e resoconto finale.
// Le regole stanno qui e le applica il server. Il resoconto conserva le azioni, mai le voci.
const crypto = require('crypto');
const ruoli = require('./ruoli');
const { testo } = require('./segnali');

const CADUTA_MS = 10_000, CONSEGNA_MS = 90_000, MAX_EV = 2000, MAX_CAS = 10, TIENI = 5;
const TIPI = ['any', 'bomb', 'rocket', 'gun'], ESITI = { destroyed: '4', damaged: '3', missed: '' };
const comanda = (u) => ['host', 'comando'].includes(ruoli.potere(u)), jtac = (u) => ruoli.potere(u) === 'jtac', pilota = (u) => ruoli.potere(u) === 'pilota', host = (u) => ruoli.potere(u) === 'host';
const chiudeMissione = (u) => host(u) || ruoli.di(u).role === 'vhost';                 // il Vice HOST puo' farlo sempre
const posto = (u) => { const d = ruoli.di(u), r = d.role && (ruoli.RUOLI[d.role].vice || d.role); return ['host', 'comando', 'capo'].includes(r) ? r + (d.squad ? ':' + d.squad : '') : ''; };
const POSTI = ['host', 'comando', ...ruoli.SQUADRE.map((s) => 'capo:' + s)];

class Missione {
  // online(): [{ user, name }]   cambiato(): rimanda a tutti la loro vista   avvisa(filtro, messaggio)   ruolo(id): i poteri di quell'account sono cambiati
  constructor({ segnali, online, cambiato, avvisa, ruolo, salva }) {
    Object.assign(this, { segnali, online, cambiato, avvisa, ruolo, salva });
    this.opts = { cas: true, sit: true }; this.cas = []; this.sit = {}; this.rapporti = []; this._zero(); this.posti = {}; for (const p of POSTI) this.posti[p] = { manca: 0, offerta: false, passa: 0, ultimo: '', att: null };
  }
  _zero() { this.on = false; this.start = 0; this.nome = ''; this.ev = []; this.p = new Map(); }

  /* ---- salvataggio: un riavvio del server non deve perdere la missione ---- */
  carica(json, rap) {
    try { this.rapporti = JSON.parse(rap || '[]') || []; } catch { this.rapporti = []; }
    try {
      const d = JSON.parse(json || 'null'); if (!d) return;
      this.opts = { cas: d.opts.cas !== false, sit: d.opts.sit !== false }; this.cas = d.cas || []; this.sit = d.sit || {};
      if (d.on) { this.on = true; this.start = d.start; this.nome = d.nome; this.ev = d.ev; for (const [k, v] of d.p) { if (v.da) { v.ms += Math.max(0, d.at - v.da); v.da = 0; } this.p.set(k, v); } for (const [k, a] of d.att || []) if (this.posti[k]) { this.posti[k].att = a; ruoli.attivi.add(a.uid); } for (const [k, n] of d.ult || []) if (this.posti[k]) this.posti[k].ultimo = n; }
    } catch (e) { console.error('mission not restored:', e.message); }
  }
  json() { const P = Object.entries(this.posti); return JSON.stringify({ at: Date.now(), opts: this.opts, cas: this.cas, sit: this.sit, on: this.on, start: this.start, nome: this.nome, ev: this.ev, p: [...this.p], att: P.filter(([, q]) => q.att).map(([k, q]) => [k, q.att]), ult: P.map(([k, q]) => [k, q.ultimo]) }); }
  _tocca() { this.sporco = true; if (!this.t) { this.t = setTimeout(() => this.chiudi(), 15_000); if (this.t.unref) this.t.unref(); } }
  async chiudi() { clearTimeout(this.t); this.t = null; if (!this.sporco) return; this.sporco = false; try { await this.salva('mission', this.json()); } catch (e) { console.error('mission save failed:', e.message); } }
  _fatto() { this._tocca(); this.cambiato(); return ''; }

  /* ---- resoconto ---- */
  _p(u, nome) { // la scheda di un partecipante; l'account non esce mai dal server
    let q = this.p.get(u.id); if (!q) { q = { i: this.p.size, n: nome, r: [], tx: 0, txms: 0, ch: {}, ms: 0, da: 0, via: 0 }; this.p.set(u.id, q); }
    q.n = nome || q.n; const d = ruoli.di(u), r = d.role + (d.squad ? ':' + d.squad : ''); if (d.role && !q.r.includes(r)) q.r.push(r); return q;
  }
  log(k, u, nome, a) { if (!this.on || this.ev.length >= MAX_EV) return; const e = { t: Date.now() - this.start, k, ...a }; if (u) { e.p = this._p(u, nome).i; e.by = nome; } else if (nome) e.by = nome; this.ev.push(e); this._tocca(); }
  logSegno(k, u, nome, s, a) { this.log('sig_' + k, u, nome, { sidc: s.sidc, n: s.n, ...(s.uid !== u.id ? { of: s.by } : {}), ...a }); }
  parlato(u, nome, canale, ms) { if (!this.on || !u || ms < 300) return; const q = this._p(u, nome); q.tx++; q.txms += ms; q.ch[canale] = (q.ch[canale] || 0) + ms; this._tocca(); }

  /* ---- ogni secondo: chi e' caduto di linea ---- */
  tic() {
    const ora = Date.now(), on = this.online(), ids = new Set(on.map((c) => c.user.id)); let cambia = false;
    for (const c of this.cas) if (c.st === 'ack') { if (ids.has(c.puid)) c.manca = 0; else if (!c.manca) c.manca = ora; else if (ora - c.manca > CADUTA_MS) { this.log('cas_lost', null, c.pilot, { cas: c.n }); Object.assign(c, { st: 'auth', pilot: '', puid: 0, manca: 0, moved: false }); this.avvisa((u) => comanda(u) || jtac(u) || pilota(u), { k: 'lost' }); cambia = true; } }
    if (this.on) {
      for (const c of on) { const q = this._p(c.user, c.name); q.via = 0; if (!q.da) { q.da = ora; if (ruoli.di(c.user).role) this.log('in', c.user, c.name); } }
      for (const [id, q] of this.p) if (q.da && !ids.has(id)) { if (!q.via) q.via = ora; else if (ora - q.via > CADUTA_MS) { q.ms += q.via - q.da; q.da = 0; if (q.r.length) this.ev.push({ t: q.via - this.start, k: 'out', p: q.i, by: q.n }); q.via = 0; this._tocca(); } }
      for (const k of POSTI) {
        const P = this.posti[k], tit = on.filter((c) => posto(c.user) === k && !ruoli.RUOLI[ruoli.di(c.user).role].vice), vice = on.filter((c) => posto(c.user) === k && ruoli.RUOLI[ruoli.di(c.user).role].vice);
        if (tit.length) { P.ultimo = tit[0].name; P.manca = 0; } else if (!P.manca) P.manca = ora;
        if (P.passa && ora - P.passa > CONSEGNA_MS) P.passa = 0;
        if (P.att) { if (vice.some((c) => c.user.id === P.att.uid)) P.att.manca = 0; else if (!P.att.manca) P.att.manca = ora; else if (ora - P.att.manca > CADUTA_MS) { this._lascia(k); cambia = true; } }
        const serve = !P.att && vice.length > 0 && (P.passa > 0 || (!tit.length && ora - P.manca > CADUTA_MS));
        if (serve !== P.offerta) { P.offerta = serve; cambia = true; if (serve) { this.log(P.passa ? 'vice_hand' : 'vice_drop', null, P.ultimo, { post: k }); this.avvisa((u) => posto(u) === k && !!ruoli.RUOLI[ruoli.di(u).role].vice, { k: 'offer', post: k, of: P.ultimo }); } }
      }
      if (this.ev.length > MAX_EV) this.ev.length = MAX_EV;
    }
    if (cambia) { this._tocca(); this.cambiato(); }
  }
  _lascia(k) { const P = this.posti[k]; if (!P.att) return; const id = P.att.uid; P.att = null; ruoli.attivi.delete(id); this.ruolo(id); }

  /* ---- cosa vede ciascuno ---- */
  vista(u) {
    const C = comanda(u), J = jtac(u), P = pilota(u), k = posto(u), d = ruoli.di(u), vice = !!(d.role && ruoli.RUOLI[d.role].vice), q = k && this.posti[k], v = { on: this.on, start: this.start, name: this.nome, opts: this.opts };
    v.end = chiudeMissione(u); v.host = host(u); v.cmd = C;
    v.acts = Object.entries(this.posti).filter(([, a]) => a.att).map(([p, a]) => ({ post: p, by: a.att.by, of: a.ultimo }));
    if (this.on && q) { if (vice && q.offerta) v.offer = { post: k, of: q.ultimo }; if (!vice && q.att) v.back = { post: k, by: q.att.by }; if (!vice && !q.att && !q.passa && this.online().some((c) => posto(c.user) === k && ruoli.RUOLI[ruoli.di(c.user).role].vice)) v.hand = k; if (!vice && q.passa) v.handing = k; }
    if (this.opts.sit) { if (C) v.sit = this.sit; else if (ruoli.potere(u) === 'capo') { v.mysquad = d.squad; v.sit = this.sit[d.squad] ? { [d.squad]: this.sit[d.squad] } : {}; } }
    v.cas = this.cas.filter((c) => C || J || c.st === 'auth' || c.st === 'ack').map((c) => {
      const o = { id: c.id, map: c.map, x: c.x, y: c.y, size: c.size, st: c.st }; if (c.old) o.old = c.old; if (!C && !J && !P) return o;          // le squadre sanno solo dove non andare
      return { ...o, n: c.n, sig: c.sig, sidc: c.sidc, q: c.q, kind: c.kind, dir: c.dir, near: c.near, note: c.note, by: c.by, ok: c.ok, pilot: c.pilot, at: c.at, mine: c.uid === u.id, mypil: c.puid === u.id, moved: !!c.moved };
    });
    v.reps = this.rapporti.map((r) => ({ id: r.id, name: r.name, start: r.start, end: r.end }));
    return v;
  }

  /* ---- un bersaglio e' stato spostato, sostituito o tolto ---- */
  legame(s, nuovo) {
    let c = false;
    for (const q of [...this.cas]) if (q.sig === s.id) { c = true; if (nuovo) {
      const via = q.x !== nuovo.x || q.y !== nuovo.y, prima = { x: q.x, y: q.y, at: Date.now() }; Object.assign(q, { sig: nuovo.id, x: nuovo.x, y: nuovo.y, sidc: nuovo.sidc, q: nuovo.n });
      if (via && (q.st === 'auth' || q.st === 'ack')) {                                                                    // il bersaglio si e' mosso ad attacco autorizzato
        q.old = prima; q.moved = q.st === 'ack'; this.log('cas_move', null, '', { cas: q.n, pilot: q.pilot });
        this.avvisa((v) => (q.puid ? v.id === q.puid : pilota(v)), { k: 'moved', voice: true }); this.avvisa((v) => (comanda(v) || jtac(v)) && v.id !== q.puid, { k: 'moved', cas: q.n });
      }
    } else if (q.st !== 'done') this._annulla(q, null, ''); else this.cas = this.cas.filter((z) => z !== q); }
    if (c) this._fatto();
  }
  _annulla(c, u, nome) {
    this.cas = this.cas.filter((q) => q !== c); this.log('cas_abort', u, nome, { cas: c.n, sidc: c.sidc, pilot: c.pilot });
    if (c.st === 'auth' || c.st === 'ack') this.avvisa((v) => (c.puid ? v.id === c.puid : pilota(v)), { k: 'abort', by: nome, voice: true });
    this.avvisa((v) => (comanda(v) || jtac(v)) && v.id !== c.puid, { k: 'abort', by: nome });
  }

  /* ---- azioni: torna '' oppure il motivo ---- */
  fai(u, nome, m) {
    const C = comanda(u), J = jtac(u), P = pilota(u), H = host(u), ora = Date.now(), a = m.act;
    if (a === 'start') {
      if (!chiudeMissione(u)) return 'role'; if (this.on) return 'bad'; this._zero(); this.on = true; this.start = ora; this.nome = testo(m.name, 48); for (const k of POSTI) Object.assign(this.posti[k], { manca: 0, offerta: false, passa: 0, ultimo: '' });
      this.log('start', u, nome); for (const c of this.online()) { this._p(c.user, c.name).da = ora; } this.tic(); this.avvisa(() => true, { k: 'start', by: nome }); this._fatto(); this.chiudi(); return '';
    }
    if (a === 'end') { if (!chiudeMissione(u)) return 'role'; if (!this.on || m.sure !== 2) return 'bad'; return this._fine(u, nome); }
    if (a === 'opts') { if (!H) return 'role'; for (const k of ['cas', 'sit']) if (typeof m[k] === 'boolean' && m[k] !== this.opts[k]) { this.opts[k] = m[k]; this.log('opt', u, nome, { opt: k, val: m[k] }); } return this._fatto(); }

    if (a === 'vice_ok' || a === 'vice_back' || a === 'vice_hand' || a === 'vice_keep') {
      const k = posto(u), q = k && this.posti[k]; if (!q || !this.on) return 'role'; const vice = !!ruoli.RUOLI[ruoli.di(u).role].vice;
      if (a === 'vice_ok') { if (!vice) return 'role'; if (!q.offerta || q.att) return 'gone'; q.att = { uid: u.id, by: nome, manca: 0 }; q.offerta = false; q.passa = 0; ruoli.attivi.add(u.id); this.ruolo(u.id); this.log('vice_ok', u, nome, { post: k, of: q.ultimo }); this.avvisa(() => true, { k: 'vice', by: nome, post: k, of: q.ultimo }); return this._fatto(); }
      if (vice) return 'role';
      if (a === 'vice_hand') { if (q.att) return 'bad'; q.passa = ora; this.tic(); return this._fatto(); }
      if (a === 'vice_keep') { q.passa = 0; q.offerta = false; return this._fatto(); }
      if (!q.att) return 'gone'; const chi = q.att.by; this._lascia(k); this.log('vice_back', u, nome, { post: k, of: chi }); this.avvisa(() => true, { k: 'back', by: nome, post: k }); return this._fatto();
    }

    if (a === 'sit') {
      if (!this.opts.sit) return 'off'; const d = ruoli.di(u); if (ruoli.potere(u) !== 'capo') return 'role'; const L = (v) => (v === 1 || v === 2 ? v : 0);   // 0 verde, 1 giallo, 2 rosso
      const s = { men: L(m.men), hurt: L(m.hurt), ammo: L(m.ammo), note: testo(m.note, 80), by: nome, at: ora, ask: false }; this.sit[d.squad] = s; this.log('sit', u, nome, { squad: d.squad, men: s.men, hurt: s.hurt, ammo: s.ammo, note: s.note });
      if (Math.max(s.men, s.hurt, s.ammo) === 2) this.avvisa(comanda, { k: 'sit_red', squad: d.squad, by: nome }); return this._fatto();
    }
    if (a === 'sit_ask') { if (!this.opts.sit) return 'off'; if (!C) return 'role'; const l = ruoli.SQUADRE.includes(m.squad) ? [m.squad] : ruoli.SQUADRE; for (const s of l) this.sit[s] = { ...(this.sit[s] || { men: 0, hurt: 0, ammo: 0, note: '', by: '', at: 0 }), ask: true }; this.avvisa((v) => ruoli.potere(v) === 'capo' && l.includes(ruoli.di(v).squad), { k: 'sit_ask', by: nome }); this.log('sit_ask', u, nome, l.length === 1 ? { squad: l[0] } : {}); return this._fatto(); }

    /* ---- supporto aereo: richiesta -> autorizzazione -> ricevuto -> eseguito -> esito ---- */
    if (a === 'cas_req') {
      if (!this.opts.cas) return 'off'; if (!C && !J) return 'role'; const s = this.segnali.l.get(String(m.sig)); if (!s || s.st !== 'ok') return 'gone'; if (s.sidc[3] === '3' || s.sidc[6] === '4') return 'target';
      if (this.cas.some((c) => c.sig === s.id)) return 'dup'; if (this.cas.length >= MAX_CAS) return 'many';
      this.ncas = this.on ? (this.ev.filter((e) => e.k === 'cas_req').length + 1) : (this.ncas || 0) + 1;
      const c = { id: crypto.randomUUID(), n: this.ncas, sig: s.id, map: s.map, x: s.x, y: s.y, sidc: s.sidc, q: s.n, kind: TIPI.includes(m.kind) ? m.kind : 'any', dir: Number.isInteger(m.dir) && m.dir >= 0 && m.dir < 360 && m.dir % 45 === 0 ? m.dir : -1, size: [1, 2, 3].includes(m.size) ? m.size : 2, near: m.near === true, note: testo(m.note, 80), by: nome, uid: u.id, at: ora, st: C ? 'auth' : 'req', ok: C ? nome : '', pilot: '', puid: 0 };
      this.cas.push(c); this.log('cas_req', u, nome, { cas: c.n, sidc: c.sidc, n: c.q, kind: c.kind, near: c.near }); if (C) this.avvisa(pilota, { k: 'cas_auth', by: nome }); else this.avvisa(comanda, { k: 'cas_req', by: nome }); return this._fatto();
    }
    if (typeof a === 'string' && a.startsWith('cas_')) {
      const c = this.cas.find((q) => q.id === String(m.id)); if (!c) return 'gone'; const segna = (k, x) => this.log(k, u, nome, { cas: c.n, sidc: c.sidc, ...x }), noi = (v) => comanda(v) || jtac(v);
      if (a === 'cas_ok') { if (!C) return 'role'; if (c.st !== 'req') return 'gone'; c.st = 'auth'; c.ok = nome; segna('cas_ok', { of: c.by }); this.avvisa((v) => pilota(v) || v.id === c.uid, { k: 'cas_auth', by: nome }); return this._fatto(); }
      if (a === 'cas_no') { if (!C) return 'role'; if (c.st !== 'req') return 'gone'; this.cas = this.cas.filter((q) => q !== c); segna('cas_no', { of: c.by, why: testo(m.why, 80) }); this.avvisa((v) => v.id === c.uid, { k: 'cas_no', by: nome, why: testo(m.why, 80) }); return this._fatto(); }
      if (a === 'cas_ack') { if (!P) return 'role'; if (c.st !== 'auth') return 'gone'; if (this.cas.some((q) => q.puid === u.id && q.st === 'ack')) return 'busy'; Object.assign(c, { st: 'ack', pilot: nome, puid: u.id, manca: 0, moved: false }); segna('cas_ack'); this.avvisa(noi, { k: 'cas_ack', by: nome }); return this._fatto(); }
      if (a === 'cas_cant') { if (!P) return 'role'; if (c.st !== 'auth' && !(c.st === 'ack' && c.puid === u.id)) return 'gone'; if (c.st === 'ack') Object.assign(c, { st: 'auth', pilot: '', puid: 0, moved: false }); segna('cas_cant', { why: testo(m.why, 80) }); this.avvisa(noi, { k: 'cas_cant', by: nome, why: testo(m.why, 80) }); return this._fatto(); }
      if (a === 'cas_pos') { if (c.st !== 'ack' || !c.moved) return 'gone'; if (c.puid !== u.id) return 'role'; c.moved = false; segna('cas_pos'); this.avvisa(noi, { k: 'cas_pos', by: nome }); return this._fatto(); }
      if (a === 'cas_done') { if (c.st !== 'ack') return 'gone'; if (c.puid !== u.id) return 'role'; if (c.moved) return 'moved'; c.st = 'done'; segna('cas_done'); this.avvisa(noi, { k: 'cas_done', by: nome }); return this._fatto(); }
      if (a === 'cas_res') { if (!C && !J) return 'role'; if (c.st !== 'done') return 'gone'; if (!Object.hasOwn(ESITI, m.res)) return 'bad'; this.cas = this.cas.filter((q) => q !== c); this.segnali.colpito(c.sig, ESITI[m.res]); segna('cas_res', { res: m.res, pilot: c.pilot }); this.avvisa((v) => noi(v) || pilota(v), { k: 'cas_res', by: nome, res: m.res }); return this._fatto(); }
      if (a === 'cas_abort') { if (!C && !J) return 'role'; if (c.st === 'done') return 'gone'; this._annulla(c, u, nome); return this._fatto(); }
    }
    return 'bad';
  }

  _fine(u, nome) {
    const ora = Date.now(); this.log('end', u, nome); for (const q of this.p.values()) if (q.da) { q.ms += (q.via || ora) - q.da; q.da = 0; }
    const r = { id: crypto.randomUUID(), name: this.nome, start: this.start, end: ora, people: [...this.p.values()].filter((q) => q.r.length || q.tx).map(({ i, n, r: ro, tx, txms, ch, ms }) => ({ i, n, r: ro, tx, txms, ch, ms })), ev: [...this.ev].sort((x, y) => x.t - y.t) };
    this.rapporti = [r, ...this.rapporti].slice(0, TIENI); for (const k of POSTI) { this._lascia(k); Object.assign(this.posti[k], { offerta: false, passa: 0, manca: 0, ultimo: '' }); }
    this.cas = []; this.sit = {}; this._zero(); this.segnali.svuota();                 // la pagina torna pulita; ruoli, account e canali restano
    this.salva('reports', JSON.stringify(this.rapporti)).catch((e) => console.error('report save failed:', e.message)); this.avvisa(() => true, { k: 'end', by: nome, id: r.id }); this._fatto(); this.chiudi(); return '';
  }
  rapporto(id) { return this.rapporti.find((r) => r.id === id) || null; }
}
module.exports = { Missione };
