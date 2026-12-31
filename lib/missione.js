// OPSROGER Radio: la missione. Orologio, vice, richieste di supporto aereo (CAS), rapporti delle squadre e resoconto finale.
// Le regole stanno qui e le applica il server. Il resoconto conserva le azioni, mai le voci.
const crypto = require('crypto');
const ruoli = require('./ruoli');
const { testo } = require('./segnali');

const CADUTA_MS = 10_000, CONSEGNA_MS = 90_000, MAX_EV = 2000, MAX_CAS = 10, TIENI = 5, EQUIPAGGIO = 3, INVITO_MS = 60_000;
const POSTI_EQ = ['copilota', 'mitragliere'];
const TIPI = ['any', 'bomb', 'rocket', 'gun'], ESITI = { destroyed: '4', damaged: '3', missed: '' };
const comanda = (u) => ['host', 'comando'].includes(ruoli.potere(u)), jtac = (u) => ruoli.potere(u) === 'jtac', pilota = (u) => ['pilota', 'copilota', 'mitragliere'].includes(ruoli.potere(u)), vola = (u) => ['pilota', 'copilota'].includes(ruoli.potere(u)), host = (u) => ruoli.potere(u) === 'host';
const chiudeMissione = (u) => host(u) || ruoli.di(u).role === 'vhost';                 // il Vice HOST puo' farlo sempre
const posto = (u) => { const d = ruoli.di(u), r = d.role && (ruoli.RUOLI[d.role].vice || d.role); return ['host', 'comando', 'capo'].includes(r) ? r + (d.squad ? ':' + d.squad : '') : ''; };
const POSTI = ['host', 'comando', ...ruoli.SQUADRE.map((s) => 'capo:' + s)];

class Missione {
  // online(): [{ user, name }]   cambiato(): rimanda a tutti la loro vista   avvisa(filtro, messaggio)   ruolo(id): i poteri di quell'account sono cambiati
  constructor({ segnali, online, cambiato, avvisa, ruolo, salva, daRuolo }) {
    Object.assign(this, { segnali, online, cambiato, avvisa, ruolo, salva, daRuolo });
    this.eq = new Map(); this.inviti = [];           // equipaggi: account del Pilota -> { pid, pn, m: [{ uid, n, post }], manca, cmd }
    this.opts = { cas: true, sit: true }; this.cas = []; this.sit = {}; this.rapporti = []; this._zero(); this.posti = {}; for (const p of POSTI) this.posti[p] = { manca: 0, offerta: false, passa: 0, ultimo: '', att: null };
  }
  _zero() { this.on = false; this.start = 0; this.nome = ''; this.ev = []; this.p = new Map(); }

  /* ---- salvataggio: un riavvio del server non deve perdere la missione ---- */
  carica(json, rap) {
    try { this.rapporti = JSON.parse(rap || '[]') || []; } catch { this.rapporti = []; }
    try {
      const d = JSON.parse(json || 'null'); if (!d) return;
      this.opts = { cas: d.opts.cas !== false, sit: d.opts.sit !== false }; this.cas = d.cas || []; this.sit = d.sit || {}; for (const e of d.eq || []) { this.eq.set(e.pid, e); for (const q of e.m) this._segna(e, q); }
      if (d.on) { this.on = true; this.start = d.start; this.nome = d.nome; this.ev = d.ev; for (const [k, v] of d.p) { if (v.da) { v.ms += Math.max(0, d.at - v.da); if (v.io && v.io.length) v.io[v.io.length - 1][1] = d.at - d.start; v.da = 0; v.rip = true; } this.p.set(k, v); } for (const [k, a] of d.att || []) if (this.posti[k]) { this.posti[k].att = a; ruoli.attivi.add(a.uid); } for (const [k, n] of d.ult || []) if (this.posti[k]) this.posti[k].ultimo = n; }
    } catch (e) { console.error('mission not restored:', e.message); }
  }
  json() { const P = Object.entries(this.posti); return JSON.stringify({ at: Date.now(), opts: this.opts, cas: this.cas, sit: this.sit, eq: [...this.eq.values()], on: this.on, start: this.start, nome: this.nome, ev: this.ev, p: [...this.p], att: P.filter(([, q]) => q.att).map(([k, q]) => [k, q.att]), ult: P.map(([k, q]) => [k, q.ultimo]) }); }
  _tocca() { this.sporco = true; if (!this.t) { this.t = setTimeout(() => this.chiudi(), 15_000); if (this.t.unref) this.t.unref(); } }
  async chiudi() { clearTimeout(this.t); this.t = null; if (!this.sporco) return; this.sporco = false; try { await this.salva('mission', this.json()); } catch (e) { console.error('mission save failed:', e.message); } }
  _fatto() { this._tocca(); this.cambiato(); return ''; }

  /* ---- resoconto ---- */
  _p(u, nome) { // la scheda di un partecipante; l'account non esce mai dal server
    let q = this.p.get(u.id); if (!q) { q = { i: this.p.size, n: nome, r: [], tx: 0, txms: 0, ch: {}, ms: 0, da: 0, via: 0, io: [] }; this.p.set(u.id, q); }
    q.n = nome || q.n; const d = ruoli.di(u), r = d.role + (d.squad ? ':' + d.squad : ''); if (d.role && !q.r.includes(r)) q.r.push(r); return q;
  }
  log(k, u, nome, a) { if (!this.on || this.ev.length >= MAX_EV) return; const e = { t: Date.now() - this.start, k, ...a }; if (u) { e.p = this._p(u, nome).i; e.by = nome; } else if (nome) e.by = nome; this.ev.push(e); this._tocca(); }
  /* ---- equipaggi ---- */
  _segna(e, q) { ruoli.interfono.set(e.pid, ruoli.INTERFONO + e.num); ruoli.interfono.set(q.uid, ruoli.INTERFONO + e.num); ruoli.equip.set(q.uid, { role: q.post, of: e.pn, act: e.cmd === q.uid }); }
  capoDi(id) { if (this.eq.has(id)) return id; for (const e of this.eq.values()) if (e.m.some((q) => q.uid === id)) return e.pid; return id; }      // chi risponde per me: il mio Pilota, oppure io
  _chi(pid) { const e = this.eq.get(pid), on = new Set(this.online().map((c) => c.user.id)); return e ? [e.pn, ...e.m.filter((q) => on.has(q.uid)).map((q) => q.n)] : []; }
  _togli(uid, nome, k, by) {                       // esce dall'equipaggio e riprende il ruolo che aveva
    const pid = this.capoDi(uid), e = this.eq.get(pid); if (!e || pid === uid) return; const q = e.m.find((z) => z.uid === uid); e.m = e.m.filter((z) => z !== q); if (e.cmd === uid) e.cmd = 0; ruoli.equip.delete(uid); ruoli.interfono.delete(uid); if (!e.m.length) { this.eq.delete(pid); ruoli.interfono.delete(pid); this.ruolo(pid); }
    this.log(k || 'crew_out', by ? by.user : { id: uid }, by ? by.name : q.n, { of: by ? q.n : e.pn, post: q.post }); this.ruolo(uid);
  }
  _sciogli(pid) { const e = this.eq.get(pid); if (!e) return; this.eq.delete(pid); ruoli.interfono.delete(pid); this.ruolo(pid); for (const q of e.m) { ruoli.interfono.delete(q.uid); ruoli.equip.delete(q.uid); this.ruolo(q.uid); } }
  _entra(p, t, post) {
    let e = this.eq.get(p.user.id); if (!e) { e = { pid: p.user.id, pn: p.name, m: [], manca: 0, cmd: 0, num: 1 }; const usati = new Set([...this.eq.values()].map((z) => z.num)); while (usati.has(e.num)) e.num++; this.eq.set(e.pid, e); } e.pn = p.name; const q = { uid: t.user.id, n: t.name, post }; e.m.push(q); this._segna(e, q);
    this.inviti = this.inviti.filter((i) => i.to !== q.uid && i.from !== q.uid && i.from !== e.pid); this.log('crew_in', t.user, t.name, { of: p.name, post }); this.ruolo(e.pid); this.ruolo(q.uid);
  }
  // Chi puo' essere chiamato: Piloti e Membri collegati, che non hanno gia' un equipaggio.
  libero(c, pid) { const u = c.user; return u.id !== pid && !ruoli.equip.has(u.id) && !this.eq.has(u.id) && ['pilota', 'membro'].includes(ruoli.di(u).role) && !this.cas.some((q) => q.puid === u.id); }
  // Un ruolo e' stato cambiato da un moderatore o dall'HOST: chi era in un equipaggio ne esce.
  ruoloCambiato(id, by) {
    if (ruoli.equip.has(id)) this._togli(id, '', 'crew_kick', by); const c = this.online().find((q) => q.user.id === id); if (this.eq.has(id) && (!c || ruoli.di(c.user).role !== 'pilota')) this._sciogli(id);
    this.inviti = this.inviti.filter((i) => i.to !== id && i.from !== id); if (c) { const d = ruoli.di(c.user); this.log('role', by.user, by.name, { of: c.name, role: d.role + (d.squad ? ':' + d.squad : '') }); if (!vola(c.user)) for (const q of this.cas) if (q.puid === id && q.st === 'ack') Object.assign(q, { st: 'auth', pilot: '', puid: 0, moved: false }); } this._fatto();
  }

  logSegno(k, u, nome, s, a) { this.log('sig_' + k, u, nome, { sidc: s.sidc, n: s.n, ...(s.uid !== u.id ? { of: s.by } : {}), ...a }); }
  parlato(u, nome, canale, ms) { if (!this.on || !u || ms < 300) return; const q = this._p(u, nome); q.tx++; q.txms += ms; q.ch[canale] = (q.ch[canale] || 0) + ms; this._tocca(); }

  /* ---- ogni secondo: chi e' caduto di linea ---- */
  tic() {
    const ora = Date.now(), on = this.online(), ids = new Set(on.map((c) => c.user.id)); let cambia = false;
    for (const c of on) for (const e of this.eq.values()) { if (e.pid === c.user.id && e.pn !== c.name) { e.pn = c.name; e.m.forEach((q) => this._segna(e, q)); cambia = true; } const q = e.m.find((z) => z.uid === c.user.id); if (q) q.n = c.name; }
    const n0 = this.inviti.length; this.inviti = this.inviti.filter((i) => ora - i.at < INVITO_MS && ids.has(i.from) && ids.has(i.to)); if (this.inviti.length !== n0) cambia = true;
    for (const e of this.eq.values()) {             // il Pilota e' caduto: il primo copilota prende i comandi, finche' non torna
      const c2 = e.m.find((q) => q.post === 'copilota' && ids.has(q.uid)), chi = (uid) => { const q = e.m.find((z) => z.uid === uid); if (q) { this._segna(e, q); this.ruolo(uid); } };
      if (ids.has(e.pid)) { e.manca = 0; if (e.cmd) { const v = e.cmd; e.cmd = 0; chi(v); this.log('fly_back', null, e.pn, {}); this.avvisa((u) => this.capoDi(u.id) === e.pid, { k: 'fly_back', by: e.pn }); cambia = true; } }
      else { if (!e.manca) e.manca = ora; if (e.cmd && !ids.has(e.cmd)) { const v = e.cmd; e.cmd = 0; chi(v); cambia = true; } if (!e.cmd && c2 && ora - e.manca > CADUTA_MS) { e.cmd = c2.uid; chi(c2.uid); this.log('fly', { id: c2.uid }, c2.n, { of: e.pn }); this.avvisa((u) => pilota(u) || comanda(u) || jtac(u), { k: 'fly', by: c2.n, of: e.pn }); cambia = true; } }
    }
    const vivo = (pid) => ids.has(pid) || (this.eq.get(pid) || { m: [] }).m.some((q) => q.post === 'copilota' && ids.has(q.uid));
    for (const c of this.cas) if (c.st === 'ack') { if (vivo(c.puid)) c.manca = 0; else if (!c.manca) c.manca = ora; else if (ora - c.manca > CADUTA_MS) { this.log('cas_lost', null, c.pilot, { cas: c.n }); Object.assign(c, { st: 'auth', pilot: '', puid: 0, manca: 0, moved: false }); this.avvisa((u) => comanda(u) || jtac(u) || pilota(u), { k: 'lost' }); cambia = true; } }
    if (this.on) {
      for (const c of on) { const q = this._p(c.user, c.name); q.via = 0; if (!q.da) { const u = q.io[q.io.length - 1], rip = q.rip && u && ora - this.start - u[1] < 180_000; q.da = ora; q.rip = false; if (rip) u[1] = 0; else { q.io.push([Math.max(0, ora - this.start), 0]); this.log('in', c.user, c.name); } } /* un riavvio del server non conta come uscita */ }
      for (const [id, q] of this.p) if (q.da && !ids.has(id)) { if (!q.via) q.via = ora; else if (ora - q.via > CADUTA_MS) { q.ms += q.via - q.da; q.da = 0; if (q.io.length) q.io[q.io.length - 1][1] = q.via - this.start; this.ev.push({ t: q.via - this.start, k: 'out', p: q.i, by: q.n }); q.via = 0; this._tocca(); } }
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
      return { ...o, n: c.n, sig: c.sig, sidc: c.sidc, q: c.q, kind: c.kind, dir: c.dir, near: c.near, note: c.note, by: c.by, ok: c.ok, pilot: c.pilot, at: c.at, mine: c.uid === u.id, mypil: !!c.puid && c.puid === this.capoDi(u.id), moved: !!c.moved };
    });
    const mio = this.eq.get(this.capoDi(u.id)), on = this.online(), id = (uid) => (on.find((c) => c.user.id === uid) || {}).id || 0;
    if (ruoli.di(u).role === 'pilota' || mio) v.crew = { lead: ruoli.di(u).role === 'pilota', pilot: mio ? mio.pn : '', cmd: !!(mio && mio.cmd === u.id), m: mio ? mio.m.map((q) => ({ id: id(q.uid), n: q.n, post: q.post, mine: q.uid === u.id })) : [] };
    if (v.crew && v.crew.lead) { v.crew.free = mio && mio.m.length >= EQUIPAGGIO ? [] : on.filter((c) => this.libero(c, u.id)).map((c) => ({ id: c.id, n: c.name, ...ruoli.di(c.user) })); const i = this.inviti.find((q) => q.from === u.id); if (i) v.crew.inv = { n: i.tn, post: i.post }; }
    const inv = this.inviti.find((q) => q.to === u.id); if (inv) v.invite = { by: inv.fn, post: inv.post };
    if (host(u) || u.role === 'admin' || u.role === 'mod') { v.roles = on.map((c) => ({ id: c.id, n: c.name, me: c.user.id === u.id, ...ruoli.di(c.user), full: (this.eq.get(c.user.id) || { m: [] }).m.length >= EQUIPAGGIO })); }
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
        this.avvisa((v) => (q.puid ? this.capoDi(v.id) === q.puid : pilota(v)), { k: 'moved', voice: true }); this.avvisa((v) => comanda(v) || jtac(v), { k: 'moved', cas: q.n });
      }
    } else if (q.st !== 'done') this._annulla(q, null, ''); else this.cas = this.cas.filter((z) => z !== q); }
    if (c) this._fatto();
  }
  _annulla(c, u, nome) {
    this.cas = this.cas.filter((q) => q !== c); this.log('cas_abort', u, nome, { cas: c.n, sidc: c.sidc, pilot: c.pilot });
    if (c.st === 'auth' || c.st === 'ack') this.avvisa((v) => (c.puid ? this.capoDi(v.id) === c.puid : pilota(v)), { k: 'abort', by: nome, voice: true });
    this.avvisa((v) => comanda(v) || jtac(v), { k: 'abort', by: nome });
  }

  /* ---- azioni: torna '' oppure il motivo ---- */
  fai(u, nome, m) {
    const C = comanda(u), J = jtac(u), P = vola(u), H = host(u), pid = this.capoDi(u.id), ora = Date.now(), a = m.act;
    if (a === 'start') {
      if (!chiudeMissione(u)) return 'role'; if (this.on) return 'bad'; this._zero(); this.on = true; this.start = ora; this.nome = testo(m.name, 48); for (const k of POSTI) Object.assign(this.posti[k], { manca: 0, offerta: false, passa: 0, ultimo: '' });
      this.log('start', u, nome); for (const c of this.online()) { const q = this._p(c.user, c.name); q.da = ora; q.io.push([0, 0]); } this.tic(); this.avvisa(() => true, { k: 'start', by: nome }); this._fatto(); this.chiudi(); return '';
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

    /* ---- equipaggio: il Pilota chiama, l'altro accetta ---- */
    if (typeof a === 'string' && a.startsWith('crew_')) {
      const post = POSTI_EQ.includes(m.post) ? m.post : 'copilota', on = this.online(), t = on.find((c) => c.id === Number(m.id)), io = on.find((c) => c.user.id === u.id), lead = ruoli.di(u).role === 'pilota', mio = this.eq.get(u.id);
      if (a === 'crew_yes' || a === 'crew_no') {
        const i = this.inviti.find((q) => q.to === u.id); if (!i) return 'gone'; this.inviti = this.inviti.filter((q) => q !== i); const p = on.find((c) => c.user.id === i.from);
        if (a === 'crew_no') { this.avvisa((v) => v.id === i.from, { k: 'crew_no', by: nome }); return this._fatto(); }
        if (!p || ruoli.di(p.user).role !== 'pilota' || !this.libero(io, i.from)) return this._fatto() || 'gone'; if ((this.eq.get(i.from) || { m: [] }).m.length >= EQUIPAGGIO) return this._fatto() || 'crewfull';
        this._entra(p, io, i.post); this.avvisa((v) => v.id === i.from, { k: 'crew_yes', by: nome, post: i.post }); return this._fatto();
      }
      if (a === 'crew_leave') { if (!ruoli.equip.has(u.id)) return 'gone'; this._togli(u.id, nome); this.avvisa((v) => v.id === pid, { k: 'crew_left', by: nome }); return this._fatto(); }
      if (a === 'crew_set') {                       // HOST e moderatori formano gli equipaggi anche senza invito
        if (!H && u.role !== 'admin' && u.role !== 'mod') return 'role'; const p = on.find((c) => c.id === Number(m.pilot)); if (!t || !p || ruoli.di(p.user).role !== 'pilota' || p === t) return 'gone';
        if (ruoli.equip.has(t.user.id)) this._togli(t.user.id, '', 'crew_kick', { user: u, name: nome }); if (!this.libero(t, p.user.id)) return this._fatto() || 'nocrew'; if ((this.eq.get(p.user.id) || { m: [] }).m.length >= EQUIPAGGIO) return this._fatto() || 'crewfull'; this._entra(p, t, post); return this._fatto();
      }
      if (!lead) return 'role';
      if (a === 'crew_inv') { if (!t || !this.libero(t, u.id)) return 'nocrew'; if (mio && mio.m.length >= EQUIPAGGIO) return 'crewfull'; if (this.inviti.some((i) => i.from === u.id || i.to === t.user.id)) return 'invited'; this.inviti.push({ from: u.id, fn: nome, to: t.user.id, tn: t.name, post, at: ora }); this.avvisa((v) => v.id === t.user.id, { k: 'crew_inv', by: nome, post }); return this._fatto(); }
      if (a === 'crew_cancel') { this.inviti = this.inviti.filter((i) => i.from !== u.id); return this._fatto(); }
      const q = mio && mio.m.find((z) => (t ? z.uid === t.user.id : z.n === m.n)); if (!q) return 'gone';
      if (a === 'crew_out') { this._togli(q.uid, '', 'crew_kick', { user: u, name: nome }); this.avvisa((v) => v.id === q.uid, { k: 'crew_kick', by: nome }); return this._fatto(); }
      if (a === 'crew_post') { q.post = post; this._segna(mio, q); this.log('crew_post', u, nome, { of: q.n, post }); this.ruolo(q.uid); return this._fatto(); }
      return 'bad';
    }
    if (a === 'role_set') {                         // solo i ruoli di gioco: account e password restano ai moderatori
      if (!H && u.role !== 'admin' && u.role !== 'mod') return 'role'; const t = this.online().find((c) => c.id === Number(m.id)); if (!t) return 'gone'; if (t.user.id === u.id && u.role !== 'admin' && u.role !== 'mod') return 'self';
      if (!ruoli.pulito(String(m.role || ''), String(m.squad || ''))) return 'squad'; this.daRuolo(u, nome, t.user.id, String(m.role || ''), String(m.squad || '')); return '';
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
      const c = this.cas.find((q) => q.id === String(m.id)); if (!c) return 'gone'; const segna = (k, x) => this.log(k, u, nome, { cas: c.n, sidc: c.sidc, ...(P && pid !== u.id ? { per: (this.eq.get(pid) || {}).pn } : {}), ...x }), noi = (v) => comanda(v) || jtac(v);
      if (a === 'cas_ok') { if (!C) return 'role'; if (c.st !== 'req') return 'gone'; c.st = 'auth'; c.ok = nome; segna('cas_ok', { of: c.by }); this.avvisa((v) => pilota(v) || v.id === c.uid, { k: 'cas_auth', by: nome }); return this._fatto(); }
      if (a === 'cas_no') { if (!C) return 'role'; if (c.st !== 'req') return 'gone'; this.cas = this.cas.filter((q) => q !== c); segna('cas_no', { of: c.by, why: testo(m.why, 80) }); this.avvisa((v) => v.id === c.uid, { k: 'cas_no', by: nome, why: testo(m.why, 80) }); return this._fatto(); }
      if (a === 'cas_ack') { if (!P) return 'role'; if (c.st !== 'auth') return 'gone'; if (this.cas.some((q) => q.puid === pid && q.st === 'ack')) return 'busy'; Object.assign(c, { st: 'ack', pilot: (this.eq.get(pid) || { pn: nome }).pn, puid: pid, manca: 0, moved: false }); segna('cas_ack'); this.avvisa(noi, { k: 'cas_ack', by: nome }); return this._fatto(); }
      if (a === 'cas_cant') { if (!P) return 'role'; if (c.st !== 'auth' && !(c.st === 'ack' && c.puid === pid)) return 'gone'; if (c.st === 'ack') Object.assign(c, { st: 'auth', pilot: '', puid: 0, moved: false }); segna('cas_cant', { why: testo(m.why, 80) }); this.avvisa(noi, { k: 'cas_cant', by: nome, why: testo(m.why, 80) }); return this._fatto(); }
      if (a === 'cas_pos') { if (c.st !== 'ack' || !c.moved) return 'gone'; if (!P || c.puid !== pid) return 'role'; c.moved = false; segna('cas_pos'); this.avvisa(noi, { k: 'cas_pos', by: nome }); return this._fatto(); }
      if (a === 'cas_done') { if (c.st !== 'ack') return 'gone'; if (!P || c.puid !== pid) return 'role'; if (c.moved) return 'moved'; c.st = 'done'; c.crew = this._chi(pid); segna('cas_done', c.crew.length ? { crew: c.crew } : {}); this.avvisa(noi, { k: 'cas_done', by: nome }); return this._fatto(); }
      if (a === 'cas_res') { if (!C && !J) return 'role'; if (c.st !== 'done') return 'gone'; if (!Object.hasOwn(ESITI, m.res)) return 'bad'; this.cas = this.cas.filter((q) => q !== c); this.segnali.colpito(c.sig, ESITI[m.res]); segna('cas_res', { res: m.res, pilot: c.pilot, ...((c.crew || []).length ? { crew: c.crew } : {}) }); this.avvisa((v) => noi(v) || pilota(v), { k: 'cas_res', by: nome, res: m.res }); return this._fatto(); }
      if (a === 'cas_abort') { if (!C && !J) return 'role'; if (c.st === 'done') return 'gone'; this._annulla(c, u, nome); return this._fatto(); }
    }
    return 'bad';
  }

  _fine(u, nome) {
    const ora = Date.now(); this.log('end', u, nome); for (const q of this.p.values()) if (q.da) { q.ms += (q.via || ora) - q.da; q.da = 0; if (q.io.length) q.io[q.io.length - 1][1] = q.via ? q.via - this.start : -1; }
    const r = { id: crypto.randomUUID(), name: this.nome, start: this.start, end: ora, people: [...this.p.values()].map(({ i, n, r: ro, tx, txms, ch, ms, io }) => ({ i, n, r: ro, tx, txms, ch, ms, io })), ev: [...this.ev].sort((x, y) => x.t - y.t) };
    this.rapporti = [r, ...this.rapporti].slice(0, TIENI); for (const k of POSTI) { this._lascia(k); Object.assign(this.posti[k], { offerta: false, passa: 0, manca: 0, ultimo: '' }); }
    for (const pid of [...this.eq.keys()]) this._sciogli(pid); this.inviti = [];
    this.cas = []; this.sit = {}; this._zero(); this.segnali.svuota();                 // la pagina torna pulita; ruoli, account e canali restano
    this.salva('reports', JSON.stringify(this.rapporti)).catch((e) => console.error('report save failed:', e.message)); this.avvisa(() => true, { k: 'end', by: nome, id: r.id }); this._fatto(); this.chiudi(); return '';
  }
  rapporto(id) { return this.rapporti.find((r) => r.id === id) || null; }
}
module.exports = { Missione };
