// hotspots.js — every clickable thing in the room, named for what it does.
// Rectangles match room-art.js; labels teach the chain of locks at a hover.
"use strict";
window.LH = window.LH || {};

LH.hotspots = {
  // Order matters: later entries win where rectangles overlap, so the
  // small precise targets (dials, keypad) sit after the big furniture.
  list(state) {
    return [
      { id: "window", label: "Storm window — a ship is counting on the lens",
        x: 232, y: 104, w: 320, h: 368 },
      { id: "shelf", label: "Bottles, books and rope — the keeper's stores",
        x: 28, y: 118, w: 172, h: 318 },
      { id: "logbook", label: "Read the keeper's logbook",
        x: 132, y: 466, w: 128, h: 82 },
      { id: "chart", label: "Star chart — three coloured stars, in order",
        x: 252, y: 452, w: 208, h: 84 },
      { id: "drawer", label: state.drawerOpen
          ? (state.keyTaken ? "Map-table drawer — open" : "Drawer sprung open — take the brass key!")
          : "Map-table drawer — locked fast",
        x: 260, y: 548, w: 212, h: 92 },
      { id: "clock", label: "Wall clock — stopped at 11:47",
        x: 560, y: 150, w: 136, h: 168 },
      { id: "hatch", label: state.hatchOpen
          ? (state.crankTaken ? "Open hatch — dark water below" : "Reach in — take the iron crank!")
          : "Chained hatch — brass padlock (Lock 2)",
        x: 548, y: 596, w: 248, h: 112 },
      { id: "lens", label: state.dialSolved
          ? "The great lens, burning amber · teal · crimson"
          : "Great lens — its dials are dark (Lock 1)",
        x: 684, y: 176, w: 216, h: 252 },
      { id: "dial0", label: "Dial 1 — now " + LH.puzzles.DIAL_COLOURS[state.dials[0]].name + " (click to turn)",
        x: 700, y: 452, w: 60, h: 76 },
      { id: "dial1", label: "Dial 2 — now " + LH.puzzles.DIAL_COLOURS[state.dials[1]].name + " (click to turn)",
        x: 762, y: 452, w: 60, h: 76 },
      { id: "dial2", label: "Dial 3 — now " + LH.puzzles.DIAL_COLOURS[state.dials[2]].name + " (click to turn)",
        x: 824, y: 452, w: 60, h: 76 },
      { id: "door", label: state.keypadSolved
          ? "Iron door — bolt drawn, fit the crank and open it"
          : "Iron door — keypad and an empty crank socket (Lock 3)",
        x: 1096, y: 118, w: 112, h: 548 },
      { id: "keypad", label: state.keypadSolved
          ? "Brass keypad — 11:47 accepted"
          : "Brass keypad — four digits (Lock 3)",
        x: 980, y: 410, w: 112, h: 148 },
      { id: "cat", label: "Mackerel the cat — asleep through the whole storm",
        x: 842, y: 632, w: 124, h: 76 },
    ];
  },

  at(state, x, y) {
    let found = null;
    for (const spot of this.list(state)) {
      if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) found = spot;
    }
    return found;
  },

  inside(rect, x, y) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  },
};
