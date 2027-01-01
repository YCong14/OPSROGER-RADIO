<div align="center">

<img src="immagini/banner.webp" width="100%" alt="OPSROGER-RADIO">

**The squad's operations room: radio and tactical map in one window.**

<p>
<a href="https://github.com/YCong14/OPSROGER-TAK"><img src="https://img.shields.io/badge/SEE-THE%20MAP-d4af5a?style=for-the-badge&labelColor=1c1c1a" alt="See the map project"></a>
<a href="https://github.com/Coloseal/Roger"><img src="https://img.shields.io/badge/BASED%20ON-ROGER-d4af5a?style=for-the-badge&labelColor=1c1c1a" alt="Roger"></a>
</p>

<p>
<a href="https://github.com/YCong14/OPSROGER-RADIO/stargazers"><img src="https://img.shields.io/github/stars/YCong14/OPSROGER-RADIO?style=flat-square&labelColor=1c1c1a&color=d4af5a" alt="Stars"></a>
<a href="LICENSE"><img src="https://img.shields.io/github/license/YCong14/OPSROGER-RADIO?style=flat-square&labelColor=1c1c1a&color=d4af5a" alt="License"></a>
<a href="https://github.com/YCong14/OPSROGER-RADIO/commits"><img src="https://img.shields.io/github/last-commit/YCong14/OPSROGER-RADIO?style=flat-square&labelColor=1c1c1a&color=d4af5a" alt="Last update"></a>
</p>

[Italiano](README.md) · **English** · [Credits](CREDITI.md) · [License](LICENSE)

Based on [Roger](https://github.com/Coloseal/Roger) by Coloseal. Unofficial fan project for *Blackhawk Rescue Mission 5*.

</div>

![The operations room: channels, map and an operator talking](immagini/sala-operativa-en.webp)

## Features

| Feature | How it works |
|---|---|
| **Map in the middle** | Hold **V** (or your own key) and talk even while using the map. The map takes about 80% of the page: channels sit in a strip that opens with an arrow |
| **Single entry** | Command picks the map room once: everyone else presses Join, with name and squad ready |
| **Roles** | HOST, Command, Squad leader, JTAC, Pilot and Member: everyone hears only what they need |
| **Verified symbols** | The JTAC reports an enemy on the map, Command confirms, and only then every squad sees it |
| **Mission** | A clock for everyone, air support, squad status and a final report |
| **Deputies** | If the holder drops out, the deputy receives the post and confirms |
| **Squad channels** | Red, Orange, Blue, Green and Yellow, with Command, Squad leaders, Air, All call and Briefing room, plus any moderators create |
| **Dropped connection** | Your message is not lost: it goes out when you are back. If it is old, the radio asks first |
| **Radio check** | Checks microphone, connection, channel and headphones in a few seconds |
| **No talking over** | One person at a time per channel, so squads never block each other |
| **Queued messages** | Channel busy? Your voice is recorded and sent as soon as it clears |
| **Walkie-talkie effect** | Or light radio, or clean voice: everyone picks how others sound |
| **Replay** | Message history and a volume for each person |
| **Accounts** | Created by moderators, in Italian and English. The list can be saved to a file, without passwords, and restored |

## Roles: who hears whom

As in a real radio net, everyone hears and talks only where they need to. The server enforces the rules, so they can't be bypassed.

| Role | Hears | Talks on |
|---|---|---|
| **HOST** | Every channel | Every channel |
| **Command** | Every channel | Every channel |
| **Squad leader** | Own squad, Squad leaders, Command | Own squad, Squad leaders, Command |
| **JTAC** | Own squad, Command, Air | Own squad, Command, Air |
| **Pilot** | Air, Command | Air, Command |
| **Copilot, Door gunner** | Intercom, Air, Command | Intercom, Air, Command |
| **Member** | Own squad, plus Command after joining it | Own squad |
| No role | Briefing room | Briefing room |

The **Briefing room** is open to everyone and the **All call** reaches everyone.

### What each role does

- **HOST:** runs the event and stands out in gold. Hears everything, talks anywhere, can make the all call and goes first in the queue.
- **Command:** leads the operation. Has the same channels as the HOST and comes right after them in the queue.
- **Squad leader:** leads the squad of their colour. Reports to Command and talks to the other squad leaders without leaving their squad.
- **JTAC:** stays with their squad and guides air support, talking to the pilots on Air. Reports enemies on the map.
- **Pilot:** flies and stays in touch with Command and the JTAC. Does not hear the individual squads.
- **Member:** talks with their squad. Can join Command only to listen.
- **No role:** waits in the Briefing room until a moderator gives them a role.

### Who places symbols on the map

![Command checks a JTAC's report](immagini/simboli-en.webp)

| Role | What they can do |
|---|---|
| **HOST** and **Command** | Place symbols everyone sees at once; confirm, correct or reject the JTACs' |
| **JTAC** | Reports: until confirmed, only JTACs, Command and HOST see it |
| Everyone else | Sees confirmed symbols only |

Hovering a symbol shows what it means, who placed it and how long ago. After 10 minutes an enemy fades, because it may have moved. It needs a version of OPSROGER-TAK that includes `js/segnali.js`.

### The mission

![The Pilot sees the attack area](immagini/cas-en.webp)

- **Air support:** the JTAC asks, Command authorises, the Pilot attacks, the JTAC reports the result. Everyone sees the red **CAUTION** outline. If the strike is cancelled, the Pilot hears "Abort, Abort". If the target moves, the voice says "Target moved, Retarget" and the Pilot must confirm the new position before attacking.
- **Squad status:** each squad leader reports troops, wounded and ammo in green, yellow or red.
- **Deputy HOST, Deputy Command and Deputy squad leader:** they hear the same channels as the holder and step in if the holder drops out for 10 seconds, after confirming.
- **Crews:** a Pilot invites up to three Pilots or Members as copilot or door gunner. The copilot answers strikes and takes the controls if the Pilot drops out. Each crew has its own **Intercom**, which HOST and Command can listen to.
- **End mission:** two confirmations, then the map is cleared and everyone gets the report, to copy for Discord, copy for a document or download as Word (.docx). It records who joined and left and what each person did, never voices.
- **Wounded evacuation:** the Squad leader or JTAC requests the helicopter, the Pilot accepts, Command confirms. **EXFIL WOUNDED** is a dashed green circle with a cross.
- **Exit:** Command and HOST set **EXFIL END OF MISSION**, a dashed green circle with a flag. Everyone sees it.

![The two EXFIL areas on the map](immagini/exfil-en.webp)

The HOST can turn air support and squad reports off under **Menu → Mission options** and change game roles under **Menu → Roles**, without touching accounts or passwords.

![Squad status and report](immagini/rapporti-en.webp)

### How roles are given

![The moderator panel with roles and squads](immagini/ruoli-en.webp)

In **Moderate → People**, pick a role and a squad next to each name. The change applies at once, even during a match. Only moderators can do it, but being a moderator is separate: a moderator can play as a plain member.

### Quick keys

Hold one to talk on another channel without leaving your own. They work on the map too and can be changed in **Settings → Keys**. On a phone they are buttons.

| Key | Talks on | For |
|---|---|---|
| **V** | Your own channel | Everyone |
| **B** | Command | HOST, Command, Squad leader, JTAC, Pilot |
| **N** | Squad leaders | HOST, Command, Squad leader |
| **H** | Air | HOST, Command, JTAC, Pilot |
| **G** | All call | HOST, Command |
| **J** | Intercom | Pilot with a crew |

## What we have built

- [x] **The base:** Roger in Italian and English, with our own look
- [x] **The channels:** one per squad, plus Command, Squad leaders, Air, All call and Briefing room
- [x] **The map in the centre:** [OPSROGER-TAK](https://github.com/YCong14/OPSROGER-TAK) inside the radio
- [x] **The voice:** walkie-talkie effect, queued messages and replay
- [x] **Roles:** who hears whom, quick keys and the all call
- [x] **Verified symbols:** the JTAC reports, Command confirms
- [x] **The mission:** air support, crews with an intercom, squad status, deputies and the report
- [ ] **Planned:** a test with the whole squad and audio tuning

## On the phone

![Sign-in, channels and map on a phone, in Italian](immagini/telefono.webp)

It installs like an app. While you play on a PC, your phone is the walkie-talkie.

## Two tools, one operations room

| [**OPSROGER-TAK**](https://github.com/YCong14/OPSROGER-TAK)<br>The shared tactical map | **OPSROGER Radio** (you are here)<br>The radio, with the map in the middle |
|:---:|:---:|

Each works on its own. Together, the radio shows the map in the middle and you talk without leaving it.

## More

<details>
<summary><b>What changed from Roger</b></summary>
<br>

Added: Italian (preset channel names follow the language: RED and ROSSO are the same channel), a "one person at a time per channel" mode, squad channels, roles, quick keys, the OPSROGER-TAK map in the middle, symbols verified by Command, missions with air support and a report, a walkie-talkie voice effect, a custom talk key in the browser, colours, name and icon, table protection when the database is Supabase. Removed: the Windows and Android apps.

</details>

<details>
<summary><b>Setup</b></summary>
<br>

You need free [Neon](https://neon.com) (database) and [Render](https://render.com) (server) accounts.

1. Create a Neon project and copy its **connection string**.
2. Create a Render **Web Service** from this repository: build `npm install`, start `npm start`, **Free** plan.
3. In Render's **Environment Variables** set `DATABASE_URL`, `ADMIN_USER`, `ADMIN_PASSWORD`, `DATA_CAP_GB` = `4` and `IDLE_MINUTES` = `60`. Optional: `MAP_SITE`, the address of your own OPSROGER-TAK map.

> **Never write** these values in the project files: only on Render.

</details>

<details>
<summary><b>Known limits</b></summary>
<br>

- On a PC the talk key works only while the page is in front, not while you play.
- On iPhone the radio must stay open on screen.
- The free server sleeps when nobody is connected: the first visit can take about a minute.
- Voice is encrypted on its way to the server, but whoever runs it could technically listen.
- The "Abort" voice is the one installed on the device and may vary. For the same voice everywhere, add a recording as `public/abort.mp3`.
- With Bluetooth earphones your voice may sound choppy: use another microphone to talk.

</details>

## License

Code under the [MIT](LICENSE) license. See [CREDITI.md](CREDITI.md).
