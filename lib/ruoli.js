// OPSROGER Radio: i ruoli di gioco e chi sente chi. Le regole stanno solo qui e le applica il server; l'app le mostra.
// Il ruolo di gioco non c'entra con i permessi dell'account (proprietario, moderatore, membro): un moderatore puo' giocare da membro.
const COMANDO = 'COMANDO', CAPI = 'CAPISQUADRA', ARIA = 'ARIA', BRIEFING = 'SALA BRIEFING', TUTTI = 'CHIAMATA GENERALE';
const SQUADRE = ['ROSSO', 'ARANCIONE', 'BLU', 'VERDE', 'GIALLO'];
const RUOLI = {                                   // squadra: serve un colore   prec: chi passa davanti nella coda   vice: di chi prende il posto
  host: { prec: 2 }, comando: { prec: 1 }, capo: { squadra: true }, jtac: { squadra: true }, pilota: {}, membro: { squadra: true },
  vhost: { vice: 'host' }, vcom: { vice: 'comando' }, vcapo: { vice: 'capo', squadra: true },
};
const attivi = new Set();                         // gli account dei vice che in questo momento fanno le veci del titolare (lib/missione.js)
const pulito = (role, squad) => {                 // un ruolo che non esiste, o a cui manca il colore, non vale
  const r = Object.hasOwn(RUOLI, role) ? role : ''; const s = r && RUOLI[r].squadra ? (SQUADRE.includes(squad) ? squad : '') : '';
  return r && RUOLI[r].squadra && !s ? null : { role: r, squad: s };
};
const di = (u) => { const d = pulito((u && u.opRole) || '', (u && u.opSquad) || '') || { role: '', squad: '' }; if (d.role && RUOLI[d.role].vice && attivi.has(u.id)) d.act = true; return d; };
// Il ruolo che conta per decidere: un vice in carica vale come il titolare.
const potere = (u) => { const d = di(u); return d.act ? RUOLI[d.role].vice : d.role; };
// 0 = non entra   1 = ascolta   2 = ascolta e parla
function accesso(u, ch) {
  const { role: r, squad, act } = di(u), role = (RUOLI[r] || {}).vice || r, capo = role === 'host' || role === 'comando';   // i vice stanno negli stessi canali del titolare
  if (ch === TUTTI && capo && role !== r && !act) return 1;                                                                 // ... ma la chiamata generale la fa solo chi comanda
  if (ch === BRIEFING || capo) return 2;
  if (ch === TUTTI) return 1;                     // la chiamata generale arriva a tutti, anche a chi e' senza ruolo
  if (ch === COMANDO) return role === 'membro' ? 1 : role ? 2 : 0;
  if (ch === CAPI) return role === 'capo' ? 2 : 0;
  if (ch === ARIA) return role === 'pilota' || role === 'jtac' ? 2 : 0;
  if (SQUADRE.includes(ch)) return squad === ch ? 2 : 0;
  return role || (u && (u.role === 'admin' || u.role === 'mod')) ? 2 : 0;       // canali creati dai moderatori
}
// I canali in cui si entra da soli, nell'ordine in cui si vedono. Il primo e' quello su cui si parla di partenza.
function automatici(u) {
  const { role: r, squad } = di(u), role = (RUOLI[r] || {}).vice || r;
  if (role === 'host' || role === 'comando') return [COMANDO, TUTTI, CAPI, ...SQUADRE, ARIA, BRIEFING];
  if (role === 'capo') return [squad, CAPI, COMANDO, TUTTI];
  if (role === 'jtac') return [squad, COMANDO, ARIA, TUTTI];
  if (role === 'pilota') return [ARIA, COMANDO, TUTTI];
  if (role === 'membro') return [squad, TUTTI];
  return [BRIEFING, TUTTI];
}
const precedenza = (u) => (RUOLI[potere(u)] || {}).prec || 0;
module.exports = { SQUADRE, RUOLI, BRIEFING, CAPI, TUTTI, attivi, pulito, di, potere, accesso, automatici, precedenza };
