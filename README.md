# OPSROGER Radio

**Italiano** · [English](README.en.md)

La radio *premi e parla* della squadra, per telefono e PC. Si usa insieme a [OPSROGER-TAK](https://github.com/YCong14/OPSROGER-TAK).

**Basata su [Roger](https://github.com/Coloseal/Roger) di Coloseal.** Progetto di fan, non ufficiale.

- La mappa OPSROGER-TAK al centro della radio: tenendo premuto **V** (o il tasto scelto) si parla anche mentre si usa la mappa
- Canali fissi: Comando, Rosso, Arancione, Blu, Verde, Giallo, Aria e Sala briefing, più quelli creati al momento
- Una persona alla volta per canale: le squadre non si bloccano tra loro
- Se il canale è occupato, il messaggio viene registrato e inviato appena si libera
- Effetto walkie-talkie, radio leggera o voce pulita: ognuno sceglie come sentire gli altri
- Tasto per parlare a scelta, valido anche sulla mappa
- Cronologia e riascolto, volume di ogni persona, attivazione con la voce
- Account creati dai moderatori, in italiano e inglese

## Cosa è cambiato rispetto a Roger

Aggiunti: italiano, modalità "una persona alla volta per canale", canali delle squadre, mappa al centro, effetto walkie-talkie, tasto a scelta nel browser, colori, nome e icona, protezione delle tabelle se il database è Supabase. Tolti: app Windows e Android.

## Installazione

Servono un account gratuito su [Neon](https://neon.com) (database) e uno su [Render](https://render.com) (server).

1. Su Neon crea un progetto e copia la **connection string**.
2. Su Render crea un **Web Service** collegato a questo progetto: build `npm install`, avvio `npm start`, piano **Free**.
3. Nelle **Environment Variables** di Render inserisci:

| Nome | Valore |
|---|---|
| `DATABASE_URL` | la connection string di Neon |
| `ADMIN_USER` | il nome utente del proprietario |
| `ADMIN_PASSWORD` | una password lunga, usata solo qui |
| `DATA_CAP_GB` | `4` |
| `IDLE_MINUTES` | `60` |
| `MAP_SITE` | facoltativo: indirizzo della vostra mappa OPSROGER-TAK |

> **Non scrivere mai** questi valori nei file del progetto: solo su Render.

## Limiti noti

- Sul PC il tasto funziona solo con la pagina in primo piano, non mentre si gioca.
- Su iPhone la radio deve restare aperta sullo schermo.
- Il server gratuito va a riposo quando nessuno è collegato: il primo ingresso può richiedere circa un minuto.
- La voce è protetta fino al server, ma chi lo gestisce potrebbe tecnicamente ascoltarla.
- A `DATA_CAP_GB` la voce si ferma fino al mese dopo, per restare nei dati gratuiti.

Codice con licenza [MIT](LICENSE). Vedi [CREDITI.md](CREDITI.md).
