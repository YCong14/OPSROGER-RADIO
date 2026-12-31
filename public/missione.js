// OPSROGER Radio: la missione nella pagina. Orologio, vice, rapporti delle squadre, supporto aereo e resoconto.
// Decide tutto il server (lib/missione.js): qui si mostra e si chiede.
window.MISSIONE = (O) => {
  const { el, send, toast, ask, $ } = O, it = document.documentElement.lang === 'it', L = (a, b) => (it ? a : b);
  const SQ = { ROSSO: ['#ef4444', 'Rossa', 'Red'], ARANCIONE: ['#ff7a1a', 'Arancione', 'Orange'], BLU: ['#4f8ff7', 'Blu', 'Blue'], VERDE: ['#22c55e', 'Verde', 'Green'], GIALLO: ['#facc15', 'Gialla', 'Yellow'] }, CAN = { COMANDO: 'COMMAND', CAPISQUADRA: 'SQUAD LEADERS', ROSSO: 'RED', ARANCIONE: 'ORANGE', BLU: 'BLUE', VERDE: 'GREEN', GIALLO: 'YELLOW', ARIA: 'AIR', 'CHIAMATA GENERALE': 'ALL CALL', 'SALA BRIEFING': 'BRIEFING ROOM' };
  const RUO = { host: ['HOST', 'HOST'], comando: ['Comando', 'Command'], capo: ['Caposquadra', 'Squad leader'], jtac: ['JTAC', 'JTAC'], pilota: ['Pilota', 'Pilot'], membro: ['Membro', 'Member'], vhost: ['Vice HOST', 'Deputy HOST'], vcom: ['Vice Comando', 'Deputy Command'], vcapo: ['Vice caposquadra', 'Deputy squad leader'] };
  const canale = (c) => (it ? c : CAN[c] || c), ruolo = (r) => { const [a, b] = String(r).split(':'), q = RUO[a] || [a, a]; return q[it ? 0 : 1] + (b ? ' ' + canale(b) : ''); };
  const raw = (e) => { e.dataset.noi18n = ''; return e; }, due = (n) => String(n).padStart(2, '0'), dur = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600); return due(h) + ':' + due(Math.floor(s / 60) % 60) + ':' + due(s % 60); }, corto = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return s < 60 ? s + ' s' : Math.floor(s / 60) + ' min' + (s % 60 && s < 600 ? ' ' + (s % 60) + ' s' : ''); };
  let M = null, skew = 0, voceF = null;
  const now = () => Date.now() + skew, manda = (act, x) => send({ type: 'mis', act, ...x });
  const btn = (t, f, c = 'ghost') => { const b = el('button', c, t); b.type = 'button'; b.onclick = f; return b; };

  /* ---- la voce da cabina ---- */
  const FEM = /zira|aria|jenny|samantha|susan|hazel|sonia|libby|female|karen|moira|tessa|victoria|allison|ava|joanna|salli|michelle|ana\b|google us english|google uk english female/i;
  // Prima una voce femminile inglese, poi una femminile di un'altra lingua (sa comunque dire "Abort"), poi quella che c'e'.
  const FEM2 = /elsa|isabella|cosimo-no|huihui|yaoyao|xiaoxiao|hanhan|hortense|denise|hedda|katja|helena|laura|maria|heami|haruka|ayumi|paulina|alice|federica|paola|google italiano/i;
  const scegliVoce = () => { try { const v = speechSynthesis.getVoices(), en = v.filter((q) => /^en/i.test(q.lang)); voceF = en.find((q) => FEM.test(q.name) && q.localService) || en.find((q) => FEM.test(q.name)) || v.find((q) => FEM2.test(q.name)) || en[0] || v[0] || null; } catch {} };
  if (window.speechSynthesis) { scegliVoce(); try { speechSynthesis.addEventListener('voiceschanged', scegliVoce); } catch {} }
  function abort() {
    allarme(); if (O.deaf()) return; 
    if (O.abortFile()) { setTimeout(() => new Audio('/abort.mp3').play().catch(voce), 900); return; }          // la registrazione della squadra, se c'e'
    voce();
  }
  function allarme() { const T = O.tone; if (!O.deaf() && T) for (let i = 0; i < 2; i++) { T(1150, 0.16, 0.2, i * 0.42, 'square'); T(780, 0.16, 0.2, 0.19 + i * 0.42, 'square'); } }
  let ultimo = 0; function spostato() { if (O.deaf() || Date.now() - ultimo < 4000) return; ultimo = Date.now(); allarme(); voce('Target moved! Retarget!'); }      // piu' spostamenti di fila: una voce sola
  function voce(frase) {
    const dire = typeof frase === 'string' ? frase : 'Abort! Abort!';
    if (!window.speechSynthesis) return; try { speechSynthesis.cancel(); if (!voceF) scegliVoce(); for (let i = 0; i < 2; i++) { const u = new SpeechSynthesisUtterance(dire); if (voceF) u.voice = voceF; Object.assign(u, { lang: voceF ? voceF.lang : 'en-US', rate: 1.05, pitch: 0.95, volume: 1 }); setTimeout(() => speechSynthesis.speak(u), 900 + i * 100); } } catch {}
  }

  /* ---- barra ---- */
  const bar = raw(el('div', 'hidden')); bar.id = 'misBar'; bar.setAttribute('aria-label', L('Missione', 'Mission')); const avv = raw(el('div')); avv.id = 'misAvv'; avv.setAttribute('role', 'alert'); document.querySelector('.strips').append(bar, avv);
  const orologio = el('b', 'misT', '00:00:00'); orologio.title = L('Tempo dall’inizio della missione', 'Time since the mission started'); setInterval(() => { if (M && M.on) { const t = dur(now() - M.start); if (orologio.textContent !== t) orologio.textContent = t; } }, 250);
  const rossi = (s) => (s && s.at ? Math.max(s.men, s.hurt, s.ammo) : 0);
  // Mai ridisegnare sotto il dito: il clic andrebbe perso. Si aspetta che il pulsante venga lasciato.
  let premuto = 0, dopo = null; const poi = (f) => { if (premuto && Date.now() - premuto < 2000) (dopo = dopo || new Set()).add(f); else f(); };
  addEventListener('pointerdown', () => { premuto = Date.now(); }, true); ['pointerup', 'pointercancel'].forEach((t) => addEventListener(t, () => { setTimeout(() => { premuto = 0; const d = dopo; dopo = null; if (d) d.forEach((f) => f()); }, 30); }, true));
  let barF = ''; const firmaBar = () => (!M || !O.me() ? '' : JSON.stringify([M.on, M.start, M.name, M.end, M.host, M.cmd, M.opts, M.acts, M.offer, M.back, M.hand, M.handing, M.mysquad, M.reps.length, M.cmd ? Object.values(M.sit || {}).map(rossi) : M.sit]));
  function barra() {
    const f = firmaBar(); if (f === barF && f) return; barF = f;
    bar.textContent = ''; avv.textContent = ''; if (!M || !O.me()) { bar.classList.add('hidden'); return; }
    const puoi = M.end, reps = M.reps.length; if (!M.on && !puoi && !reps) { bar.classList.add('hidden'); return; } bar.classList.remove('hidden'); bar.classList.toggle('on', M.on);
    if (M.on) { bar.append(orologio); if (M.name) bar.append(el('span', 'misN', M.name)); M.acts.forEach((a) => bar.append(el('span', 'misV', `${a.by} · ${ruolo(a.post)}`))); } else bar.append(el('span', 'misN', puoi ? L('Missione non iniziata', 'Mission not started') : L('Ultima missione conclusa', 'Last mission ended')));
    bar.append(el('span', 'misS'));
    if (M.mysquad) { const s = M.sit[M.mysquad]; bar.append(btn(L('Rapporto squadra', 'Squad report'), apriRapporto, 'ghost' + (s && s.ask ? ' ora' : ''))); }
    if (M.cmd && M.opts.sit) { const l = Object.values(M.sit || {}), b = btn(L('Squadre', 'Squads'), apriSquadre); if (l.some((s) => rossi(s) === 2)) b.append(el('i', 'pal r')); else if (l.some((s) => rossi(s) === 1)) b.append(el('i', 'pal g')); bar.append(b); }
    if (reps) bar.append(btn(L('Resoconti', 'Reports'), apriResoconti));
    if (M.host) bar.append(btn(L('Opzioni', 'Options'), apriOpzioni));
    if (M.hand) bar.append(btn(L('Passa il comando', 'Hand over'), async () => { if (await ask({ title: L('Passare il comando al vice?', 'Hand over to your deputy?'), text: L('Il vice deve confermare. Puoi riprenderti il posto quando vuoi.', 'Your deputy has to confirm. You can take it back any time.'), ok: L('Passa il comando', 'Hand over') })) manda('vice_hand'); }));
    if (puoi) bar.append(M.on ? btn(L('Fine missione', 'End mission'), fine, 'ghost fin') : btn(L('Inizio missione', 'Start mission'), inizio, 'ghost pri'));
    const riga = (t, ...b) => { const d = el('div', 'misA'); d.append(el('span', '', t), ...b); avv.append(d); };
    if (M.offer) riga(L(`${M.offer.of || 'Il titolare'} non c’è. Ricevi l’incarico: ${ruolo(M.offer.post)}.`, `${M.offer.of || 'The holder'} is not available. You receive the post: ${ruolo(M.offer.post)}.`), btn(L('Confermo, prendo il comando', 'Confirm, I take command'), () => manda('vice_ok'), 'btnO'));
    if (M.back) riga(L(`${M.back.by} sta facendo le tue veci.`, `${M.back.by} is standing in for you.`), btn(L('Riprendo il posto', 'Take it back'), () => manda('vice_back'), 'btnO'));
    if (M.handing) riga(L('Aspetto la conferma del vice…', 'Waiting for your deputy to confirm…'), btn(L('Annulla', 'Cancel'), () => manda('vice_keep'), 'btnO'));
    const mio = M.mysquad && M.sit[M.mysquad]; if (mio && mio.ask) riga(L('Il Comando chiede il rapporto della tua squadra.', 'Command asks for your squad report.'), btn(L('Rispondi', 'Answer'), apriRapporto, 'btnO'));
  }
  async function inizio() { const n = await ask({ title: L('Inizio missione', 'Start mission'), text: L('L’orologio parte per tutti e il resoconto comincia a registrare. Il nome è facoltativo.', 'The clock starts for everyone and the report starts recording. The name is optional.'), ok: L('Inizia', 'Start'), input: '' }); if (n !== null) manda('start', { name: n }); }
  async function fine() {
    if (!await ask({ title: L('Finire la missione?', 'End the mission?'), text: L('Il resoconto viene creato e resta disponibile a tutti.', 'The report is created and stays available to everyone.'), ok: L('Sì, è finita', 'Yes, it is over'), danger: true })) return;
    if (await ask({ title: L('Seconda conferma', 'Second confirmation'), text: L('Si cancellano simboli, attacchi aerei, rapporti e orologio. Ruoli e account restano. Non si può annullare.', 'Symbols, air strikes, squad reports and the clock are cleared. Roles and accounts stay. This cannot be undone.'), ok: L('Termina e azzera', 'End and reset'), danger: true })) manda('end', { sure: 2 });
  }

  /* ---- finestra ---- */
  const mod = raw(el('div', 'modal hidden')), foglio = el('div', 'sheet'); mod.id = 'misMod'; foglio.setAttribute('role', 'dialog'); foglio.setAttribute('aria-modal', 'true'); mod.append(foglio); document.body.append(mod); let vista = '', prima = null;
  const chiudi = () => { if (mod.classList.contains('hidden')) return; mod.classList.add('hidden'); vista = ''; if (prima && prima.isConnected) prima.focus({ focusVisible: false }); };
  mod.addEventListener('pointerdown', (e) => { if (e.target === mod) chiudi(); });
  addEventListener('keydown', (e) => { if (mod.classList.contains('hidden') || !$('askModal').classList.contains('hidden')) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); chiudi(); } else if (e.key === 'Tab') { const f = [...foglio.querySelectorAll('button,input,summary')], i = f.indexOf(document.activeElement); if (f.length) { e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } } }, true);
  function apri(v, titolo, corpo, largo) { if (!vista) prima = document.activeElement; vista = v; foglio.textContent = ''; foglio.classList.toggle('largo', !!largo); foglio.setAttribute('aria-label', titolo); const h = el('div', 'sheet-h'), x = btn('✕', chiudi, 'icb'); x.setAttribute('aria-label', L('Chiudi', 'Close')); h.append(el('b', '', titolo), x); const b = el('div', 'sheet-b'); b.append(...corpo); foglio.append(h, b); mod.classList.remove('hidden'); x.focus({ focusVisible: false }); }

  /* ---- rapporto del caposquadra ---- */
  const VOCI = [['men', L('Uomini', 'Troops'), [L('Al completo', 'Full'), L('Ridotti', 'Reduced'), L('Pochissimi', 'Very few')]], ['hurt', L('Feriti', 'Wounded'), [L('Nessuno', 'None'), L('Qualcuno', 'Some'), L('Serve soccorso', 'Need medevac')]], ['ammo', L('Munizioni', 'Ammo'), [L('Buone', 'Good'), L('Metà', 'Half'), L('Quasi finite', 'Nearly out')]]], COL = ['liv0', 'liv1', 'liv2'];
  function apriRapporto() {
    const s = M.sit[M.mysquad] || {}, d = { men: s.men || 0, hurt: s.hurt || 0, ammo: s.ammo || 0 }, c = [];
    VOCI.forEach(([k, t, l]) => { const g = el('div', 'sem'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', t); l.forEach((q, i) => { const b = btn(q, () => { d[k] = i; [...g.children].forEach((x, j) => { x.classList.toggle('on', j === i); x.setAttribute('aria-pressed', j === i); }); }, COL[i] + (d[k] === i ? ' on' : '')); b.setAttribute('aria-pressed', d[k] === i); g.append(b); }); c.push(el('h3', '', t), g); });
    const n = el('input'); n.type = 'text'; n.maxLength = 80; n.placeholder = L('Nota (facoltativa)', 'Note (optional)'); n.setAttribute('aria-label', n.placeholder); n.value = ''; c.push(n, btn(L('Invia al Comando', 'Send to Command'), () => { manda('sit', { ...d, note: n.value }); toast(L('Rapporto inviato al Comando.', 'Report sent to Command.'), 'info'); chiudi(); }, 'btn')); apri('rap', L('Rapporto squadra ', 'Squad report ') + canale(M.mysquad), c);
  }
  function corpoSquadre() {
    const c = [btn(L('Chiedi il rapporto a tutte', 'Ask every squad'), () => { manda('sit_ask', {}); toast(L('Richiesta inviata ai capisquadra.', 'Request sent to the squad leaders.'), 'info'); })];
    for (const k of Object.keys(SQ)) {
      const s = (M.sit || {})[k], r = el('div', 'sqr'), h = el('div', 'sqh'), i = el('i'); i.style.background = SQ[k][0]; h.append(i, el('b', '', canale(k)), el('small', '', !s || !s.at ? (s && s.ask ? L('richiesto, in attesa', 'requested, waiting') : L('nessun rapporto', 'no report yet')) : `${s.by} · ${Math.floor((now() - s.at) / 60000) < 1 ? L('adesso', 'just now') : Math.floor((now() - s.at) / 60000) + L(' min fa', ' min ago')}${s.ask ? L(' · richiesto', ' · requested') : ''}`), btn(L('Chiedi', 'Ask'), () => manda('sit_ask', { squad: k }), 'mini')); r.append(h);
      if (s && s.at) { const g = el('div', 'sqv'); VOCI.forEach(([q, t, l]) => { const v = el('span', COL[s[q]]); v.append(el('small', '', t), el('b', '', l[s[q]])); g.append(v); }); r.append(g); if (s.note) r.append(el('p', '', s.note)); } c.push(r);
    } return c;
  }
  const apriSquadre = () => apri('sq', L('Stato delle squadre', 'Squad status'), corpoSquadre());
  function apriOpzioni() {
    const riga = (k, t, d) => { const l = el('label', 'chk'), i = el('input'), s = el('span'); i.type = 'checkbox'; i.checked = M.opts[k]; i.onchange = () => manda('opts', { [k]: i.checked }); s.append(el('b', '', t), el('small', '', d)); l.append(s, i); return l; };
    const voci = el('div', 'repB'); voci.append(btn(L('Ascolta “Abort”', 'Play “Abort”'), abort), btn(L('Ascolta “Target moved”', 'Play “Target moved”'), () => { ultimo = 0; spostato(); }));
    apri('op', L('Opzioni della missione', 'Mission options'), [riga('cas', L('Supporto aereo (CAS)', 'Air support (CAS)'), L('Il JTAC chiede, il Comando autorizza, il Pilota attacca.', 'The JTAC asks, Command authorises, the Pilot attacks.')), riga('sit', L('Rapporti delle squadre', 'Squad reports'), L('I capisquadra dicono uomini, feriti e munizioni.', 'Squad leaders report troops, wounded and ammo.')), voci]);
  }

  /* ---- resoconto ---- */
  const SIM = { 10121100: ['Fanteria', 'Infantry'], 10121102: ['Fanteria meccanizzata', 'Mech infantry'], 10121700: ['Forze speciali', 'Special forces'], 10121500: ['Cecchino', 'Sniper'], 10121300: ['Ricognitori', 'Recon'], 10161300: ['Medico', 'Medic'], 10120400: ['Anticarro', 'Anti-tank'], 10130800: ['Mortaio', 'Mortar'], 15110200: ['Mitragliatrice', 'Machine gun'], 10130100: ['Contraerea', 'Anti-air team'], 10140700: ['Genio', 'Engineers'], 10140800: ['Artificieri', 'Bomb disposal'], 10130300: ['Artiglieria', 'Artillery'], 10141200: ['Polizia militare', 'Military police'], 10160200: ['Rifornimenti', 'Supply'], 15120200: ['Carro armato', 'Tank'], 15120101: ['IFV', 'IFV'], 15120103: ['APC', 'APC'], 15120110: ['Blindato leggero', 'Armored car'], 15140601: ['Camion', 'Truck'], 15160201: ['Pickup', 'Pickup'], 15160100: ['Auto', 'Car'], 15140200: ['Ambulanza', 'Ambulance'], 15111100: ['Missili antiaerei', 'Anti-air missiles'], 15110900: ['Obice', 'Howitzer'], 15111600: ['Artiglieria razzi', 'Rocket artillery'], 15220300: ['Radar', 'Radar'], '01110200': ['Elicottero', 'Helicopter'], '01110104': ['Caccia', 'Fighter'], '01110102': ['Aereo d’attacco', 'Attack plane'], '01110107': ['Aereo cargo', 'Cargo plane'], '01110300': ['Drone', 'Drone'], 30120500: ['Motovedetta', 'Patrol boat'], 30120801: ['Gommone', 'RHIB'], 30120308: ['Mezzo da sbarco', 'Landing craft'], 20120802: ['Base', 'Base'], 20120702: ['Ospedale', 'Hospital'], 20110300: ['Deposito munizioni', 'Ammo cache'], 20112000: ['Magazzino', 'Warehouse'], 40110300: ['IED', 'IED'], 15210100: ['Mina', 'Mine'], 40110600: ['Esplosione', 'Explosion'] };
  const sim = (e) => { const s = e.sidc || '', q = SIM[s.slice(4, 6) + s.slice(10, 16)] || ['Simbolo', 'Symbol'], a = { 3: L('amico', 'friendly'), 4: L('neutrale', 'neutral'), 1: L('ignoto', 'unknown') }[s[3]]; return q[it ? 0 : 1] + (e.n > 1 ? ' ×' + e.n : '') + (a ? ` (${a})` : ''); };
  const MOT = { 'Not confirmed': 'non confermato', 'Wrong position': 'posizione sbagliata', 'Already reported': 'già segnalato', 'Friendlies too close': 'amici troppo vicini', 'Not needed now': 'non serve ora', 'No aircraft': 'nessun velivolo', 'No ammunition': 'senza munizioni', 'Low fuel': 'poco carburante', 'Too much anti-air': 'troppa contraerea', Busy: 'occupato' }, why = (w) => (w ? ': ' + (it ? MOT[w] || w : w.toLowerCase()) : '');
  const ESI = { destroyed: ['distrutto', 'destroyed'], damaged: ['danneggiato', 'damaged'], missed: ['mancato', 'missed'] }, esi = (r) => (ESI[r] || [r, r])[it ? 0 : 1], COLN = [L('verde', 'green'), L('giallo', 'yellow'), L('rosso', 'red')];
  // Che cosa e' successo, senza il nome di chi l'ha fatto
  function fatto(e) {
    const di = e.of ? L(` di ${e.of}`, ` by ${e.of}`) : '', cas = 'CAS ' + e.cas;
    switch (e.k) {
      case 'start': return L('inizia la missione', 'starts the mission'); case 'end': return L('chiude la missione', 'ends the mission'); case 'in': return L('si collega', 'connects'); case 'out': return L('si scollega', 'disconnects');
      case 'opt': return `${e.val ? L('attiva', 'turns on') : L('disattiva', 'turns off')} ${e.opt === 'cas' ? L('il supporto aereo', 'air support') : L('i rapporti delle squadre', 'squad reports')}`;
      case 'sig_rep': return L('segnala: ', 'reports: ') + sim(e); case 'sig_upd': return L('aggiorna una segnalazione: ', 'updates a report: ') + sim(e); case 'sig_sat': return L('mette dal satellite: ', 'places from satellite: ') + sim(e); case 'sig_ok': return L(`conferma la segnalazione${di}: `, `confirms the report${di}: `) + sim(e); case 'sig_no': return L(`rifiuta la segnalazione${di}: `, `rejects the report${di}: `) + sim(e) + (e.why ? ` (${why(e.why).slice(2)})` : '');
      case 'sig_move': return L('sposta: ', 'moves: ') + sim(e); case 'sig_down': return L('segna abbattuto: ', 'marks destroyed: ') + sim(e); case 'sig_del': return L('toglie dalla mappa: ', 'removes from the map: ') + sim(e);
      case 'cas_req': return L(`chiede ${cas} su `, `requests ${cas} on `) + sim(e) + (e.near ? L(' (amici vicini)', ' (friendlies nearby)') : ''); case 'cas_ok': return L(`autorizza ${cas}`, `authorises ${cas}`); case 'cas_no': return L(`nega ${cas}`, `denies ${cas}`) + why(e.why); case 'cas_ack': return L(`riceve ${cas} e parte`, `copies ${cas} and is on the way`); case 'cas_cant': return L(`non può fare ${cas}`, `is unable for ${cas}`) + why(e.why); case 'cas_lost': return L(`cade di linea durante ${cas}`, `drops out during ${cas}`); case 'cas_move': return L(`Il bersaglio di ${cas} si è spostato`, `The target of ${cas} moved`) + (e.pilot ? L(` (pilota avvisato: ${e.pilot})`, ` (pilot warned: ${e.pilot})`) : ''); case 'cas_pos': return L(`riceve la nuova posizione di ${cas}`, `copies the new position of ${cas}`); case 'cas_done': return L(`esegue l’attacco ${cas}`, `carries out ${cas}`);
      case 'cas_res': return L(`riferisce ${cas}: bersaglio ${esi(e.res)}`, `reports ${cas}: target ${esi(e.res)}`) + (e.pilot ? L(` (pilota ${e.pilot})`, ` (pilot ${e.pilot})`) : ''); case 'cas_abort': return L(`annulla ${cas}: ABORT`, `aborts ${cas}`);
      case 'sit': return L(`rapporto ${canale(e.squad)}: uomini ${COLN[e.men]}, feriti ${COLN[e.hurt]}, munizioni ${COLN[e.ammo]}`, `${canale(e.squad)} report: troops ${COLN[e.men]}, wounded ${COLN[e.hurt]}, ammo ${COLN[e.ammo]}`) + (e.note ? ` – ${e.note}` : ''); case 'sit_ask': return e.squad ? L(`chiede il rapporto a ${canale(e.squad)}`, `asks ${canale(e.squad)} for a report`) : L('chiede il rapporto a tutte le squadre', 'asks every squad for a report');
      case 'vice_drop': return L(`non è più collegato: incarico ${ruolo(e.post)} offerto al vice`, `is no longer connected: ${ruolo(e.post)} offered to the deputy`); case 'vice_hand': return L(`passa l’incarico ${ruolo(e.post)} al vice`, `hands ${ruolo(e.post)} to the deputy`); case 'vice_ok': return L(`conferma e prende il posto di ${e.of || 'titolare'}: ${ruolo(e.post)}`, `confirms and stands in for ${e.of || 'the holder'}: ${ruolo(e.post)}`); case 'vice_back': return L(`riprende il posto: ${ruolo(e.post)}`, `takes the post back: ${ruolo(e.post)}`);
      default: return e.k;
    }
  }
  const frase = (e) => (e.by ? e.by + ' ' : e.k === 'cas_abort' ? L('Il sistema ', 'The system ') : '') + fatto(e), data = (t) => new Date(t).toLocaleString(it ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const conta = (r, k, f = () => true) => r.ev.filter((e) => e.k === k && f(e)).length;
  function numeri(r) { return [[L('Partecipanti', 'Participants'), r.people.length], [L('Segnalazioni', 'Reports'), conta(r, 'sig_rep')], [L('Confermate', 'Confirmed'), conta(r, 'sig_ok')], [L('Rifiutate', 'Rejected'), conta(r, 'sig_no')], [L('CAS chiesti', 'CAS requested'), conta(r, 'cas_req')], [L('Bersagli colpiti', 'Targets hit'), conta(r, 'cas_res', (e) => e.res !== 'missed')], [L('CAS annullati', 'CAS aborted'), conta(r, 'cas_abort')], [L('Cambi al comando', 'Command changes'), conta(r, 'vice_ok')]]; }
  function persona(r, p) {
    const m = r.ev.filter((e) => e.p === p.i), n = (k, f) => m.filter((e) => e.k === k && (!f || f(e))).length, l = [], ag = (q, a, b) => { if (q) l.push(L(a, b).replace('#', q)); };
    ag(n('sig_rep') + n('sig_upd'), 'segnalazioni: #', 'reports: #'); const okk = r.ev.filter((e) => e.k === 'sig_ok' && e.of === p.n).length; ag(okk, 'confermate: #', 'confirmed: #'); ag(n('sig_sat'), 'simboli dal satellite: #', 'satellite symbols: #'); ag(n('sig_ok'), 'conferme date: #', 'confirmations given: #'); ag(n('sig_no'), 'rifiuti: #', 'rejections: #'); ag(n('cas_req'), 'CAS chiesti: #', 'CAS requested: #'); ag(n('cas_ok'), 'CAS autorizzati: #', 'CAS authorised: #'); ag(n('cas_done'), 'attacchi eseguiti: #', 'strikes flown: #'); const col = r.ev.filter((e) => e.k === 'cas_res' && e.pilot === p.n && e.res !== 'missed').length; ag(col, 'bersagli colpiti: #', 'targets hit: #'); ag(n('cas_abort'), 'CAS annullati: #', 'CAS aborted: #'); ag(n('sit'), 'rapporti squadra: #', 'squad reports: #'); ag(n('vice_ok'), 'comando preso: #', 'took command: #');
    const ch = Object.entries(p.ch || {}).sort((a, b) => b[1] - a[1])[0], radio = p.tx ? L(`radio: ${p.tx} ${p.tx === 1 ? 'volta' : 'volte'}, ${corto(p.txms)}`, `radio: ${p.tx} ${p.tx === 1 ? 'time' : 'times'}, ${corto(p.txms)}`) + (ch ? L(`, soprattutto su ${canale(ch[0])}`, `, mostly on ${canale(ch[0])}`) : '') : L('radio mai usata', 'never used the radio');
    return { ruoli: p.r.map(ruolo).join(', ') || L('senza ruolo', 'no role'), tempo: corto(p.ms), azioni: l, radio, ev: m };
  }
  function testoIntero(r) {
    const o = [`${L('RESOCONTO MISSIONE', 'MISSION REPORT')}${r.name ? ': ' + r.name : ''}`, `${data(r.start)} · ${L('durata', 'duration')} ${dur(r.end - r.start)}`, '', L('IN BREVE', 'SUMMARY')]; numeri(r).forEach(([t, n]) => o.push(`- ${t}: ${n}`)); o.push('', L('PARTECIPANTI', 'PARTICIPANTS'));
    r.people.forEach((p) => { const q = persona(r, p); o.push('', `${p.n} – ${q.ruoli}`, `  ${L('Presente', 'Present')} ${q.tempo} · ${q.radio}`); o.push(q.azioni.length ? '  ' + q.azioni.join(' · ') : '  ' + L('Nessuna azione sulla mappa', 'No actions on the map')); q.ev.forEach((e) => o.push(`    ${dur(e.t)}  ${fatto(e)}`)); });
    o.push('', L('CRONOLOGIA', 'TIMELINE')); r.ev.forEach((e) => o.push(`${dur(e.t)}  ${frase(e)}`)); o.push('', L('Evento di gioco · Blackhawk Rescue Mission 5 (Roblox) · OPSROGER', 'Game event · Blackhawk Rescue Mission 5 (Roblox) · OPSROGER')); return o.join('\n');
  }
  function perDiscord(r) { // messaggi da meno di 2000 caratteri
    const es = (s) => String(s).replace(/([*_~`|>])/g, '\\$1'), o = [`**${L('RESOCONTO', 'REPORT')}${r.name ? ': ' + es(r.name) : ''}**`, `<t:${Math.floor(r.start / 1000)}:f> · ${L('durata', 'duration')} ${dur(r.end - r.start)}`, numeri(r).filter(([, n]) => n).map(([t, n]) => `${t}: **${n}**`).join(' · '), '', `**${L('Partecipanti', 'Participants')}**`];
    r.people.forEach((p) => { const q = persona(r, p); o.push(`- **${es(p.n)}** (${q.ruoli}): ${[...q.azioni, q.radio].join(', ')}`); }); const TOP = ['cas_req', 'cas_ok', 'cas_no', 'cas_res', 'cas_abort', 'cas_move', 'vice_ok', 'vice_back', 'sig_ok', 'start', 'end'], t = r.ev.filter((e) => TOP.includes(e.k)); o.push('', `**${L('Momenti principali', 'Key moments')}**`); t.forEach((e) => o.push(`\`${dur(e.t)}\` ${es(frase(e))}`));
    const m = ['']; o.forEach((l) => { const q = m[m.length - 1]; if ((q + '\n' + l).length > 1900) m.push(l.slice(0, 1900)); else m[m.length - 1] = q ? q + '\n' + l : l; }); return m;
  }
  function mostra(r) {
    const c = []; c.push(el('p', 'repD', `${data(r.start)} · ${L('durata', 'duration')} ${dur(r.end - r.start)}`)); const az = el('div', 'repB'), parti = perDiscord(r);
    parti.forEach((t, i) => az.append(btn(L('Copia per Discord', 'Copy for Discord') + (parti.length > 1 ? ` ${i + 1}/${parti.length}` : ''), async () => { try { await navigator.clipboard.writeText(t); toast(L('Copiato: incollalo su Discord.', 'Copied: paste it in Discord.'), 'info'); } catch { toast(L('Il browser non permette di copiare. Scarica il file.', 'The browser does not allow copying. Download the file.')); } }, 'ghost pri')));
    az.append(btn(L('Scarica completo', 'Download full report'), () => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob(['\ufeff' + testoIntero(r)], { type: 'text/plain;charset=utf-8' })); a.href = u; a.download = `OPSROGER-${L('resoconto', 'report')}-${new Date(r.start).toISOString().slice(0, 10)}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); })); c.push(az);
    const g = el('div', 'repN'); numeri(r).forEach(([t, n]) => { const d = el('div'); d.append(el('b', '', n), el('small', '', t)); g.append(d); }); c.push(g, el('h3', '', L('Partecipanti', 'Participants')));
    r.people.forEach((p) => { const q = persona(r, p), d = el('details', 'repP'), s = el('summary'), t = el('span'); t.append(el('b', '', p.n), el('small', '', q.ruoli)); s.append(t, el('small', '', q.tempo)); d.append(s, el('p', '', [...q.azioni, q.radio].join(' · '))); if (q.ev.length) { const l = el('ul'); q.ev.forEach((e) => { const i = el('li'); i.append(el('time', '', dur(e.t)), el('span', '', fatto(e))); l.append(i); }); d.append(l); } c.push(d); });
    c.push(el('h3', '', L('Cronologia', 'Timeline'))); const l = el('ul', 'repC'); r.ev.forEach((e) => { const i = el('li'); i.append(el('time', '', dur(e.t)), el('span', '', frase(e))); l.append(i); }); c.push(l); apri('rep', r.name || L('Resoconto missione', 'Mission report'), c, true);
  }
  function apriResoconti() { if (M.reps.length === 1) return manda('report', { id: M.reps[0].id }); apri('rs', L('Resoconti', 'Reports'), [el('p', 'repD', L('Restano gli ultimi cinque. Scarica quelli che vuoi tenere.', 'The last five are kept. Download the ones you want to keep.')), ...M.reps.map((r) => { const b = btn('', () => manda('report', { id: r.id }), 'repL'); b.append(el('b', '', r.name || L('Missione', 'Mission')), el('small', '', `${data(r.start)} · ${dur(r.end - r.start)}`)); return b; })]); }

  /* ---- notizie ---- */
  const ERR = { role: L('Il tuo ruolo non può farlo.', 'Your role cannot do that.'), off: L('L’HOST ha disattivato questa funzione.', 'The HOST turned this off.'), gone: L('Non è più disponibile.', 'It is no longer available.'), target: L('Su questo simbolo non si può chiedere un attacco.', 'You cannot request a strike on this symbol.'), dup: L('C’è già una richiesta per questo bersaglio.', 'There is already a request for this target.'), many: L('Troppe richieste aperte.', 'Too many open requests.'), moved: L('Prima conferma la nuova posizione del bersaglio.', 'Confirm the new target position first.'), busy: L('Finisci prima l’attacco in corso.', 'Finish your current strike first.'), bad: L('Il server non ha accettato la richiesta.', 'The server did not accept that.') };
  function notizia(m) {
    const S = (k) => { if (!O.deaf()) O.SOUNDS[k](); }, b = m.by || '', I = (a, e, s) => { toast(L(a, e), 'info'); if (s) S(s); };
    switch (m.k) {
      case 'abort': if (m.voice) { abort(); toast(L(`ABORT: attacco annullato${b ? ' da ' + b : ''}.`, `ABORT: strike cancelled${b ? ' by ' + b : ''}.`)); } else I(`Attacco annullato${b ? ' da ' + b : ''}.`, `Strike cancelled${b ? ' by ' + b : ''}.`, 'low'); break;
      case 'moved': if (m.voice) { spostato(); toast(L('BERSAGLIO SPOSTATO: guarda la nuova posizione.', 'TARGET MOVED: check the new position.')); } else I('Bersaglio spostato: il pilota è stato avvisato.', 'Target moved: the pilot has been warned.', 'blip'); break; case 'cas_pos': I(`${b}: nuova posizione ricevuta.`, `${b}: new position copied.`, 'blip'); break;
      case 'start': I(`${b} ha iniziato la missione.`, `${b} started the mission.`, 'chirp'); break; case 'end': I(`Missione conclusa da ${b}. Il resoconto è pronto.`, `Mission ended by ${b}. The report is ready.`, 'double'); send({ type: 'mis', act: 'report', id: m.id }); break;
      case 'offer': I(`Ricevi l’incarico ${ruolo(m.post)}: conferma in alto.`, `You receive the post ${ruolo(m.post)}: confirm at the top.`, 'warn'); break; case 'vice': I(`${b} prende il posto di ${m.of || 'titolare'}: ${ruolo(m.post)}.`, `${b} stands in for ${m.of || 'the holder'}: ${ruolo(m.post)}.`, 'ding'); break; case 'back': I(`${b} riprende il posto: ${ruolo(m.post)}.`, `${b} takes the post back: ${ruolo(m.post)}.`, 'ding'); break;
      case 'cas_req': I(`${b} chiede supporto aereo. Decidi sulla mappa.`, `${b} requests air support. Decide on the map.`, 'ding'); break; case 'cas_auth': I(`Attacco aereo autorizzato da ${b}. Guarda la mappa.`, `Air strike authorised by ${b}. Check the map.`, 'double'); break; case 'cas_no': toast(L(`${b} nega il supporto aereo${why(m.why)}.`, `${b} denies air support${why(m.why)}.`)); S('low'); break;
      case 'cas_ack': I(`${b}: ricevuto, arrivo.`, `${b}: copy, on my way.`, 'blip'); break; case 'cas_cant': toast(L(`${b} non può${why(m.why)}.`, `${b} is unable${why(m.why)}.`)); S('low'); break; case 'lost': toast(L('Il pilota è caduto di linea: l’attacco è di nuovo libero.', 'The pilot dropped out: the strike is open again.')); S('low'); break;
      case 'cas_done': I(`${b}: attacco eseguito. JTAC, com’è andata?`, `${b}: attack done. JTAC, how did it go?`, 'ding'); break; case 'cas_res': I(`Bersaglio ${esi(m.res)}, riferisce ${b}.`, `Target ${esi(m.res)}, reports ${b}.`, 'blip'); break;
      case 'sit_red': toast(L(`Squadra ${canale(m.squad)} in rosso: controlla lo stato.`, `${canale(m.squad)} squad is red: check its status.`)); S('warn'); break; case 'sit_ask': I(`${b} chiede il rapporto della tua squadra.`, `${b} asks for your squad report.`, 'ding'); break;
    }
  }
  let sqF = ''; setInterval(() => { if (vista === 'sq') poi(dipSq); }, 20000); const dipSq = () => { if (vista !== 'sq') return; const g = JSON.stringify(M.sit) + Math.floor(now() / 20000); if (g === sqF) return; sqF = g; const f = foglio.querySelector('.sheet-b'), y = f.scrollTop; f.replaceChildren(...corpoSquadre()); f.scrollTop = y; };
  return {
    get cas() { return (M && M.cas) || []; }, get opts() { return (M && M.opts) || {}; },
    msg(m) { if (m.type === 'mis') { skew = m.now - Date.now(); M = m.m; poi(barra); if (vista === 'sq') { if (M.cmd && M.opts.sit) poi(dipSq); else chiudi(); } } else if (m.type === 'mis_news') notizia(m); else if (m.type === 'mis_err') toast(ERR[m.why] || ERR.bad); else if (m.type === 'mis_rep') mostra(m.r); },
    esci() { M = null; barF = '-'; barra(); chiudi(); },
  };
};
