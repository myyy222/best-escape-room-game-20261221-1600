# best-escape-room-game-20261221-1600

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/myyy222/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/myyy222/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**THE NINTH TIDE** — a one-room escape game. You are Wren, relief keeper,
locked in the vault room under the lighthouse as the ninth tide climbs the
porthole glass. One room in a single frame, three locks on the door (brass
key, keypad code, tide wheel), a clue hidden in plain sight (the painting
*Three Ships*, sails 2·7·4), a safe dial, a stopped clock, a dead radio that
keeps saying "nine", and an inventory of everything you find. Clues chain in
an order you can work out — books, power, time, gauge — and the final lock
rewards understanding the room rather than trying everything: *key, numbers,
wheel, in that order*. Stall-aware tiered hints, a clue journal, save/load,
three difficulties, synthesised sound (waves, chimes, dial ratchets), and
three endings depending on what you carry out.

Source is split by job: `game/src/story.js` (words & clues),
`game/src/scene.js` (the room in one frame), `game/src/puzzles.js` (state,
chain, hints), `game/src/panels.js` (close-ups: books, keypad, dial, clock,
wheel), `game/src/audio.js` (synthesised sound), `game/src/main.js` (wiring).

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — or serve game/ with any static server
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=golden-finch-26-9073&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
