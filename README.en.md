<div align="center">

<img src="immagini/sala-operativa-en.webp" width="100%" alt="OPSROGER Radio with channels on the left, the map in the middle and an operator talking">

# OPSROGER Radio

**The squad's operations room: radio and tactical map in one window.**

<p>
<a href="https://github.com/YCong14/OPSROGER-RADIO/stargazers"><img src="https://img.shields.io/github/stars/YCong14/OPSROGER-RADIO?style=flat" alt="Stars"></a>
<a href="LICENSE"><img src="https://img.shields.io/github/license/YCong14/OPSROGER-RADIO?style=flat" alt="License"></a>
<a href="https://github.com/YCong14/OPSROGER-RADIO/commits"><img src="https://img.shields.io/github/last-commit/YCong14/OPSROGER-RADIO?style=flat" alt="Last update"></a>
<img src="https://img.shields.io/badge/Node.js-5fa04e?style=flat&logo=nodedotjs&logoColor=white" alt="Node.js">
<img src="https://img.shields.io/badge/PostgreSQL-4169e1?style=flat&logo=postgresql&logoColor=white" alt="PostgreSQL">
</p>

[Italiano](README.md) · **English** · [Setup](#setup) · [Credits](CREDITI.md) · [License](LICENSE)

Based on [Roger](https://github.com/Coloseal/Roger) by Coloseal. The map in the middle is [OPSROGER-TAK](https://github.com/YCong14/OPSROGER-TAK). Unofficial fan project for *Blackhawk Rescue Mission 5*.

</div>

## Features

- The OPSROGER-TAK map in the middle: hold **V** (or your own key) to talk, even while using the map
- Preset channels: Command, Red, Orange, Blue, Green, Yellow, Air and Briefing room, plus any you create
- One person at a time per channel, so squads never block each other
- Channel busy? Your message is recorded and sent as soon as it clears
- Walkie-talkie effect, light radio or clean voice: everyone picks how others sound
- History and replay, per-person volume, voice activation
- Accounts created by moderators, in Italian and English

## On the phone

![Sign-in, channels and map on a phone, in Italian](immagini/telefono.webp)

It installs like an app. While you play on a PC, your phone is the walkie-talkie.

## What changed from Roger

Added: Italian (preset channel names follow the language: RED and ROSSO are the same channel), a "one person at a time per channel" mode, squad channels, the OPSROGER-TAK map in the middle, a walkie-talkie voice effect, a custom talk key in the browser, colours, name and icon, table protection when the database is Supabase. Removed: the Windows and Android apps.

## Setup

You need free [Neon](https://neon.com) (database) and [Render](https://render.com) (server) accounts.

1. Create a Neon project and copy its **connection string**.
2. Create a Render **Web Service** from this repository: build `npm install`, start `npm start`, **Free** plan.
3. In Render's **Environment Variables** set `DATABASE_URL`, `ADMIN_USER`, `ADMIN_PASSWORD`, `DATA_CAP_GB` = `4` and `IDLE_MINUTES` = `60`. Optional: `MAP_SITE`, the address of your own OPSROGER-TAK map.

> **Never write** these values in the project files: only on Render.

## Known limits

- On a PC the talk key works only while the page is in front, not while you play.
- On iPhone the radio must stay open on screen.
- The free server sleeps when nobody is connected: the first visit can take about a minute.
- Voice is encrypted on its way to the server, but whoever runs it could technically listen.

Code under the [MIT](LICENSE) license. See [CREDITI.md](CREDITI.md).
