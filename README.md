# Gym App

A gym companion that runs in the browser and installs on your phone (PWA).

**Try it:** https://gym-app.gymapp-age.workers.dev/gym

## What it does

- Weekly routine: log sets, weight and reps, with an adjustable rest timer
- Exercise history, warm-up sets and a plate calculator
- 297 exercises, each with an illustration or a short animation
- Machine scanner: take a photo of a gym machine and add it to your day
- AI coach and food photo analysis
- Progress: history, estimated 1RM and calendar
- Accounts that keep your data in sync between devices
- Interface in many languages (some translated by AI and not reviewed by native speakers)

## How it is built

Plain HTML, CSS and JavaScript, with no framework and no build step. A Cloudflare Worker (`src/worker.js`) serves the files and the API, D1 stores accounts and translations, and Gemini powers the AI features.

## Run it

- Interface only: `python3 -m http.server`, then open `/gym.html`. AI and accounts need the Worker.
- Full app: `npx wrangler dev`. AI needs a `GEMINI_API_KEY` secret and accounts need a D1 database bound as `DB`. Never commit the key.

## Hackathon: Checkpoint x Lineage, "Unfinished Business"

The project existed before the event. The starting commit is `410e181`; everything after it was done during the hackathon.

## AI disclosure

I used Claude (Anthropic) during the hackathon, and it wrote much of the code added after the starting commit, following my direction and testing. Those commits carry a `Co-Authored-By: Claude` line. Inside the app, the AI features use Google Gemini. Some exercise drawings (the `g-*.webp` files in `assets/art/`) were also generated with Google Gemini, and the app labels each of them as an AI drawing.

## Credits

Except for the AI drawings (`g-*.webp`), exercise illustrations in `assets/art/` come from the [Everkinetic](https://github.com/everkinetic/data) open data project (Greg Priday), licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See `assets/art/LICENSE.md`.

Display font: [Barlow Condensed](https://github.com/jpt/barlow), SIL Open Font License (see `assets/fonts/OFL.txt`).
