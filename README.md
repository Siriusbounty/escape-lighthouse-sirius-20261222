# The Last Lighthouse Keeper

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Siriusbounty/escape-lighthouse-sirius-20261222/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Siriusbounty/escape-lighthouse-sirius-20261222/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

An escape room in a single storm-lit frame, built for the
[best escape room game bounty on make.fun](https://make.fun/bounty/best-escape-room-game-20261221-1600)
([competition page](https://make.fun/c/best-escape-room-game-20261221-1600)).

The storm has locked you inside the keeper's round room at the top of the
lighthouse. The great lens is dark, a ship is feeling its way toward the
rocks, and dawn is the only key that turns itself. Three locks stand
between you and the morning — and every clue you need is already in the
room, hiding in plain sight.

## The three locks

1. **The lens dials.** Three colour dials wake the great lens. The
   keeper's star chart on the map table shows the order — and lighting
   the lens springs a drawer that was locked fast.
2. **The chained hatch.** A brass padlock, a heavy chain, and whatever
   the drawer was hiding. What the keeper stored below is worth the
   groan of the hinges.
3. **The brass keypad.** The iron door remembers the hour the wall
   clock stopped. Read the clock, type the hour, fit what you found
   under the hatch — and walk out into the dawn.

## How to play

- **Mouse:** click anything in the room — the logbook, the star chart,
  the clock, the lens, the dials, the drawer, the hatch, the keypad,
  the door. Hovering names each thing before you touch it.
- **Keyboard:** digits type on the keypad when it is zoomed in,
  `1` `2` `3` turn the lens dials, `H` asks for a hint, `R` restarts,
  `Esc` closes a zoom panel.
- **Inventory:** everything you find rides in the brass bar at the foot
  of the room. Click an item to select it and read what it is for.
- **Hints:** a hint only offers itself once the room has stalled —
  three rungs per lock, from a nudge to the answer.
- The objective banner at the top always says what the room wants next,
  and the clock beside it is timing your escape.

## What's in the room

Everything is painted and sounded in code — no images, no fonts, no
audio files, no network requests. One 1280×800 canvas holds the curved
stone wall, the storm window with its ship and lightning, the swinging
oil lamp, the map table, the stopped clock, the Fresnel lens, the
chained hatch, the iron door and Mackerel the cat, asleep through all
of it. Rain, thunder, brass clicks, chain and bolt are synthesised
live with WebAudio after your first click.

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` | The page: one canvas, the scripts in load order |
| `game/style.css` | Centres the room on a dark page, scales it to fit |
| `game/js/room-art.js` | Every brushstroke: room, window, lens, door, hatch, zoom panels, ending |
| `game/js/puzzles.js` | The three locks and how they answer each other |
| `game/js/hotspots.js` | Every clickable thing, named for what it does |
| `game/js/inventory.js` | The keeper's pockets and the brass inventory bar |
| `game/js/hints.js` | The hint ladder and the objective banner |
| `game/js/audio.js` | Rain, thunder and lock sounds, all synthesised |
| `game/js/main.js` | Render loop, mouse and keyboard, lightning, screenshot staging |
| `main.ts` | Hands the game in: copies `game/` + `screenshots/`, writes `dossier.json` |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |

## Running it

Serve `game/` with any static file server and open `index.html` in a
desktop browser — it plays fully offline. To produce the hand-in
output locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of the game itself
(`?shot=cover|keypad|dial|ending` stages each state), taken headlessly
at 1280×800.

## License

MIT — see `LICENSE`. An original room, original art, original sounds;
any resemblance to a real lighthouse keeper is the storm's fault.
