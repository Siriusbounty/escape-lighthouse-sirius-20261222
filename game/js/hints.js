// hints.js — a hint only once the room has stalled: each lock has three
// rungs, from a nudge toward the right corner to the answer spelled out.
"use strict";
window.LH = window.LH || {};

LH.hints = {
  // Which lock should the next hint talk about? The first unsolved one
  // in the chain the room teaches: dials, then hatch, then the door.
  currentLock(state) {
    if (!state.dialSolved) return "dial";
    if (!LH.inventory.has(state, "key") && !state.hatchOpen) return "drawer";
    if (!state.hatchOpen) return "hatch";
    if (!state.keypadSolved) return "keypad";
    return "door";
  },

  LADDER: {
    dial: [
      "The star chart on the map table is not decoration. Read its three coloured stars, left to right.",
      "Click the lens dials and turn each ring to the chart's order: amber first, then teal, then crimson.",
      "Set the three dials to AMBER · TEAL · CRIMSON and the lens will wake — and a drawer will click open.",
    ],
    drawer: [
      "Something clicked inside the map table when the lens lit. Look at its drawer.",
      "Open the drawer in the map table and take what the keeper hid there.",
      "The drawer holds a brass key. Take it — a padlock somewhere is waiting.",
    ],
    hatch: [
      "The floor hatch is chained, and its padlock is brass. What in your pockets is brass?",
      "Select the brass key, then click the chained hatch in the floor.",
      "Use the brass key on the hatch padlock. The keeper stored the door crank below.",
    ],
    keypad: [
      "The door remembers the hour the clock stopped. The clock is still showing it.",
      "The wall clock stopped at eleven forty-seven. Four digits, no colon.",
      "Type 1 · 1 · 4 · 7 on the brass keypad beside the iron door.",
    ],
    door: [
      "Code accepted, crank in hand. The square socket beside the door is the last thing.",
      "Fit the iron crank into the socket and turn. Dawn is already on the water.",
      "Click the iron door — with the crank fitted, it will swing open.",
    ],
  },

  // Returns the next hint for the current lock and advances its rung.
  nextHint(state) {
    const lock = this.currentLock(state);
    const rung = Math.min(state.hintRung[lock] || 0, 2);
    state.hintRung[lock] = rung + 1;
    state.lastProgressAt = performance.now();
    return this.LADDER[lock][rung];
  },

  // The objective banner: one line that always says what the room wants.
  objective(state) {
    if (state.escaped) return "DAWN — the keeper walks free";
    if (!state.dialSolved) return "OBJECTIVE · Wake the great lens — the star chart knows its colours";
    if (!LH.inventory.has(state, "key") && !state.hatchOpen) return "OBJECTIVE · The lens lit a drawer in the map table — open it";
    if (!state.hatchOpen) return "OBJECTIVE · Unlock the chained hatch with the brass key";
    if (!state.keypadSolved) return "OBJECTIVE · The door remembers the hour the clock stopped";
    return "OBJECTIVE · Fit the crank and open the iron door";
  },
};
