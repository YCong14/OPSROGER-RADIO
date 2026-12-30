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
| **Map in the middle** | Hold **V** (or your own key) and talk even while using the map |
| **Squad channels** | Command, Red, Orange, Blue, Green, Yellow, Air and Briefing room, plus any moderators create |
| **No talking over** | One person at a time per channel, so squads never block each other |
| **Queued messages** | Channel busy? Your voice is recorded and sent as soon as it clears |
| **Walkie-talkie effect** | Or light radio, or clean voice: everyone picks how others sound |
| **Replay** | Message history and a volume for each person |
| **Accounts** | Created by moderators, in Italian and English |

## Roles: who hears whom

| Role | Hears | Talks on |
|---|---|---|
| **HOST** (gold, runs the event) | Every channel | Every channel |
| **Command** | Every channel | Every channel |
| **Squad leader** | Own squad, Squad leaders, Command | Own squad, Squad leaders, Command |
| **JTAC** | Own squad, Command, Air | Own squad, Command, Air |
| **Pilot** | Air, Command | Air, Command |
| **Member** | Own squad, plus Command after joining it | Own squad |
| No role | Briefing room | Briefing room |

Only moderators give roles, even during a match. The server enforces the rules. The **all call** from HOST and Command reaches everyone.

**Quick keys**, held down and changeable: **V** your channel, **B** Command, **N** Squad leaders, **H** Air, **G** all call.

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

Added: Italian (preset channel names follow the language: RED and ROSSO are the same channel), a "one person at a time per channel" mode, squad channels, roles, quick keys, the OPSROGER-TAK map in the middle, a walkie-talkie voice effect, a custom talk key in the browser, colours, name and icon, table protection when the database is Supabase. Removed: the Windows and Android apps.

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
- With Bluetooth earphones your voice may sound choppy: use another microphone to talk.

</details>

## License

Code under the [MIT](LICENSE) license. See [CREDITI.md](CREDITI.md).
