<div align="center">

<img src="immagini/banner.webp" width="100%" alt="OPSROGER-RADIO">

**La sala operativa della squadra: radio e mappa tattica nella stessa finestra.**

<p>
<a href="https://github.com/YCong14/OPSROGER-TAK"><img src="https://img.shields.io/badge/VEDI-LA%20MAPPA-d4af5a?style=for-the-badge&labelColor=1c1c1a" alt="Vedi il progetto della mappa"></a>
<a href="https://github.com/Coloseal/Roger"><img src="https://img.shields.io/badge/BASATA%20SU-ROGER-d4af5a?style=for-the-badge&labelColor=1c1c1a" alt="Roger"></a>
</p>

<p>
<a href="https://github.com/YCong14/OPSROGER-RADIO/stargazers"><img src="https://img.shields.io/github/stars/YCong14/OPSROGER-RADIO?style=flat-square&labelColor=1c1c1a&color=d4af5a" alt="Stelle"></a>
<a href="LICENSE"><img src="https://img.shields.io/github/license/YCong14/OPSROGER-RADIO?style=flat-square&labelColor=1c1c1a&color=d4af5a" alt="Licenza"></a>
<a href="https://github.com/YCong14/OPSROGER-RADIO/commits"><img src="https://img.shields.io/github/last-commit/YCong14/OPSROGER-RADIO?style=flat-square&labelColor=1c1c1a&color=d4af5a" alt="Ultimo aggiornamento"></a>
</p>

**Italiano** · [English](README.en.md) · [Crediti](CREDITI.md) · [Licenza](LICENSE)

Basata su [Roger](https://github.com/Coloseal/Roger) di Coloseal. Progetto di fan per *Blackhawk Rescue Mission 5*, non ufficiale.

</div>

![La sala operativa: canali, mappa e un operatore che parla](immagini/sala-operativa.webp)

## Cosa fa

| Funzione | Come funziona |
|---|---|
| **Mappa al centro** | Si tiene premuto **V** (o il tasto scelto) e si parla anche mentre si usa la mappa |
| **Canali delle squadre** | Comando, Rosso, Arancione, Blu, Verde, Giallo, Aria e Sala briefing, più quelli creati dai moderatori |
| **Niente voci sovrapposte** | Una persona alla volta per canale: le squadre non si bloccano tra loro |
| **Messaggi in coda** | Se il canale è occupato, la voce viene registrata e inviata appena si libera |
| **Effetto walkie-talkie** | Oppure radio leggera o voce pulita: ognuno sceglie come sentire gli altri |
| **Riascolto** | Cronologia dei messaggi e volume regolabile per ogni persona |
| **Account** | Creati dai moderatori, in italiano e inglese |

## Ruoli: chi sente chi

| Ruolo | Sente | Parla in |
|---|---|---|
| **HOST** (dorato, chi offre l'evento) | Tutti i canali | Tutti i canali |
| **Comando** | Tutti i canali | Tutti i canali |
| **Caposquadra** | Sua squadra, Capisquadra, Comando | Sua squadra, Capisquadra, Comando |
| **JTAC** | Sua squadra, Comando, Aria | Sua squadra, Comando, Aria |
| **Pilota** | Aria, Comando | Aria, Comando |
| **Membro** | Sua squadra, più Comando se ci entra | Sua squadra |
| Senza ruolo | Sala briefing | Sala briefing |

I ruoli li danno solo i moderatori, anche durante una partita. Le regole le applica il server. La **chiamata generale** di HOST e Comando arriva a tutti.

**Tasti rapidi**, da tenere premuti e modificabili: **V** proprio canale, **B** Comando, **N** Capisquadra, **H** Aria, **G** chiamata generale.

## Sul telefono

![Accesso, canali e mappa sul telefono](immagini/telefono.webp)

Si installa come una app. Mentre si gioca al PC, il telefono fa da walkie-talkie.

## Due strumenti, una sala operativa

| [**OPSROGER-TAK**](https://github.com/YCong14/OPSROGER-TAK)<br>La mappa tattica condivisa | **OPSROGER Radio** (sei qui)<br>La radio, con la mappa al centro |
|:---:|:---:|

Funzionano anche da soli. Insieme, la radio mostra la mappa al centro e si parla senza lasciarla.

## Per saperne di più

<details>
<summary><b>Cosa è cambiato rispetto a Roger</b></summary>
<br>

Aggiunti: italiano, modalità "una persona alla volta per canale", canali delle squadre, ruoli, tasti rapidi, mappa al centro, effetto walkie-talkie, tasto a scelta nel browser, colori, nome e icona, protezione delle tabelle se il database è Supabase. Tolti: app Windows e Android.

</details>

<details>
<summary><b>Installazione</b></summary>
<br>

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

</details>

<details>
<summary><b>Limiti noti</b></summary>
<br>

- Sul PC il tasto funziona solo con la pagina in primo piano, non mentre si gioca.
- Su iPhone la radio deve restare aperta sullo schermo.
- Il server gratuito va a riposo quando nessuno è collegato: il primo ingresso può richiedere circa un minuto.
- La voce è protetta fino al server, ma chi lo gestisce potrebbe tecnicamente ascoltarla.
- A `DATA_CAP_GB` la voce si ferma fino al mese dopo, per restare nei dati gratuiti.
- Con gli auricolari Bluetooth la voce può uscire a scatti: meglio parlare da un altro microfono.

</details>

## Licenza

Codice con licenza [MIT](LICENSE). Vedi [CREDITI.md](CREDITI.md).
