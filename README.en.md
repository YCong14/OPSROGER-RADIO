# OPSROGER Radio

[Italiano](README.md) · **English**

The squad's push-to-talk radio, for phone and PC. It goes with [OPSROGER-TAK](https://github.com/YCong14/OPSROGER-TAK).

**Based on [Roger](https://github.com/Coloseal/Roger) by Coloseal.** Unofficial fan project.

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
