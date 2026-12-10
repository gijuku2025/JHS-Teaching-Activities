# Class Rush

A fast tapping game for ESL class, inspired by Rubik's Rush. Read the clue, tap the matching tiles. Works on iPad in Safari, no install.

## How it plays

- Pick a **chapter** and a **topic** on the menu (or "All topics mixed").
- Most rounds are **sort rounds**: "Tap the GOODS" with goods and services mixed together, so students must tell the pair apart. About a third are **questions** taken from the textbook ("Money that comes into households is ___").
- **1 Player**: beat the clock (40/60/90 s). +10 per correct tile, +20 per round cleared, -5 per wrong tap, +2 seconds per cleared round.
- **2 Players**: put the iPad flat between two students. Each has their own grid facing them. First to find all the right tiles wins the round (10 rounds). A wrong tap freezes that player's grid for 1.5 seconds.
- The results screen lists everything the students got wrong.
- Background music is built into the game (no audio files). Turn it on/off on the menu, or with the 🎵 button during play. Sound effects have their own switch.
- The chosen chapter, topic and settings are remembered on each iPad.

## Put it on GitHub Pages (once)

1. Create a new public repository on github.com.
2. Upload `index.html`, `game.js`, `content.js` (and this README).
3. Settings → Pages → Source: "Deploy from a branch" → branch `main`, folder `/ (root)` → Save.
4. After about a minute, your game is at `https://YOUR-NAME.github.io/REPO-NAME/`.
5. On each iPad: open that link in Safari → Share → **Add to Home Screen** for full-screen play.

To update later: open the file on GitHub → pencil icon → edit → Commit changes. Reload the page on the iPads (close and reopen the Home Screen app if it still shows the old version).

## Add a chapter or topic (`content.js` only)

Copy a whole `{ id: ..., title: ..., subtopics: [...] }` block inside `CHAPTERS` for a new chapter, or copy one topic block inside `subtopics`. Each topic has:

- `categories`: two groups of short tile words (the pair students must tell apart), 7+ items each, each with a `clue`.
- `facts`: one-answer questions. `q` is the question (`___` = the missing word), `a` is the right tile, `wrong` are plausible wrong tiles. If other words on the board could also be correct, list them in `alsoTrue` and they are kept off the board.
- `terms`: 10+ key words used to fill the rest of a question board.

Keep tile words short (1-4 words). If something is wrong in `content.js`, a warning appears in the browser's console.

## Tuning

At the top of `game.js`: `MUSIC_VOL` (music loudness), `BPM` (music speed), `PARTNER_ROUNDS`, `PARTNER_ROUND_SECONDS`, `SOLO_BONUS_SECONDS`.
