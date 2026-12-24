# Ryy — $1M Journey

A personal daily companion app with 4 tabs: Vision & Plan, Today, Manifest, Progress.
Plain HTML, CSS and JavaScript: nothing to install or build. No login and no server. All data stays in your browser.

## Run it on your computer

Double-click `index.html`. It opens in your browser and works right away.

## Put it on your phone (free, with Netlify)

1. On your computer, open https://app.netlify.com/drop and sign up for a free account.
2. Drag the whole `journey` folder onto the page.
3. Open the link Netlify gives you on your phone.
4. Install it **before** you start writing in it:
   - iPhone (Safari): Share → **Add to Home Screen**
   - Android (Chrome): ⋮ menu → **Add to Home screen** or **Install app**
5. From now on, open it from the new icon. It also works offline.

**To update the app:** open the same site in Netlify, go to **Deploys**, and drag the folder there again. Your data stays.

The link is public to anyone who has it, but your data is not: it is only on your phone.

## Keep your data safe

- Data belongs to one browser at one address. Your computer, your phone, and a new web address each start empty.
- On iPhone, the Home Screen app and Safari keep separate data. Always use the icon.
- Clearing browser data or deleting the app deletes your journal. Go to **Progress → Backup → Export JSON** every week.
- To move to a new phone: Export on the old one, send yourself the file, then Import on the new one.

## A better reading voice

Choose a voice in **Manifest → Voice**. The list comes from your device, so each phone or computer shows different ones.
Names with "Natural", "Premium" or "Enhanced" sound the most human. On a computer, Microsoft Edge has free "Natural" voices.

## AI voice (ElevenLabs, optional)

1. Create an account at https://elevenlabs.io and create an API key. If it asks for permissions, allow **Text to Speech** and reading **Voices**, nothing else. Set a credit limit if it offers one.
2. In the app **on your phone**, open **Manifest → AI voice**, paste the key and tap **Connect**.
3. Choose a voice at the top of the Manifest tab.

- Never put the key in these files: the site is public. The app keeps it only in your browser, and not in the backup file.
- Each sentence is saved on your device after the first listen. Stories reuse sentences, so credits are mostly spent in the first days, or after you change the voice or your scenes.
- It needs internet for sentences you have not heard yet. If it fails, choose a voice under **On this device**.

## How the streak works

A day counts when you tick at least one habit. One missed day is OK and does not add to the number. Two missed days in a row start it again.

## Files

| File | What it does |
|---|---|
| `index.html`, `styles.css` | The page and its look |
| `app.js` | The 4 tabs, saving, reading aloud, backup |
| `story.js` | Scenes, templates, and `writeStory()` |
| `eleven.js` | The ElevenLabs connection and saved audio |
| `sw.js`, `manifest.webmanifest`, `icons/` | Installing and offline use |

## Later: stories written by Claude

The app gets every story from one function, `writeStory({ vision, scenes })` in `story.js`. It is already async, so it can call the Claude API instead of the template.
Keep the API key out of `state` in `app.js`: everything in `state` goes into the exported backup file.
