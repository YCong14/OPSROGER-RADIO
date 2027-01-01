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
| **Mappa al centro** | Si tiene premuto **V** (o il tasto scelto) e si parla anche mentre si usa la mappa. La mappa occupa circa l'80% della pagina: i canali stanno in una striscia che si apre con una freccia |
| **Ingresso unico** | Il Comando sceglie la stanza della mappa una volta: gli altri premono Entra, con nome e squadra già pronti |
| **Ruoli** | HOST, Comando, Caposquadra, JTAC, Pilota e Membro: ognuno sente solo ciò che gli serve |
| **Simboli verificati** | Il JTAC segnala un nemico sulla mappa, il Comando conferma e solo allora lo vedono tutte le squadre |
| **Missione** | Cronometro per tutti, supporto aereo, stato delle squadre e resoconto finale |
| **Vice** | Se il titolare cade di linea, il vice riceve l'incarico e conferma |
| **Canali delle squadre** | Rosso, Arancione, Blu, Verde e Giallo, con Comando, Capisquadra, Aria, Chiamata generale e Sala briefing, più quelli creati dai moderatori |
| **Linea che cade** | La frase non si perde: parte quando torna la connessione. Se è vecchia, la radio chiede prima |
| **Prova radio** | Controlla microfono, connessione, canale e cuffie in pochi secondi |
| **Niente voci sovrapposte** | Una persona alla volta per canale: le squadre non si bloccano tra loro |
| **Messaggi in coda** | Se il canale è occupato, la voce viene registrata e inviata appena si libera |
| **Effetto walkie-talkie** | Oppure radio leggera o voce pulita: ognuno sceglie come sentire gli altri |
| **Riascolto** | Cronologia dei messaggi e volume regolabile per ogni persona |
| **Account** | Creati dai moderatori, in italiano e inglese. L'elenco si salva in un file, senza password, e si può ripristinare |

## Ruoli: chi sente chi

Come in una vera rete radio, ognuno sente e parla solo dove gli serve. Il server applica le regole, quindi non si possono aggirare.

| Ruolo | Sente | Parla in |
|---|---|---|
| **HOST** | Tutti i canali | Tutti i canali |
| **Comando** | Tutti i canali | Tutti i canali |
| **Caposquadra** | Sua squadra, Capisquadra, Comando | Sua squadra, Capisquadra, Comando |
| **JTAC** | Sua squadra, Comando, Aria | Sua squadra, Comando, Aria |
| **Pilota** | Aria, Comando | Aria, Comando |
| **Copilota, Mitragliere** | Interfono, Aria, Comando | Interfono, Aria, Comando |
| **Membro** | Sua squadra, più Comando se ci entra | Sua squadra |
| Senza ruolo | Sala briefing | Sala briefing |

La **Sala briefing** è aperta a tutti e la **Chiamata generale** arriva a tutti.

### Cosa fa ogni ruolo

- **HOST:** offre l'evento e si riconosce dal colore dorato. Sente tutto, parla ovunque, può fare la chiamata generale e in coda passa davanti a tutti.
- **Comando:** guida l'operazione. Ha gli stessi canali dell'HOST e in coda viene subito dopo di lui.
- **Caposquadra:** guida la squadra del suo colore. Riferisce al Comando e parla con i capisquadra degli altri colori senza lasciare la sua squadra.
- **JTAC:** sta con la sua squadra e guida il supporto aereo, parlando con i piloti su Aria. Segnala i nemici sulla mappa.
- **Pilota:** vola e resta in contatto con Comando e JTAC. Non sente le singole squadre.
- **Membro:** parla con la sua squadra. In Comando può entrare solo per ascoltare.
- **Senza ruolo:** aspetta in Sala briefing che un moderatore gli dia un ruolo.

### Chi mette i simboli sulla mappa

![Il Comando controlla la segnalazione di un JTAC](immagini/simboli.webp)

| Ruolo | Cosa può fare |
|---|---|
| **HOST** e **Comando** | Mettono simboli visibili subito a tutti, confermano, correggono o rifiutano quelli dei JTAC |
| **JTAC** | Segnala: finché non è confermato lo vedono solo JTAC, Comando e HOST |
| Tutti gli altri | Vedono solo i simboli confermati |

Passando il mouse su un simbolo si legge cosa significa, chi l'ha messo e quanti minuti fa. Dopo 10 minuti un nemico sbiadisce, perché può essersi spostato. Serve una versione di OPSROGER-TAK che abbia `js/segnali.js`.

### La missione

![Il Pilota vede l'area di attacco](immagini/cas.webp)

- **Supporto aereo:** il JTAC chiede, il Comando autorizza, il Pilota attacca, il JTAC riferisce l'esito. Tutti vedono il contorno rosso **CAUTION**. Se l'attacco viene annullato, il Pilota sente "Abort, Abort". Se il bersaglio si sposta sente "Target moved, Retarget" e deve confermare la nuova posizione prima di attaccare.
- **Stato delle squadre:** ogni caposquadra comunica uomini, feriti e munizioni in verde, giallo o rosso.
- **Vice HOST, Vice Comando e Vice caposquadra:** sentono gli stessi canali del titolare e subentrano se cade di linea per 10 secondi, dopo aver confermato.
- **Equipaggi:** un Pilota invita fino a tre Piloti o Membri come copilota o mitragliere. Il copilota risponde agli attacchi e prende i comandi se il Pilota cade di linea. Ogni equipaggio ha il suo **Interfono**, che HOST e Comando possono ascoltare.
- **Fine missione:** due conferme, poi la mappa si azzera e tutti ricevono il resoconto, da copiare per Discord, da copiare per un documento o da scaricare in Word (.docx). Registra chi entra e chi esce e le azioni di ciascuno, mai le voci.
- **Evacuazione feriti:** il Caposquadra o il JTAC chiede l'elicottero, il Pilota dà l'ok, il Comando conferma. La zona **EXFIL FERITI** è un cerchio verde tratteggiato con una croce.
- **Uscita:** Comando e HOST mettono la zona **EXFIL FINE MISSIONE**, un cerchio verde tratteggiato con una bandiera. La vedono tutti.

![Le due zone EXFIL sulla mappa](immagini/exfil.webp)

L'HOST può spegnere supporto aereo e rapporti in **Menu → Opzioni missione** e cambiare i ruoli di gioco in **Menu → Ruoli**, senza toccare account e password.

![Stato delle squadre e resoconto](immagini/rapporti.webp)

### Come si danno i ruoli

![Il pannello moderatori con ruoli e squadre](immagini/ruoli.webp)

In **Modera → Persone** si scelgono ruolo e squadra accanto a ogni nome. La modifica vale subito, anche durante una partita. Lo possono fare solo i moderatori, ma essere moderatore è una cosa a parte: un moderatore può giocare come semplice membro.

### Tasti rapidi

Si tengono premuti per parlare su un altro canale senza lasciare il proprio. Funzionano anche sulla mappa e si cambiano in **Impostazioni → Tasti**. Sul telefono sono pulsanti.

| Tasto | Parla su | Per chi |
|---|---|---|
| **V** | Il proprio canale | Tutti |
| **B** | Comando | HOST, Comando, Caposquadra, JTAC, Pilota |
| **N** | Capisquadra | HOST, Comando, Caposquadra |
| **H** | Aria | HOST, Comando, JTAC, Pilota |
| **G** | Chiamata generale | HOST, Comando |
| **J** | Interfono | Pilota con un equipaggio |

## Cosa abbiamo fatto

- [x] **La base:** Roger in italiano e inglese, con la nostra grafica
- [x] **I canali:** uno per squadra, più Comando, Capisquadra, Aria, Chiamata generale e Sala briefing
- [x] **La mappa al centro:** [OPSROGER-TAK](https://github.com/YCong14/OPSROGER-TAK) dentro la radio
- [x] **La voce:** effetto walkie-talkie, messaggi in coda e riascolto
- [x] **I ruoli:** chi sente chi, tasti rapidi e chiamata generale
- [x] **I simboli verificati:** il JTAC segnala, il Comando conferma
- [x] **La missione:** supporto aereo, equipaggi con interfono, stato delle squadre, vice e resoconto
- [ ] **In programma:** prova con tutta la squadra e regolazione dell'audio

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

Aggiunti: italiano, modalità "una persona alla volta per canale", canali delle squadre, ruoli, tasti rapidi, mappa al centro, simboli verificati dal Comando, missione con supporto aereo e resoconto, effetto walkie-talkie, tasto a scelta nel browser, colori, nome e icona, protezione delle tabelle se il database è Supabase. Tolti: app Windows e Android.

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
- La voce "Abort" usa quella installata sul dispositivo e può cambiare. Per averne una uguale per tutti, aggiungi una registrazione in `public/abort.mp3`.
- Con gli auricolari Bluetooth la voce può uscire a scatti: meglio parlare da un altro microfono.

</details>

## Licenza

Codice con licenza [MIT](LICENSE). Vedi [CREDITI.md](CREDITI.md).
