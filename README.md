<div align="center">

<img src="immagini/sala-operativa.webp" width="100%" alt="OPSROGER Radio con i canali a sinistra, la mappa al centro e un operatore che parla">

# OPSROGER Radio

**La sala operativa della squadra: radio e mappa tattica nella stessa finestra.**

<p>
<a href="https://github.com/YCong14/OPSROGER-RADIO/stargazers"><img src="https://img.shields.io/github/stars/YCong14/OPSROGER-RADIO?style=flat" alt="Stelle"></a>
<a href="LICENSE"><img src="https://img.shields.io/github/license/YCong14/OPSROGER-RADIO?style=flat" alt="Licenza"></a>
<a href="https://github.com/YCong14/OPSROGER-RADIO/commits"><img src="https://img.shields.io/github/last-commit/YCong14/OPSROGER-RADIO?style=flat" alt="Ultimo aggiornamento"></a>
<img src="https://img.shields.io/badge/Node.js-5fa04e?style=flat&logo=nodedotjs&logoColor=white" alt="Node.js">
<img src="https://img.shields.io/badge/PostgreSQL-4169e1?style=flat&logo=postgresql&logoColor=white" alt="PostgreSQL">
</p>

**Italiano** · [English](README.en.md) · [Installazione](#installazione) · [Crediti](CREDITI.md) · [Licenza](LICENSE)

Basata su [Roger](https://github.com/Coloseal/Roger) di Coloseal. Al centro c’è la mappa [OPSROGER-TAK](https://github.com/YCong14/OPSROGER-TAK). Progetto di fan per *Blackhawk Rescue Mission 5*, non ufficiale.

</div>

## Cosa fa

- La mappa OPSROGER-TAK al centro della radio: tenendo premuto **V** (o il tasto scelto) si parla anche mentre si usa la mappa
- Canali fissi: Comando, Rosso, Arancione, Blu, Verde, Giallo, Aria e Sala briefing, più quelli creati al momento
- Una persona alla volta per canale: le squadre non si bloccano tra loro
- Se il canale è occupato, il messaggio viene registrato e inviato appena si libera
- Effetto walkie-talkie, radio leggera o voce pulita: ognuno sceglie come sentire gli altri
- Tasto per parlare a scelta, valido anche sulla mappa
- Cronologia e riascolto, volume di ogni persona, attivazione con la voce
- Account creati dai moderatori, in italiano e inglese

## Sul telefono

![Accesso, canali e mappa sul telefono](immagini/telefono.webp)

Si installa come una app. Mentre si gioca al PC, il telefono fa da walkie-talkie.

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
